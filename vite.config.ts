import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 証券外務員二種 学習アプリ
// base を相対パス('./')にすることで、ルート配信でもサブディレクトリ配信でも動作する。
export default defineConfig({
  plugins: [react()],
  base: './',
})
