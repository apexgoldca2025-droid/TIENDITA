import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMediaId,
  buildMediaUrl,
  mimeTypeToExt,
  slugifyFilename,
} from './imageUpload.ts';

test('slugifyFilename strips accents, extension, and unsafe characters', () => {
  assert.equal(slugifyFilename('Torta de Piña & Coco.JPG'), 'torta-de-pina-coco');
  assert.equal(slugifyFilename('   '), 'torta');
  assert.equal(slugifyFilename('red_velvet_special.webp'), 'red-velvet-special');
});

test('mimeTypeToExt maps supported MIME types cleanly', () => {
  assert.equal(mimeTypeToExt('image/jpeg'), 'jpg');
  assert.equal(mimeTypeToExt('image/webp'), 'webp');
  assert.equal(mimeTypeToExt('image/png'), 'png');
});

test('buildMediaId and buildMediaUrl create safe portable URLs', () => {
  const id = buildMediaId('Torta Tres Leches!', 'abc123');
  assert.equal(id, 'torta-tres-leches-abc123');
  assert.equal(buildMediaUrl(id, 'image/jpeg'), '/api/media/torta-tres-leches-abc123.jpg');
});
