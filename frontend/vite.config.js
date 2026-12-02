import { defineConfig } from 'vite'

// Configurações fora do conteúdo das aulas (ficam fora da pasta src):
//
// 1) esbuild jsx 'automatic': faz o Vite entender o JSX sem precisar do plugin
//    @vitejs/plugin-react (que depende do Babel e estava falhando no npm install).
//
// 2) proxy: o backend não tem CORS (e não pode ser alterado), então o navegador
//    bloquearia o fetch. Aqui o Vite repassa "/api/..." para "http://localhost:3000/...".
export default defineConfig({
  esbuild: {
    jsx: 'automatic',
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
