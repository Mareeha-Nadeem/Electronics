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
export async function getSubcategories(categoryId: number) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('Subcategory')
    .select('id, name')
    .eq('categoryid', categoryId)

  if (error) {
    console.error('Error fetching subcategories:', error)
    return []
  }

  return data
}