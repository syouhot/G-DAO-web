import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  },
  assetsInclude: ['**/*.svg'],
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          // 确保 SVG 文件被正确打包为独立文件
          if (assetInfo.name && assetInfo.name.endsWith('.svg')) {
            return 'assets/[name]-[hash][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        }
      }
    },
    // 确保 SVG 文件不被内联为 data URI
    assetsInlineLimit: 0
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      // 代理所有 /api 开头的请求到 https://api-test.gbpay.vip/
      // 本地开发环境使用代理，避免 CORS 问题
      "/api": {
        target: "https://api-test.gbpay.vip",
        changeOrigin: true,
        secure: true,
        // 保持路径不变
        rewrite: (path) => path
      }
    }
  }
});

