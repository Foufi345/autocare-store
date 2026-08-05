<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'

const toastStore = useToastStore()
const authStore = useAuthStore()

const profiles = ref([])
const loading = ref(true)

const fetchProfiles = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    profiles.value = data
  } catch (error) {
    console.error('Error fetching profiles:', error)
    toastStore.addToast('Failed to load users', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProfiles()
})

const updateRole = async (profileId, newRole) => {
  try {
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', profileId)
      
    if (error) throw error
    toastStore.addToast('User role updated', 'success')
    
    // Update local state
    const p = profiles.value.find(p => p.id === profileId)
    if (p) p.role = newRole
    
  } catch (error) {
    console.error('Error updating role:', error)
    toastStore.addToast('Failed to update role', 'error')
  }
}

const removeAccess = async (profileId) => {
  if (profileId === authStore.user.id) {
    toastStore.addToast('You cannot remove your own access!', 'error')
    return
  }

  if (!confirm('Are you sure you want to revoke this user\'s admin access? This deletes their profile record but keeps their auth account.')) return

  try {
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', profileId)
      
    if (error) throw error
    toastStore.addToast('Access revoked successfully', 'success')
    profiles.value = profiles.value.filter(p => p.id !== profileId)
  } catch (error) {
    console.error('Error removing access:', error)
    toastStore.addToast('Failed to remove access', 'error')
  }
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">User Administration</h1>
    </div>

    <!-- Instructions for inviting -->
    <div class="bg-blue-50 dark:bg-blue-900/20 border-s-4 border-blue-500 p-4 mb-8 rounded-e-md">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ms-3">
          <h3 class="text-sm font-bold text-blue-800 dark:text-blue-300">How to add a new Admin</h3>
          <div class="mt-2 text-sm text-blue-700 dark:text-blue-200">
            <p>For security reasons (preventing the exposure of the Supabase Service Role key on the frontend), new administrators cannot be invited directly from this UI.</p>
            <ol class="list-decimal ms-5 mt-2 space-y-1">
              <li>Log in to your Supabase Dashboard.</li>
              <li>Go to Authentication -> Users and click <strong>Invite User</strong>.</li>
              <li>Once the user accepts the invite and logs in for the first time, a row will be automatically created in the `profiles` table.</li>
              <li>Return to this screen to upgrade their role from `customer` to `admin` or `super_admin`.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start border-collapse">
          <thead>
            <tr class="bg-gray-50 dark:bg-secondary-800 border-b border-gray-200 dark:border-secondary-700">
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">User ID</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Role</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 text-end">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-secondary-700">
            <tr v-if="loading">
              <td colspan="3" class="px-6 py-8 text-center text-gray-500">
                <span class="animate-spin text-2xl inline-block">⏳</span>
              </td>
            </tr>
            <tr v-else-if="profiles.length === 0">
              <td colspan="3" class="px-6 py-8 text-center text-gray-500">No users found.</td>
            </tr>
            <tr v-for="profile in profiles" :key="profile.id" class="hover:bg-gray-50 dark:hover:bg-secondary-800/50">
              <td class="px-6 py-4 text-sm font-mono text-gray-600 dark:text-gray-400">
                {{ profile.id }}
                <span v-if="profile.id === authStore.user?.id" class="ms-2 bg-gray-200 dark:bg-secondary-700 text-xs px-2 py-0.5 rounded-full">You</span>
              </td>
              <td class="px-6 py-4">
                <select 
                  :value="profile.role" 
                  @change="updateRole(profile.id, $event.target.value)"
                  :disabled="profile.id === authStore.user?.id"
                  class="input-field py-1 ps-3 pe-8 text-sm font-semibold capitalize"
                  :class="{
                    'bg-purple-50 text-purple-800 border-purple-200': profile.role === 'super_admin',
                    'bg-blue-50 text-blue-800 border-blue-200': profile.role === 'admin',
                    'bg-gray-50 text-gray-800 border-gray-200': profile.role === 'customer'
                  }"
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </td>
              <td class="px-6 py-4 text-end">
                <button 
                  @click="removeAccess(profile.id)" 
                  :disabled="profile.id === authStore.user?.id"
                  class="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Revoke Access
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
