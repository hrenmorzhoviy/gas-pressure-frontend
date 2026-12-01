import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const pagesBase = '/gas-pressure-frontend/'

function lanHttps(env: Record<string, string>) {
  const cert = env.GAS_TLS_CERT || '.certs/gas-lab7.pem'
  const key = env.GAS_TLS_KEY || '.certs/gas-lab7-key.pem'

  try {
    return { cert: readFileSync(cert), key: readFileSync(key) }
  } catch (error) {
    throw new Error(`Для HTTPS нужны сертификат ${cert} и ключ ${key}. См. запуск ЛР‑7 в README.md.`, { cause: error })
  }
}

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), 'GAS_')
  const pages = mode === 'pages'
  const lan = mode === 'lan' && command === 'serve' && !isPreview
  return {
    base: pages ? pagesBase : '/',
    plugins: [react(), ...(pages ? [VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        id: pagesBase,
        name: 'Газовый каталог',
        short_name: 'Газы',
        description: 'Каталог газов и их физических характеристик',
        lang: 'ru',
        start_url: `${pagesBase}#/gases`,
        scope: pagesBase,
        display: 'standalone',
        theme_color: '#103b50',
        background_color: '#f0f4f8',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,png,mp4}'],
        navigateFallback: 'index.html',
      },
    })] : [])],
    server: {
      port: 3000,
      host: lan ? '0.0.0.0' : undefined,
      strictPort: lan,
      https: lan ? lanHttps(env) : undefined,
      allowedHosts: ["terminal.local"],
      proxy: pages ? undefined : {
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
})
