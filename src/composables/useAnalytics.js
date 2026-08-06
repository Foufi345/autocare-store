import { onMounted } from 'vue'

export function useAnalytics() {
  const trackEvent = (eventName, props = {}) => {
    // We are using Plausible for privacy-friendly tracking
    // If plausible is available globally, we call it
    if (typeof window !== 'undefined' && window.plausible) {
      window.plausible(eventName, { props })
    } else {
      // Fallback/debug logger
      console.log(`[Analytics Event Tracked]: ${eventName}`, props)
    }
  }

  const trackCheckout = (orderId, total) => {
    trackEvent('completed_checkout', { order_id: orderId, value: total })
  }

  const trackServiceBooking = (serviceSlug, date) => {
    trackEvent('submitted_service_booking', { service: serviceSlug, date: date })
  }

  const trackWhatsappClick = () => {
    trackEvent('click_whatsapp')
  }

  const trackGoogleReviewClick = () => {
    trackEvent('click_google_review')
  }

  return {
    trackEvent,
    trackCheckout,
    trackServiceBooking,
    trackWhatsappClick,
    trackGoogleReviewClick
  }
}
