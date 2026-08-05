export function getLocalized(val, locale = 'en') {
  if (!val) return ''
  try {
    const parsed = JSON.parse(val)
    if (typeof parsed === 'object') {
      return parsed[locale] || parsed.en || parsed.fr || parsed.ar || ''
    }
  } catch (e) {
    // If it's not JSON, return the raw value
  }
  return val
}
