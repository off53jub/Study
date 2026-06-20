import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// 麻雀「何切る」アプリ。
// 同一リポジトリの証券外務員アプリ(ルート)と共存させるため、
// dist/mahjong/ に出力し /study/mahjong/ で配信する。
// base を相対パスにすることでサブパス配信でも動作する。
export default defineConfig({
  plugins: [react()],
  root: resolve(__dirname),
  base: './',
  build: {
    outDir: resolve(__dirname, '../../dist/mahjong'),
    emptyOutDir: true,
  },
})
