/**
 * Optional helper script to pre-download the Apache-2.0 Food-101 ONNX model
 * into public/models/ so the Vite dev server serves it offline with zero external requests.
 * Usage: npm run download-model
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.resolve(__dirname, '../public/models');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'mobilenet_v2_food101.onnx');
const MODEL_URL =
  'https://huggingface.co/AlexKoff88/mobilenet_v2_food101/resolve/main/mobilenet_v2_food101.onnx';

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  console.log(`Downloading Food-101 ONNX model from:\n  ${MODEL_URL}`);

  const response = await fetch(MODEL_URL, { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(`Download failed with HTTP ${response.status} ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.byteLength < 100_000) {
    throw new Error(`Unexpected small file (${buffer.byteLength} bytes). Aborting.`);
  }

  await fs.writeFile(OUTPUT_FILE, buffer);
  const sizeMb = (buffer.byteLength / (1024 * 1024)).toFixed(2);
  console.log(`Saved ${sizeMb} MB to ${OUTPUT_FILE}`);
}

main().catch((err) => {
  console.error('Model download failed:', err.message);
  process.exit(1);
});
