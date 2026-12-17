import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import thirdPartyLicenses from './scripts/third-party-licenses.mjs';

// GitHub Pages では https://<user>.github.io/da108/ に置く。ローカルでは / で動かす
export default defineConfig(({ command, isPreview }) => ({
  base: process.env.DA108_BASE ?? (command === 'build' || isPreview ? '/da108/' : '/'),
  plugins: [react(), thirdPartyLicenses()],
  optimizeDeps: { exclude: ['webr'] },
  server: { fs: { allow: ['.'] } },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
}));
