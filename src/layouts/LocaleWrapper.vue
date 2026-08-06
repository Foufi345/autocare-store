<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { SUPPORT_LOCALES } from '@/i18n'
import { useSettingsStore } from '@/stores/settings'
import { useJsonLd } from '@/composables/useJsonLd'

const route = useRoute()
const settingsStore = useSettingsStore()
const { getOrganizationSchema, getBreadcrumbSchema } = useJsonLd()

const hreflangs = computed(() => {
  // Extract the underlying path without the locale prefix
  const pathWithoutLocale = route.path.replace(new RegExp(`^/(${SUPPORT_LOCALES.join('|')})(?:/|$)`), '/')
  const normalizedPath = pathWithoutLocale === '/' ? '' : (pathWithoutLocale.startsWith('/') ? pathWithoutLocale : `/${pathWithoutLocale}`)
  
  const baseUrl = 'https://yacine-lubrifiants-webstore.vercel.app'
  const links = SUPPORT_LOCALES.map(loc => ({
    rel: 'alternate',
    hreflang: loc,
    href: `${baseUrl}/${loc}${normalizedPath}`
  }))
  
  // Add x-default pointing to 'en'
  links.push({
    rel: 'alternate',
    hreflang: 'x-default',
    href: `${baseUrl}/en${normalizedPath}`
  })
  
  return links
})

useHead(computed(() => {
  const scripts = []
  
  // Organization schema
  const orgSchema = getOrganizationSchema(settingsStore)
  if (orgSchema) {
    scripts.push({
      type: 'application/ld+json',
      innerHTML: JSON.stringify(orgSchema)
    })
  }
  
  
  // Breadcrumb schema
  const breadcrumbSchema = getBreadcrumbSchema(route)
  if (breadcrumbSchema) {
    scripts.push({
      type: 'application/ld+json',
      innerHTML: JSON.stringify(breadcrumbSchema)
    })
  }
  
  scripts.push({
    type: 'application/ld+json',
    innerHTML: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", "name": "TEST2" })
  })

  return {
    link: hreflangs.value,
    script: scripts
  }
}))
</script>

<template>
  <RouterView />
</template>
