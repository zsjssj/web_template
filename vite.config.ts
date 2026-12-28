import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import VueRouter from 'vue-router/vite';
import vue from '@vitejs/plugin-vue';
// import vueDevTools from 'vite-plugin-vue-devtools';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import { VueHooksPlusResolver } from '@vue-hooks-plus/resolvers';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    VueRouter({
      routesFolder: [{ src: 'src/views', path: '' }],
      dts: './src/types/typed-router.d.ts',
      extensions: ['.vue'],
      exclude: ['**/utils/**', '**/config/**', '**/components/**'] //排除components文件夹下的文件，避免被当做路由处理
    }),
    vue(),
    // vueDevTools(),
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia'],
      resolvers: [ElementPlusResolver(), VueHooksPlusResolver()],
      dts: fileURLToPath(new URL('./src/types/auto-imports.d.ts', import.meta.url)),
      dirs: ['./src/components/element', './src/stores/', './src/utils/hooks', './src/utils/util.ts', './src/utils/static'] //自定义组件、hooks自动引入
    }),
    Components({
      resolvers: [ElementPlusResolver()],
      dts: fileURLToPath(new URL('./src/types/components.d.ts', import.meta.url))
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
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
        @use "@a/styles/mixins.scss" as *;
        @use "@a/styles/variables.scss" as *;
        `
      }
    }
  },
  build: {
    rolldownOptions: {
      treeshake: {
        manualPureFunctions: ['console.log', 'console.info', 'console.warn', 'console.debug']
      },
      output: {
        // minify: {
        //   compress: { dropConsole: true, dropDebugger: true }
        // },
        // 将体积较大且相互独立的第三方库拆分为独立 chunk，避免被合并进首屏共享 chunk
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('@sparkjsdev/spark')) return 'spark';
          if (id.includes('/three/') || id.includes('/three-')) return 'three';
          if (id.includes('echarts') || id.includes('zrender')) return 'echarts';
          if (id.includes('@joint') || id.includes('jointjs') || id.includes('/dagre') || id.includes('/graphlib')) return 'joint';
          if (id.includes('jspdf') || id.includes('html2canvas')) return 'export-tools';
          if (id.includes('element-plus') || id.includes('@element-plus')) return 'element-plus';
          if (id.includes('gsap')) return 'gsap';
          return 'vendor';
        }
      }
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
