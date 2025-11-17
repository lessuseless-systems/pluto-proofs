import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig(({ mode }) => {
  const scriptName = process.argv[process.argv.length - 1];

  return {
    build: {
      lib: {
        entry: path.resolve(__dirname, `../scripts/${scriptName}/main.ts`),
        formats: ['es'],
        fileName: 'index'
      },
      outDir: path.resolve(__dirname, `../scripts/${scriptName}/dist`),
      emptyOutDir: true,
      sourcemap: mode === 'development',
      minify: mode === 'production'
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '../scripts')
      }
    }
  };
});
