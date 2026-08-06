import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { visualizer } from 'rollup-plugin-visualizer'
import { createClient } from '@supabase/supabase-js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      vue(),
      vueDevTools(),
      process.env.ANALYZE === 'true' && visualizer({
        filename: 'stats.html',
        open: false,
        gzipSize: true
      })
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
    build: {
      rollupOptions: {
      }
    },
    ssgOptions: {
      script: 'async',
      formatting: 'minify',
      crittersOptions: false,
      async includedRoutes(paths, routes) {
        // Include static paths, exclude admin and dynamic placeholders (except :locale)
        const staticPaths = paths.filter(p => {
          if (p.startsWith('/admin')) return false;
          if (p.includes('*')) return false;
          // check if it has dynamic parts OTHER than :locale
          const hasOtherDynamic = p.replace('/:locale', '').includes(':')
          if (hasOtherDynamic) return false;
          return true;
        }).map(p => {
          let base = p.replace(/^\/:locale\/?/, '/')
          if (base === '') return '/'
          return base
        })
        
        let productPaths = []
        const supabaseUrl = env.VITE_SUPABASE_URL
        const supabaseKey = env.VITE_SUPABASE_ANON_KEY
        
        if (supabaseUrl && supabaseKey) {
          try {
            const supabase = createClient(supabaseUrl, supabaseKey)
            // Fetch only active products for sitemap (or all public)
            const { data: products } = await supabase.from('products').select('id')
            if (products) {
              productPaths = products.map(p => `/shop/${p.id}`)
            }
          } catch (e) {
            console.error('Failed to fetch products for SSG:', e)
          }
        }
        
        const allPaths = [...staticPaths, ...productPaths, '/404']
        const locales = ['en', 'fr', 'ar']
        const finalPaths = []
        
        for (const p of allPaths) {
          if (p === '/404') {
            finalPaths.push(p)
          } else if (p === '/') {
            finalPaths.push('/')
            locales.forEach(l => finalPaths.push(`/${l}`))
          } else {
            locales.forEach(l => finalPaths.push(`/${l}${p}`))
          }
        }
        
        return Array.from(new Set(finalPaths))
      },
      onFinished() {
        const distFolder = path.resolve(process.cwd(), 'dist')
        
        // Find all HTML files to generate sitemap
        const getHtmlFiles = (dir, fileList = []) => {
          const files = fs.readdirSync(dir)
          for (const file of files) {
            const filePath = path.join(dir, file)
            if (fs.statSync(filePath).isDirectory()) {
              getHtmlFiles(filePath, fileList)
            } else if (file.endsWith('.html') && !filePath.includes('/admin/')) {
              fileList.push(filePath)
            }
          }
          return fileList
        }
        
        const htmlFiles = getHtmlFiles(distFolder)
        const baseUrl = 'https://yacine-lubrifiants-webstore.vercel.app'
        const locales = ['en', 'fr', 'ar']
        const defaultLocale = 'en'
        
        const grouped = {}
        for (const file of htmlFiles) {
          let route = file.replace(distFolder, '').replace(/\\/g, '/').replace(/\/index\.html$/, '').replace(/\.html$/, '')
          if (route === '') route = '/'
          if (route === '/404') continue
          
          let baseRoute = route
          let locale = null
          
          for (const l of locales) {
            if (route === `/${l}` || route.startsWith(`/${l}/`)) {
              baseRoute = route.substring(l.length + 1) || '/'
              locale = l
              break
            }
          }
          
          if (!grouped[baseRoute]) grouped[baseRoute] = {}
          if (locale) {
            grouped[baseRoute][locale] = route
          } else if (route === '/') {
             grouped[baseRoute]['root'] = route
          }
        }
        
        let sitemapUrls = ''
        for (const baseRoute in grouped) {
          const variants = grouped[baseRoute]
          const availableLocales = locales.filter(l => variants[l])
          
          for (const locale of availableLocales) {
            sitemapUrls += `  <url>\n    <loc>${baseUrl}${variants[locale]}</loc>\n`
            for (const altLocale of availableLocales) {
              sitemapUrls += `    <xhtml:link rel="alternate" hreflang="${altLocale}" href="${baseUrl}${variants[altLocale]}" />\n`
            }
            if (variants[defaultLocale]) {
              sitemapUrls += `    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${variants[defaultLocale]}" />\n`
            }
            sitemapUrls += `  </url>\n`
          }
        }
        
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapUrls}</urlset>`
        
        fs.writeFileSync(path.join(distFolder, 'sitemap.xml'), sitemap)
        
        const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${baseUrl}/sitemap.xml`
        fs.writeFileSync(path.join(distFolder, 'robots.txt'), robotsTxt)
      }
    }
  }
})
