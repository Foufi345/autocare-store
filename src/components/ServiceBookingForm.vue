<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase'
import { useAnalytics } from '@/composables/useAnalytics'

const { t } = useI18n()
const { trackServiceBooking } = useAnalytics()

const props = defineProps({
  selectedService: {
    type: Object,
    default: null
  },
  services: {
    type: Array,
    default: () => []
  }
})

const formData = ref({
  service_id: '',
  name: '',
  phone: '',
  date: '',
  time: '',
  carMake: '',
  carModel: '',
  carYear: '',
  licensePlate: '',
  notes: ''
})

const loading = ref(false)
const submitted = ref(false)

watch(() => props.selectedService, (newService) => {
  if (newService) {
    formData.value.service_id = newService.id
  }
}, { immediate: true })

const timeSlots = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
  '04:00 PM', '05:00 PM'
]

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 30 }, (_, i) => currentYear - i)

const spamCheck = ref('') // Honeypot
const formLoadTime = Date.now()

const allowOnlyLetters = (e) => {
  const char = String.fromCharCode(e.keyCode);
  if (/^[A-Za-z\s]+$/.test(char)) return true;
  else e.preventDefault();
}

const allowOnlyNumbers = (e) => {
  const char = String.fromCharCode(e.keyCode);
  if (/^[0-9]+$/.test(char)) return true;
  else e.preventDefault();
}

const submitBooking = async () => {
  // 1. Honeypot check
  if (spamCheck.value) {
    console.log("Spam detected: Honeypot filled")
    return
  }

  // 2. Minimum time check (e.g. 2 seconds)
  const timeElapsed = Date.now() - formLoadTime
  if (timeElapsed < 2000) {
    console.log("Spam detected: Form submitted too quickly")
    return
  }

  loading.value = true

  const generatedBookingNumber = `BK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`

  // Format time properly if needed, but since it's just '08:00 AM', we can insert as is if it fits the schema (Postgres `time` needs to be parsable). Let's convert to 24h format for Postgres time column.
  let timeStr = formData.value.time
  if (timeStr) {
    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':');
    if (hours === '12') {
      hours = '00';
    }
    if (modifier === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    timeStr = `${hours}:${minutes}:00`
  }

  const bookingData = {
    booking_number: generatedBookingNumber,
    service_package_id: formData.value.service_id,
    customer_name: formData.value.name,
    phone: formData.value.phone,
    vehicle_make: formData.value.carMake,
    vehicle_model: formData.value.carModel,
    vehicle_year: parseInt(formData.value.carYear) || null,
    license_plate: formData.value.licensePlate,
    preferred_date: formData.value.date,
    preferred_time: timeStr,
    notes: formData.value.notes,
    status: 'pending'
  }

  try {
    const { error } = await supabase
      .from('bookings')
      .insert(bookingData)

    if (error) throw error
    
    trackServiceBooking(formData.value.service_id, formData.value.date)

    loading.value = false
    submitted.value = true

    setTimeout(() => {
      submitted.value = false
      resetForm()
    }, 5000)

  } catch (error) {
    console.error('Error submitting booking:', error)
    loading.value = false
    alert('There was an error submitting your booking. Please try again.')
  }
}

const resetForm = () => {
  formData.value = {
    service_id: props.selectedService?.id || '',
    name: '',
    phone: '',
    date: '',
    time: '',
    carMake: '',
    carModel: '',
    carYear: '',
    licensePlate: '',
    notes: ''
  }
}

const getMinDate = () => {
  const today = new Date()
  return today.toISOString().split('T')[0]
}
</script>

<template>
  <div class="bg-gray-50 dark:bg-dark-lighter border border-gray-200 dark:border-secondary-800 rounded-lg p-8">
    <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-2 text-center">
      {{ t('booking.title') }} <span class="text-primary">{{ t('booking.appointment') }}</span>
    </h2>
    <p class="text-gray-600 dark:text-gray-400 text-center mb-8">{{ t('booking.subtitle') }}</p>

    <!-- Success Message -->
    <transition enter-active-class="transition-all duration-500 ease-out" enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100">
      <div v-if="submitted" class="mb-8 p-6 bg-green-500/10 border border-green-500/30 rounded-lg text-center">
        <div class="text-5xl mb-3">✅</div>
        <h3 class="text-2xl font-bold text-green-500 mb-2">{{ t('booking.confirmed') }}</h3>
        <p class="text-gray-700 dark:text-gray-300">{{ t('booking.confirmedMsg') }}</p>
      </div>
    </transition>

    <form @submit.prevent="submitBooking" v-if="!submitted" class="space-y-6">
      <!-- Service Selection -->
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {{ t('booking.service') }} <span class="text-red-500">*</span>
        </label>
        <select v-model="formData.service_id" required class="input-field">
          <option value="">{{ t('booking.selectService') }}</option>
          <option v-for="service in props.services" :key="service.id" :value="service.id">
            <span dir="ltr">{{ service.name }} - {{ service.price }} DA</span>
          </option>
        </select>
      </div>

      <!-- Personal Information -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {{ t('booking.name') }} <span class="text-red-500">*</span>
          </label>
          <input v-model="formData.name" type="text" required :placeholder="t('booking.namePlaceholder')"
            class="input-field" maxlength="50" @keypress="allowOnlyLetters" @paste.prevent />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {{ t('booking.phoneNumber') }} <span class="text-red-500">*</span>
          </label>
          <input v-model="formData.phone" type="tel" required :placeholder="t('booking.phonePlaceholder')"
            class="input-field" maxlength="10" @keypress="allowOnlyNumbers" @paste.prevent />
        </div>
      </div>

      <!-- Date & Time -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {{ t('booking.date') }} <span class="text-red-500">*</span>
          </label>
          <input v-model="formData.date" type="date" required :min="getMinDate()" class="input-field" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {{ t('booking.time') }} <span class="text-red-500">*</span>
          </label>
          <select v-model="formData.time" required class="input-field">
            <option value="">{{ t('booking.selectTime') }}</option>
            <option v-for="slot in timeSlots" :key="slot" :value="slot">
              {{ slot }}
            </option>
          </select>
        </div>
      </div>

      <!-- Vehicle Information -->
      <div class="border-t border-gray-200 dark:border-secondary-800 pt-6">
        <h3 class="text-xl font-heading font-semibold text-gray-900 dark:text-gray-100 mb-4">{{
          t('booking.vehicleDetails') }}</h3>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {{ t('shop.make') }} <span class="text-red-500">*</span>
            </label>
            <input v-model="formData.carMake" type="text" required :placeholder="t('booking.makePlaceholder')"
              class="input-field" maxlength="50" @paste.prevent />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {{ t('booking.model') }} <span class="text-red-500">*</span>
            </label>
            <input v-model="formData.carModel" type="text" required :placeholder="t('booking.modelPlaceholder')"
              class="input-field" maxlength="50" @paste.prevent />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {{ t('booking.year') }} <span class="text-red-500">*</span>
            </label>
            <select v-model="formData.carYear" required class="input-field">
              <option value="">{{ t('booking.selectYear') }}</option>
              <option v-for="year in years" :key="year" :value="year">
                {{ year }}
              </option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {{ t('booking.licensePlate') }}
          </label>
          <input v-model="formData.licensePlate" type="text" :placeholder="t('booking.platePlaceholder')"
            class="input-field" maxlength="20" @paste.prevent />
        </div>
      </div>

      <!-- Additional Notes -->
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {{ t('booking.notes') }}
        </label>
        <textarea v-model="formData.notes" rows="4" :placeholder="t('booking.notesPlaceholder')"
          class="input-field resize-none" maxlength="200" @paste.prevent></textarea>
      </div>

      <!-- Submit Button -->
      <div class="pt-4">
        <button type="submit" :disabled="loading"
          class="btn-primary w-full text-lg py-4 disabled:opacity-50 disabled:cursor-not-allowed">
          <span v-if="!loading" class="flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 me-2" fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {{ t('booking.confirm') }}
          </span>
          <span v-else class="flex items-center justify-center">
            <svg class="animate-spin h-6 w-6 me-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
              </path>
            </svg>
            {{ t('booking.processing') }}
          </span>
        </button>
      </div>
      <!-- Honeypot Field -->
      <div class="opacity-0 absolute top-0 start-0 h-0 w-0 overflow-hidden -z-10">
        <label for="booking_url">Website URL</label>
        <input type="text" id="booking_url" v-model="spamCheck" tabindex="-1" autocomplete="off">
      </div>
    </form>
  </div>
</template>
