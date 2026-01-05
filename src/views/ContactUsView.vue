<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const formData = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
})

const loading = ref(false)
const submitted = ref(false)

const submitForm = async () => {
  loading.value = true

  try {
    const response = await fetch('https://formspree.io/f/mkogazgl', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(formData.value)
    })

    if (response.ok) {
      loading.value = false
      submitted.value = true

      setTimeout(() => {
        submitted.value = false
        formData.value = { name: '', email: '', subject: '', message: '' }
      }, 5000)
    } else {
      loading.value = false
      alert('Oops! There was a problem submitting your form.')
    }
  } catch (error) {
    loading.value = false
    alert('Oops! There was a problem submitting your form.')
  }
}
</script>

<template>
  <div class="contact-view py-12 bg-white dark:bg-dark min-h-screen">
    <div class="container mx-auto px-4">
      <!-- Header -->
      <div class="mb-12 text-center">
        <h1 class="text-5xl md:text-6xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4">
          {{ t('contact.title') }} <span class="text-primary">{{ t('contact.touch') }}</span>
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-400">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <!-- Contact Form -->
        <div class="card">
          <h2 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">{{ t('contact.sendMessage')
            }}</h2>

          <!-- Success Message -->
          <transition enter-active-class="transition-all duration-500 ease-out" enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100">
            <div v-if="submitted" class="mb-6 p-6 bg-green-500/10 border border-green-500/30 rounded-lg text-center">
              <div class="text-5xl mb-3">✉️</div>
              <h3 class="text-2xl font-bold text-green-500 mb-2">{{ t('contact.messageSent') }}</h3>
              <p class="text-gray-700 dark:text-gray-300">{{ t('contact.sentMsg') }}</p>
            </div>
          </transition>

          <form @submit.prevent="submitForm" v-if="!submitted" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ t('contact.yourName') }} <span class="text-primary">{{ t('common.required') }}</span>
                </label>
                <input v-model="formData.name" type="text" required :placeholder="t('booking.namePlaceholder')"
                  class="input-field" />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email <span class="text-primary">{{ t('common.required') }}</span>
                </label>
                <input v-model="formData.email" type="email" required :placeholder="t('booking.emailPlaceholder')"
                  class="input-field" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {{ t('contact.subject') }} <span class="text-primary">{{ t('common.required') }}</span>
              </label>
              <select v-model="formData.subject" required class="input-field">
                <option value="">{{ t('contact.selectSubject') }}</option>
                <option value="general">{{ t('contact.general') }}</option>
                <option value="product">{{ t('contact.product') }}</option>
                <option value="service">{{ t('contact.serviceInquiry') }}</option>
                <option value="complaint">{{ t('contact.complaint') }}</option>
                <option value="other">{{ t('contact.other') }}</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {{ t('contact.message') }} <span class="text-primary">{{ t('common.required') }}</span>
              </label>
              <textarea v-model="formData.message" required rows="5" :placeholder="t('contact.messagePlaceholder')"
                class="input-field resize-none"></textarea>
            </div>

            <button type="submit" :disabled="loading"
              class="btn-primary w-full py-4 disabled:opacity-50 disabled:cursor-not-allowed">
              <span v-if="!loading" class="flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
                  stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                {{ t('contact.send') }}
              </span>
              <span v-else class="flex items-center justify-center">
                <svg class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none"
                  viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                  </path>
                </svg>
                {{ t('contact.sending') }}
              </span>
            </button>
          </form>
        </div>

        <!-- Contact Info -->
        <div class="space-y-8">
          <div class="card">
            <h2 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">{{
              t('contact.contactInfo') }}</h2>

            <div class="space-y-6">
              <!-- Address -->
              <div class="flex items-start">
                <div class="bg-primary/10 p-3 rounded-lg mr-4 flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-gray-100 mb-1">{{ t('services.address') }}</h3>
                  <p class="text-gray-600 dark:text-gray-400">N29, Bouinan</p>
                </div>
              </div>

              <!-- Phone -->
              <div class="flex items-start">
                <div class="bg-primary/10 p-3 rounded-lg mr-4 flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-gray-100 mb-1">{{ t('services.phone') }}</h3>
                  <a href="tel:+1234567890"
                    class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">+213 540
                    789 345</a>
                </div>
              </div>

              <!-- Email -->
              <div class="flex items-start">
                <div class="bg-primary/10 p-3 rounded-lg mr-4 flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-gray-100 mb-1">{{ t('services.email') }}</h3>
                  <a href="mailto:info@yacineautox.com"
                    class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">info@yacineautox.com</a>
                </div>
              </div>

              <!-- Hours -->
              <div class="flex items-start">
                <div class="bg-primary/10 p-3 rounded-lg mr-4 flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-gray-100 mb-1">{{ t('footer.openingHours') }}</h3>
                  <p class="text-gray-600 dark:text-gray-400">{{ t('footer.weekdays') }}: 8:00 AM - 6:00 PM</p>
                  <p class="text-gray-600 dark:text-gray-400">{{ t('footer.friday') }}: 9:00 AM - 11:00 AM</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Map -->
          <div class="card">
            <h3 class="text-xl font-heading font-semibold text-gray-900 dark:text-gray-100 mb-4">{{
              t('services.location') }}</h3>
            <div class="rounded-lg overflow-hidden border border-gray-200 dark:border-secondary-800 h-64">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d931.885070331275!2d2.98780076916304!3d36.5322886032777!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128f071cda9108ab%3A0xb1519efe056a27bf!2sN29%2C%20Bouinan!5e0!3m2!1sen!2sdz!4v1765672327188!5m2!1sen!2sdz"
                width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy"></iframe>
            </div>
          </div>

          <!-- Social Links -->
          <div class="card">
            <h3 class="text-xl font-heading font-semibold text-gray-900 dark:text-gray-100 mb-4">{{
              t('contact.followUs') }}</h3>
            <div class="flex gap-4">
              <a href="#"
                class="bg-gray-100 dark:bg-dark-light hover:bg-primary hover:text-white p-3 rounded-lg text-gray-600 dark:text-gray-400 transition-all duration-300">
                <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a href="#"
                class="bg-gray-100 dark:bg-dark-light hover:bg-primary hover:text-white p-3 rounded-lg text-gray-600 dark:text-gray-400 transition-all duration-300">
                <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>
              <a href="#"
                class="bg-gray-100 dark:bg-dark-light hover:bg-primary hover:text-white p-3 rounded-lg text-gray-600 dark:text-gray-400 transition-all duration-300">
                <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
              </a>
              <a href="#"
                class="bg-gray-100 dark:bg-dark-light hover:bg-primary hover:text-white p-3 rounded-lg text-gray-600 dark:text-gray-400 transition-all duration-300">
                <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
