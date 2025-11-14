import { fileURLToPath, URL } from 'node:url'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import type { ConfigEnv, UserConfig } from 'vite'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'

// https://vitejs.dev/config/
function pathResolve(dir: string): any {
  return fileURLToPath(new URL(dir, import.meta.url))
}
const alias: Record<string, string> = {
  '@': pathResolve('./src'),
  '~': pathResolve('./'),
}

const viteConfig = defineConfig(({ command, mode }: ConfigEnv): UserConfig => {
  const {
    VITE_PORT,
    VITE_OUTPUT_DIR,
    VITE_PUBLIC_PATH,
    VITE_API_URL,
    VITE_API_QL_TEST_URL,
    VITE_UPLOAD_API_URL
  } = loadEnv(mode, process.cwd())
  return {
    plugins: [
      vue(),
      vueJsx(),
      createSvgIconsPlugin({
        iconDirs: [path.resolve(process.cwd(), 'src/assets/svg')],
        symbolId: 'icon-[dir]-[name]',
        svgoOptions: {
          plugins: [
            {
              name: 'removeAttrs',
              params: { attrs: ['fill'] },
            },
          ],
        },
      }),
    ],
    resolve: {
      alias
    },
    build: {
      target: 'modules',
      minify: 'esbuild',
      sourcemap: false,
      polyfillModulePreload: false,
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          entryFileNames: `assets/[name].[hash].js`,
          chunkFileNames: `assets/[name].[hash].js`,
          assetFileNames: `assets/[name].[hash].[ext]`,
          compact: true,
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
          },
        },
      },
      terserOptions: {
        compress: {
          drop_console: mode === 'production',  // 移除console
        },
        format: {
          comments: mode === 'production' // 移除注释
        }
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "@/assets/varBase.scss" as *;`,
          api: 'modern-compiler' // 添加此配置
        }
      }
    },
    server: {
      host: '0.0.0.0',
      port: VITE_PORT as unknown as number,
      open: true,
      proxy: {
        '/baseApi': {
          target: VITE_API_URL,
          changeOrigin: true,
          rewrite: path => path.replace(/^\/baseApi/, ''),
        },
      },
    },
  }
})

export default viteConfig
