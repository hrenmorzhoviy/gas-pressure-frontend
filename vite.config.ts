import {defineConfig, loadEnv} from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'GAS_')
  return {
    plugins: [react()],
    server: {
      port: 3000,
      allowedHosts: ["terminal.local"],
      proxy: {
        '/api': {
          target: env.GAS_API_TARGET || 'http://127.0.0.1:8080',
          changeOrigin: true,
          timeout: 8000,
          proxyTimeout: 8000,
          configure(proxy) {
            proxy.prependListener('error', (_error, _request, response) => {
              if ('writeHead' in response && !response.headersSent) {
                response.writeHead(502).end()
              }
            })
          },
        },
        '/gas-media': {
          target: env.GAS_MEDIA_TARGET || 'http://127.0.0.1:9000',
          changeOrigin: true,
          rewrite: path => path.slice('/gas-media'.length),
        },
      },
    },
  }
});
