import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'

export const useSettingsStore = defineStore('settings', () => {
  const contactInfo = ref({
    address: 'N34, Zone Industrielle, Algiers',
    phone: '0555137114',
    email: 'info@autocare.com'
  })

  const mapLocation = ref({
    embed_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2482.3538386162063!2d-0.05442278841468648!3d51.525069609295635!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48761dc41f8d728b%3A0x77dbf2d218986968!2sAutocare%20MOT%2C%20Tyres%20%26%20Service%20Centre!5e0!3m2!1sen!2sdz!4v1793343123423!5m2!1sen!2sdz'
  })

  const businessHoursRaw = ref({
    monday: '8:00 AM - 6:00 PM',
    tuesday: '8:00 AM - 6:00 PM',
    wednesday: '8:00 AM - 6:00 PM',
    thursday: '8:00 AM - 6:00 PM',
    friday: '8:00 AM - 6:00 PM',
    saturday: '8:00 AM - 6:00 PM',
    sunday: 'Closed'
  })

  const socialLinks = ref({
    facebook: '#',
    instagram: '#',
    tiktok: '#'
  })

  const logo = ref(null)
  const heroBanner = ref(null)

  const loading = ref(false)
  const fetched = ref(false)

  const businessHours = computed(() => {
    const bh = businessHoursRaw.value
    if (!bh) return []

    if (typeof bh === 'object' && !Array.isArray(bh)) {
      return Object.entries(bh).map(([day, val]) => ({
        label: day.charAt(0).toUpperCase() + day.slice(1),
        value: val || 'Closed'
      }))
    }

    if (Array.isArray(bh)) {
      return bh
    }

    return []
  })

  const fetchSettings = async () => {
    if (fetched.value || loading.value) return
    loading.value = true
    try {
      const { data, error } = await supabase.from('site_settings').select('*')
      if (error) throw error

      if (data && data.length > 0) {
        data.forEach(setting => {
          if (setting.key === 'contact_info') contactInfo.value = setting.value
          if (setting.key === 'map_location') mapLocation.value = setting.value
          if (setting.key === 'business_hours') businessHoursRaw.value = setting.value
          if (setting.key === 'social_links') socialLinks.value = setting.value
          if (setting.key === 'logo') logo.value = setting.value
          if (setting.key === 'hero_banner') heroBanner.value = setting.value
        })
      }
      fetched.value = true
    } catch (err) {
      console.error('Error fetching settings:', err)
    } finally {
      loading.value = false
    }
  }

  return { contactInfo, mapLocation, businessHoursRaw, businessHours, socialLinks, logo, heroBanner, fetchSettings }
})
