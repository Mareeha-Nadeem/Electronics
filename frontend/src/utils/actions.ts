'use client'

import { createClient } from '@/utils/supabase/client'

export async function logout() {
  const supabase = createClient()
  await supabase.auth.signOut()
  window.location.href = '/signin'
}
export async function getCategories() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('Category')  
    .select('id, name')

  if (error) {
    console.error('Error fetching categories:', error)
    return []
  }

  return data
}