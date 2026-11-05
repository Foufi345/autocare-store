export function useJsonLd() {
  const baseUrl = 'https://yacine-lubrifiants-webstore.vercel.app' // Hardcoded or from env

  const getOrganizationSchema = (settings) => {
    if (!settings) return null
    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Auto Care",
      "url": baseUrl,
      "logo": settings.logo || `${baseUrl}/logo.png`,
      "sameAs": [
        settings.socialLinks?.facebook,
        settings.socialLinks?.instagram,
        settings.socialLinks?.tiktok
      ].filter(Boolean)
    }
  }

  const getLocalBusinessSchema = (settings) => {
    if (!settings) return null
    
    // Extract geo coordinates from Google Maps embed URL
    // Format usually contains !2d<longitude>!3d<latitude> or similar
    let latitude = "51.525069609295635"
    let longitude = "-0.05442278841468648" // Fallback coordinates (Autocare MOT, Tyres & Service Centre)
    
    if (settings.mapLocation?.embed_url) {
      const match2d = settings.mapLocation.embed_url.match(/!2d(-?[\d.]+)/)
      const match3d = settings.mapLocation.embed_url.match(/!3d(-?[\d.]+)/)
      if (match2d && match2d[1]) longitude = match2d[1]
      if (match3d && match3d[1]) latitude = match3d[1]
    }

    // Convert business hours to schema format
    const openingHoursSpecification = []
    if (settings.businessHoursRaw) {
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
      days.forEach(day => {
        const hours = settings.businessHoursRaw[day]
        if (hours && hours.toLowerCase() !== 'closed') {
          // simple parsing assuming "8:00 AM - 6:00 PM"
          const parts = hours.split('-').map(p => p.trim())
          if (parts.length === 2) {
            openingHoursSpecification.push({
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": day.charAt(0).toUpperCase() + day.slice(1),
              "opens": _convertTo24Hour(parts[0]),
              "closes": _convertTo24Hour(parts[1])
            })
          }
        }
      })
    }

    return {
      "@context": "https://schema.org",
      "@type": "AutomotiveBusiness",
      "name": "Auto Care",
      "image": settings.heroBanner || settings.logo,
      "@id": baseUrl,
      "url": baseUrl,
      "telephone": settings.contactInfo?.phone,
      "priceRange": "$$",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": settings.contactInfo?.address,
        "addressLocality": "Bouinan",
        "addressRegion": "Blida",
        "addressCountry": "DZ"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": latitude,
        "longitude": longitude
      },
      "openingHoursSpecification": openingHoursSpecification.length > 0 ? openingHoursSpecification : undefined,
      "sameAs": [
        settings.socialLinks?.facebook,
        settings.socialLinks?.instagram,
        settings.socialLinks?.tiktok
      ].filter(Boolean)
    }
  }

  const getProductSchema = (product, locale = 'en') => {
    if (!product) return null
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": product.name?.[locale] || product.name?.en || 'Product Name',
      "image": product.image_url,
      "description": product.description?.[locale] || product.description?.en || '',
      "sku": product.id,
      "offers": {
        "@type": "Offer",
        "url": `${baseUrl}/${locale}/shop/${product.id}`,
        "priceCurrency": "DZD",
        "price": product.price,
        "availability": product.stock_quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        "itemCondition": "https://schema.org/NewCondition"
      }
      // Note: aggregateRating can be added here later when reviews exist
    }
  }

  const getServiceSchema = (services, locale = 'en') => {
    if (!services || services.length === 0) return null
    return services.map(service => ({
      "@context": "https://schema.org",
      "@type": "Service",
      "name": service.name?.[locale] || service.name?.en || service.name,
      "description": service.description?.[locale] || service.description?.en || service.description,
      "provider": {
        "@type": "AutomotiveBusiness",
        "name": "Auto Care"
      },
      "offers": {
        "@type": "Offer",
        "priceCurrency": "DZD",
        "price": service.price,
        "url": `${baseUrl}/${locale}/services`
      }
    }))
  }

  const getBreadcrumbSchema = (route) => {
    // Generate BreadcrumbList based on matched routes
    const listItems = []
    const locale = route.params?.locale || 'en'
    
    listItems.push({
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": `${baseUrl}/${locale}`
    })

    let position = 2
    
    if (route.name && route.name !== 'home' && route.name !== 'not-found') {
      let pathStr = route.path
      if (pathStr.startsWith(`/${locale}`)) {
        pathStr = pathStr.substring(locale.length + 1)
      }
      
      const segments = pathStr.split('/').filter(Boolean)
      
      let runningPath = `/${locale}`
      segments.forEach(segment => {
        runningPath += `/${segment}`
        let name = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')
        
        // Formatting specific paths
        if (segment.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
           name = "Details"
        }
        
        listItems.push({
          "@type": "ListItem",
          "position": position,
          "name": name,
          "item": `${baseUrl}${runningPath}`
        })
        position++
      })
    }

    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": listItems
    }
  }

  // Helper for time conversion
  const _convertTo24Hour = (timeStr) => {
    if (!timeStr) return "00:00"
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i)
    if (!match) return timeStr
    let hours = parseInt(match[1])
    const mins = match[2]
    const ampm = match[3].toUpperCase()
    
    if (ampm === 'PM' && hours < 12) hours += 12
    if (ampm === 'AM' && hours === 12) hours = 0
    
    return `${hours.toString().padStart(2, '0')}:${mins}`
  }

  const getFaqSchema = (tm) => {
    try {
      const items = tm('faq.items')
      if (!items || !Array.isArray(items)) return null
      
      const mainEntity = items.map(item => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.a
        }
      }))
      
      return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": mainEntity
      }
    } catch (e) {
      return null
    }
  }

  return {
    getOrganizationSchema,
    getLocalBusinessSchema,
    getProductSchema,
    getServiceSchema,
    getBreadcrumbSchema,
    getFaqSchema
  }
}
