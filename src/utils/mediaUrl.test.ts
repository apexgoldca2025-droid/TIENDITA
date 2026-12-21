import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractMediaIdFromUrl,
  isLikelyWebpageShareUrl,
  normalizeDirectImageUrl,
} from './mediaUrl';

test('extractMediaIdFromUrl extracts IDs from /api/media paths and full URLs', () => {
  assert.equal(
    extractMediaIdFromUrl('/api/media/659608-mxxoicoh-but7e.jpg'),
    '659608-mxxoicoh-but7e',
  );
  assert.equal(
    extractMediaIdFromUrl('/api/media/torta-fresa-abc123.webp'),
    'torta-fresa-abc123',
  );
  assert.equal(
    extractMediaIdFromUrl('https://apexgoldca2025-droid.github.io/api/media/cake-1.png'),
    'cake-1',
  );
  assert.equal(extractMediaIdFromUrl('/api/media/cake-no-ext'), 'cake-no-ext');
  assert.equal(extractMediaIdFromUrl('https://example.com/photo.jpg'), null);
  assert.equal(extractMediaIdFromUrl('./src/assets/images/cake.jpg'), null);
  assert.equal(extractMediaIdFromUrl(''), null);
});

test('normalizeDirectImageUrl converts Google Drive and Dropbox share links', () => {
  assert.equal(
    normalizeDirectImageUrl('https://drive.google.com/file/d/1AbCdEfGhIjKl/view?usp=sharing'),
    'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKl',
  );
  assert.equal(
    normalizeDirectImageUrl('https://drive.google.com/open?id=1ZyXwVuTsRqPo'),
    'https://lh3.googleusercontent.com/d/1ZyXwVuTsRqPo',
  );
  assert.equal(
    normalizeDirectImageUrl('https://www.dropbox.com/s/abc/cake.jpg?dl=0'),
    'https://www.dropbox.com/s/abc/cake.jpg?raw=1',
  );
  assert.equal(
    normalizeDirectImageUrl('https://i.ibb.co/abc123/cake.jpg'),
    'https://i.ibb.co/abc123/cake.jpg',
  );
});

test('isLikelyWebpageShareUrl flags known HTML viewer pages and ignores direct URLs', () => {
  assert.equal(isLikelyWebpageShareUrl('https://kommodo.ai/i/9bIRwnTkGv7zZE40XhxL'), true);
  assert.equal(isLikelyWebpageShareUrl('https://ibb.co/xyz123'), true);
  assert.equal(isLikelyWebpageShareUrl('https://i.ibb.co/xyz123/cake.jpg'), false);
  assert.equal(isLikelyWebpageShareUrl('/api/media/659608-mxxoicoh-but7e.jpg'), false);
  assert.equal(isLikelyWebpageShareUrl('https://example.com/cake.png'), false);
});
