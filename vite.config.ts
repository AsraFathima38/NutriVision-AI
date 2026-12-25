import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteStaticCopy } from 'vite-plugin-static-copy';

export default defineConfig({
  plugins: [
    react(),
    // Copy ONNX Runtime Web WASM & worker MJS assets so inference works locally without CDN reliance
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/onnxruntime-web/dist/*.{wasm,mjs}',
          dest: 'ort',
        },
      ],
    }),
  ],
  optimizeDeps: {
    // Prevent esbuild from pre-bundling onnxruntime-web dynamic WASM loaders
    exclude: ['onnxruntime-web'],
  },
});
