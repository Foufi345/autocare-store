import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const session = ref(null)
  const role = ref(null)
  const loading = ref(true)

  const checkAuth = async () => {
    loading.value = true
    try {
      const { data: { session: currentSession }, error } = await supabase.auth.getSession()
      if (error) throw error

      session.value = currentSession
      user.value = currentSession?.user || null

      if (user.value) {
        // Fetch role from profiles
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.value.id)
          .single()

        if (profileError && profileError.code !== 'PGRST116') {
          console.error('Error fetching profile:', profileError)
        }
        
        role.value = profile?.role || null
      } else {
        role.value = null
      }
    } catch (err) {
      console.error('Check auth error:', err)
      user.value = null
      session.value = null
      role.value = null
    } finally {
      loading.value = false
    }
  }

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    if (error) throw error
    
    // We update session, but we also need to check role to ensure they are admin
    session.value = data.session
    user.value = data.user
    
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.value.id)
      .single()
      
    if (profileError || (profile?.role !== 'admin' && profile?.role !== 'super_admin')) {
      await signOut() // Unauthorized
      throw new Error('Unauthorized. Admin access required.')
    }
    
    role.value = profile.role
    return data
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    user.value = null
    session.value = null
    role.value = null
  }
  
  // Set up listener for auth state changes
  supabase.auth.onAuthStateChange(async (event, currentSession) => {
    if (event === 'SIGNED_OUT') {
      user.value = null
      session.value = null
      role.value = null
    } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      // Re-validate role if missing
      if (!role.value && currentSession?.user) {
         const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', currentSession.user.id)
          .single()
          
         role.value = profile?.role || null
      }
    }
  })

  return { user, session, role, loading, checkAuth, signIn, signOut }
})
