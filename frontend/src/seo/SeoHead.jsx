import { useEffect } from 'react'

function upsertMeta(selector, attributes) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    document.head.appendChild(el)
  }
  Object.entries(attributes).forEach(([key, value]) => {
    el.setAttribute(key, value)
  })
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function SeoHead({
  lang = 'en',
  dir = 'ltr',
  title,
  description,
  robots = 'index, follow',
  locale = 'en_US',
  faqs = [],
}) {
  useEffect(() => {
    const origin = window.location.origin
    const canonicalUrl = `${origin}${window.location.pathname}`

    document.documentElement.setAttribute('lang', lang)
    document.documentElement.setAttribute('dir', dir)
    document.title = title

    upsertMeta('meta[name="description"]', { name: 'description', content: description })
    upsertMeta('meta[name="robots"]', { name: 'robots', content: robots })
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' })
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: 'AgriDeep' })
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title })
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description })
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl })
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: `${origin}/og-agrideep.jpg` })
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: locale })
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' })
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title })
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description })
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: `${origin}/og-agrideep.jpg` })

    upsertLink('canonical', canonicalUrl)

    const graph = [
      {
        '@type': 'Organization',
        name: 'AgriDeep',
        url: origin,
        description,
      },
      {
        '@type': 'SoftwareApplication',
        name: 'AgriDeep',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: lang,
        url: canonicalUrl,
        description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EUR',
        },
        areaServed: ['Tunisia', 'Spain', 'Mediterranean'],
      },
    ]

    if (faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      })
    }

    let ldScript = document.getElementById('agrideep-ld-json')
    if (!ldScript) {
      ldScript = document.createElement('script')
      ldScript.id = 'agrideep-ld-json'
      ldScript.type = 'application/ld+json'
      document.head.appendChild(ldScript)
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    })
  }, [lang, dir, title, description, robots, locale, faqs])

  return null
}

export default SeoHead
