<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/stores/toast'
import { uploadImage, deleteImage } from '@/lib/cloudinary'

const toastStore = useToastStore()
const loading = ref(true)
const saving = ref(false)

const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const timeOptions = [
  'Closed',
  '12:00 AM', '1:00 AM', '2:00 AM', '3:00 AM', '4:00 AM', '5:00 AM',
  '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM',
  '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM'
]

const endTimeOptions = timeOptions.filter(t => t !== 'Closed')

const hoursState = ref({
  monday: { open: '8:00 AM', close: '6:00 PM', isClosed: false },
  tuesday: { open: '8:00 AM', close: '6:00 PM', isClosed: false },
  wednesday: { open: '8:00 AM', close: '6:00 PM', isClosed: false },
  thursday: { open: '8:00 AM', close: '6:00 PM', isClosed: false },
  friday: { open: '8:00 AM', close: '6:00 PM', isClosed: false },
  saturday: { open: '8:00 AM', close: '6:00 PM', isClosed: false },
  sunday: { open: 'Closed', close: '6:00 PM', isClosed: true }
})

const settings = ref({
  business_hours: {
    monday: '', tuesday: '', wednesday: '', thursday: '', friday: '', saturday: '', sunday: ''
  },
  social_links: {
    facebook: '', instagram: '', tiktok: ''
  }
})

const normalizeTime = (timeStr) => {
  if (!timeStr) return ''
  timeStr = timeStr.trim()
  if (timeOptions.includes(timeStr)) return timeStr
  
  const match = timeStr.match(/^(\d{1,2}):(\d{2})$/)
  if (match) {
    let hours = parseInt(match[1], 10)
    const mins = match[2]
    const ampm = hours >= 12 ? 'PM' : 'AM'
    hours = hours % 12
    if (hours === 0) hours = 12
    const formatted = `${hours}:${mins} ${ampm}`
    if (timeOptions.includes(formatted)) return formatted
  }
  return timeStr
}

const syncSettingsFromState = () => {
  daysOfWeek.forEach(day => {
    const state = hoursState.value[day]
    if (state.isClosed || state.open === 'Closed') {
      settings.value.business_hours[day] = 'Closed'
    } else {
      settings.value.business_hours[day] = `${state.open} - ${state.close}`
    }
  })
}

const syncStateFromSettings = () => {
  daysOfWeek.forEach(day => {
    const val = settings.value.business_hours[day] || ''
    if (!val || val.toLowerCase() === 'closed') {
      hoursState.value[day] = { open: 'Closed', close: '6:00 PM', isClosed: true }
    } else {
      const parts = val.split('-').map(s => s.trim())
      if (parts.length === 2) {
        hoursState.value[day] = {
          open: normalizeTime(parts[0]) || '8:00 AM',
          close: normalizeTime(parts[1]) || '6:00 PM',
          isClosed: false
        }
      } else {
        hoursState.value[day] = { open: '8:00 AM', close: '6:00 PM', isClosed: false }
      }
    }
  })
  syncSettingsFromState()
}

const handleOpenChange = (day, event) => {
  const val = event.target.value
  if (val === 'Closed') {
    hoursState.value[day].isClosed = true
    hoursState.value[day].open = 'Closed'
  } else {
    hoursState.value[day].isClosed = false
    hoursState.value[day].open = val
  }
  syncSettingsFromState()
}

const handleCloseChange = (day, event) => {
  const val = event.target.value
  hoursState.value[day].close = val
  syncSettingsFromState()
}

const fetchSettings = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase.from('site_settings').select('*')
    if (error) throw error
    
    if (data) {
      data.forEach(item => {
        if (settings.value[item.key]) {
          settings.value[item.key] = item.value
        }
      })
    }
    syncStateFromSettings()
  } catch (error) {
    console.error('Error fetching settings:', error)
    toastStore.addToast('Failed to load settings', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSettings()
})

const saveSettings = async () => {
  saving.value = true
  try {
    syncSettingsFromState()
    const updates = Object.keys(settings.value).map(key => ({
      key,
      value: settings.value[key]
    }))

    const { error } = await supabase.from('site_settings').upsert(updates)
    if (error) throw error
    
    toastStore.addToast('Settings saved successfully', 'success')
  } catch (error) {
    console.error('Error saving settings:', error)
    toastStore.addToast('Failed to save settings', 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Site Settings</h1>
      <button @click="saveSettings" :disabled="saving" class="btn-primary text-sm px-6 py-2 flex items-center disabled:opacity-70">
        <span v-if="saving" class="animate-spin me-2">⏳</span>
        {{ saving ? 'Saving...' : 'Save All Settings' }}
      </button>
    </div>

    <div v-if="loading" class="flex justify-center items-center h-64">
      <span class="animate-spin text-4xl">⏳</span>
    </div>

    <div v-else class="space-y-8 pb-12">
      <!-- Business Hours -->
      <section class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <h2 class="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">Business Hours</h2>
        
        <div class="space-y-3">
          <div 
            v-for="day in daysOfWeek" 
            :key="day" 
            class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg bg-gray-50 dark:bg-dark border border-gray-200 dark:border-secondary-800"
          >
            <div class="w-28 font-semibold text-gray-900 dark:text-gray-100 capitalize">
              {{ day }}
            </div>
            
            <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Opening Time</label>
                <select 
                  :value="hoursState[day].open" 
                  @change="handleOpenChange(day, $event)" 
                  class="input-field w-full text-sm"
                >
                  <option v-for="time in timeOptions" :key="time" :value="time">{{ time }}</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Closing Time</label>
                <select 
                  :disabled="hoursState[day].isClosed" 
                  :value="hoursState[day].close" 
                  @change="handleCloseChange(day, $event)" 
                  class="input-field w-full text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <option v-for="time in endTimeOptions" :key="time" :value="time">{{ time }}</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Social Links -->
      <section class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <h2 class="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">Social Media Links</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Facebook URL</label>
            <input v-model="settings.social_links.facebook" type="url" class="mt-1 input-field w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Instagram URL</label>
            <input v-model="settings.social_links.instagram" type="url" class="mt-1 input-field w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">TikTok URL</label>
            <input v-model="settings.social_links.tiktok" type="url" class="mt-1 input-field w-full" />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
