import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Load Firebase client config (public project/database identifiers)
const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8')) as {
  projectId: string;
  firestoreDatabaseId: string;
  apiKey: string;
};

// Shared server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/webp', 'image/png']);
const MEDIA_FILENAME_RE = /^([a-zA-Z0-9_-]{1,128})(?:\.(jpg|jpeg|webp|png))?$/;
const MAX_BASE64_LENGTH = 500_000;
const MEDIA_CACHE_LIMIT = 60;

interface CachedMedia {
  mimeType: string;
  buffer: Buffer;
}

const mediaCache = new Map<string, CachedMedia>();

function cacheMedia(id: string, entry: CachedMedia) {
  if (mediaCache.size >= MEDIA_CACHE_LIMIT) {
    const oldestKey = mediaCache.keys().next().value;
    if (oldestKey) mediaCache.delete(oldestKey);
  }
  mediaCache.set(id, entry);
}

function sanitizeSlug(raw: unknown): string {
  const value = typeof raw === 'string' ? raw : '';
  const slug = value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  return slug || 'torta';
}

const app = express();
app.use(express.json({ limit: '1.5mb' }));

// -----------------------------------------------------------------------------
// POST /api/ai/analyze-image
// Uses Gemini (gemini-helium) to inspect an uploaded bakery photo and generate
// a clean URL slug plus suggested Spanish product name & description.
// -----------------------------------------------------------------------------
app.post('/api/ai/analyze-image', async (req, res) => {
  const { mimeType, dataBase64 } = req.body ?? {};

  if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType)) {
    res.status(400).json({ error: 'Formato de imagen no soportado.' });
    return;
  }

  if (
    typeof dataBase64 !== 'string' ||
    dataBase64.length < 32 ||
    dataBase64.length > MAX_BASE64_LENGTH
  ) {
    res.status(400).json({ error: 'La imagen es demasiado grande o inválida.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'La clave de IA no está configurada en el servidor.',
    });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: dataBase64,
        },
        {
          type: 'text',
          text:
            'Analiza esta fotografía de un producto de pastelería o repostería. ' +
            'Devuelve un slug corto en minúsculas sin acentos ni espacios separado por guiones para crear el enlace URL de la imagen, ' +
            'un nombre comercial atractivo en español (máximo 5 palabras) y una descripción apetitosa breve en español (máximo 14 palabras).',
        },
      ],
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            slug: { type: 'string' },
            suggestedName: { type: 'string' },
            suggestedDescription: { type: 'string' },
          },
          required: ['slug', 'suggestedName', 'suggestedDescription'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '';
    if (!rawText) {
      res.status(502).json({ error: 'La IA no devolvió respuesta.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      slug?: string;
      suggestedName?: string;
      suggestedDescription?: string;
    };

    res.json({
      slug: sanitizeSlug(parsed.slug),
      suggestedName:
        typeof parsed.suggestedName === 'string'
          ? parsed.suggestedName.trim().slice(0, 80)
          : '',
      suggestedDescription:
        typeof parsed.suggestedDescription === 'string'
          ? parsed.suggestedDescription.trim().slice(0, 180)
          : '',
    });
  } catch (error) {
    console.error('Gemini analyze-image error:', error);
    const status =
      typeof error === 'object' && error !== null && 'status' in error
        ? Number((error as { status: unknown }).status)
        : 500;
    const message =
      status === 429
        ? 'Se alcanzó el límite temporal de consultas de IA.'
        : 'No se pudo analizar la imagen con IA.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

// -----------------------------------------------------------------------------
// GET /api/media/:filename
// Serves uploaded gallery images persistently from Firestore /productMedia/{id}
// as real HTTP binary image URLs with immutable caching.
// -----------------------------------------------------------------------------
app.get('/api/media/:filename', async (req, res) => {
  const match = MEDIA_FILENAME_RE.exec(String(req.params.filename || ''));
  if (!match) {
    res.status(400).send('Invalid media ID');
    return;
  }

  const mediaId = match[1];
  const cached = mediaCache.get(mediaId);
  if (cached) {
    res.setHeader('Content-Type', cached.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(cached.buffer);
    return;
  }

  try {
    const endpoint =
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}` +
      `/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}` +
      `/documents/productMedia/${encodeURIComponent(mediaId)}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;

    const response = await fetch(endpoint);
    if (!response.ok) {
      res.status(response.status === 404 ? 404 : 502).send('Media not found');
      return;
    }

    const docData = (await response.json()) as {
      fields?: {
        mimeType?: { stringValue?: string };
        dataBase64?: { stringValue?: string };
      };
    };

    const mimeType = docData.fields?.mimeType?.stringValue;
    const dataBase64 = docData.fields?.dataBase64?.stringValue;
    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType) || !dataBase64) {
      res.status(404).send('Media content unavailable');
      return;
    }

    const buffer = Buffer.from(dataBase64, 'base64');
    cacheMedia(mediaId, { mimeType, buffer });

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(buffer);
  } catch (error) {
    console.error('Error serving media:', mediaId, error);
    res.status(500).send('Error loading media');
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dulce Momento server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
