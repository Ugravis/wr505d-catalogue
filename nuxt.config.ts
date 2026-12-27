import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { version } from './package.json'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@nuxt/eslint', '@nuxt/test-utils', 'shadcn-nuxt'],
  app: {
    head: {
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }
      ]
    }
  },
  css: [
    '@fontsource-variable/bricolage-grotesque/opsz.css',
    '@fontsource-variable/figtree/wght.css',
    '~/assets/css/tailwind.css'
  ],
  runtimeConfig: {
    // NUXT_DEMO_REVIEWS=true serves tests/fixtures/reviews.json on every product page.
    demoReviews: false,
    public: {
      appVersion: version,
      // NUXT_PUBLIC_SITE_URL: origin of the canonical, sitemap and sharing URLs. Defaults to the one of the request.
      siteUrl: ''
    }
  },
  routeRules: {
    '/': { redirect: '/produits' }
  },
  vite: {
    plugins: [tailwindcss()]
  },
  shadcn: {
    prefix: '',
    componentDir: './app/components/ui'
  },
  alias: {
    '#types': fileURLToPath(new URL('./types', import.meta.url))
  },
  typescript: {
    strict: true,
    typeCheck: true
  }
})
