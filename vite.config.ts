import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'fs';

export default defineConfig(({ mode }) => {
  const isFirefox = mode === 'firefox';
  const target = isFirefox ? 'firefox' : 'chrome';
  const outDir = `dist/${target}`;

  return {
    build: {
      outDir,
      emptyOutDir: true,
      rollupOptions: {
        input: {
          background: resolve(__dirname, 'src/background.ts'),
        },
        output: {
          entryFileNames: '[name].js',
          format: 'iife',
        },
      },
    },
    plugins: [
      {
        name: 'copy-assets',
        closeBundle() {
          // Read the appropriate manifest
          const manifestPath = resolve(
            __dirname,
            `src/manifest.${target}.json`
          );
          const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));

          // Ensure dist directory exists
          mkdirSync(outDir, { recursive: true });

          // Write manifest to output directory
          writeFileSync(
            resolve(outDir, 'manifest.json'),
            JSON.stringify(manifest, null, 2)
          );

          console.log(`✓ Copied manifest.${target}.json to ${outDir}/manifest.json`);

          // Copy icons directory if it exists
          const iconsSource = resolve(__dirname, 'src/icons');
          const iconsDest = resolve(outDir, 'icons');

          if (existsSync(iconsSource)) {
            cpSync(iconsSource, iconsDest, { recursive: true });
            console.log(`✓ Copied icons to ${outDir}/icons`);
          } else {
            console.warn('⚠ Icons directory not found. Remember to add your icons to src/icons/');
          }
        },
      },
    ],
  };
});
