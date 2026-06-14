import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [
    dts({
      entryRoot: 'packages',
      tsconfigPath: './tsconfig.json',
      beforeWriteFile: (filePath, content) => {
        // 将 dist/core/src/index.d.ts 映射为 dist/core/index.d.ts
        const mappedPath = filePath.replace(
          /dist\/(core|react|vue)\/src\//,
          'dist/$1/'
        );
        return { filePath: mappedPath, content };
      },
    }),
  ],
  resolve: {
    alias: {
      '@zj/requests': resolve(__dirname, 'packages/core/src/index.ts'),
    },
  },
  build: {
    lib: {
      entry: {
        core: resolve(__dirname, 'packages/core/src/index.ts'),
        react: resolve(__dirname, 'packages/react/src/index.ts'),
        vue: resolve(__dirname, 'packages/vue/src/index.ts'),
      },
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: [
        'axios',
        '@tanstack/react-query',
        '@tanstack/vue-query',
        '@zj/requests',
      ],
      output: {
        entryFileNames: '[name]/index.[format].js',
      },
    },
  },
});
