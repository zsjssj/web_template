import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import AutoImport from 'unplugin-auto-import/vite';
import { VueHooksPlusResolver } from '@vue-hooks-plus/resolvers';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia'],
      resolvers: [VueHooksPlusResolver()],
      dts: fileURLToPath(new URL('./src/types/auto-imports.d.ts', import.meta.url)),
      dirs: [] //自定义组件、hooks自动引入
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@a': fileURLToPath(new URL('./src/assets', import.meta.url)),
      '@c': fileURLToPath(new URL('./src/components', import.meta.url)),
      '@s': fileURLToPath(new URL('./src/stores', import.meta.url)),
      '@u': fileURLToPath(new URL('./src/utils', import.meta.url)),
      '@v': fileURLToPath(new URL('./src/views', import.meta.url))
    }
  },
  server: {
    host: '0.0.0.0', //ip地址
    port: 5173, // 设置服务启动端口号
    proxy: {
      '/serverapi': {
        target: loadEnv('development', process.cwd()).VITE_API_BASE_URL, // 代理目标地址
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/serverapi/, '')
      }
    }
  }
});
