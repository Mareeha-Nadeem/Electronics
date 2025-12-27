'use client'

import { createClient } from '@/utils/supabase/client'

/* ---------- AUTH ---------- */
export async function logout() {
  const supabase = createClient()
  await supabase.auth.signOut()
  window.location.href = '/signin'
}

/* ---------- CATEGORY ---------- */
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

export async function getProducts(filters?: {
  categoryId?: number;
  subcategoryId?: number;
  minPrice?: number;
  maxPrice?: number;
}) {
  const supabase = createClient()
  
  let query = supabase
    .from('Product')
    .select('*')  // Start with just * to test
   // ADD THIS
  
  // Apply filters conditionally
  if (filters?.categoryId) {
    query = query.eq('categoryid', filters.categoryId)
  }
  
  if (filters?.subcategoryId) {
    query = query.eq('subcategoryid', filters.subcategoryId)
  }
  
  if (filters?.minPrice) {
    query = query.gte('price', filters.minPrice)
  }
  
  if (filters?.maxPrice) {
    query = query.lte('price', filters.maxPrice)
  }

  const { data, error } = await query


  if (error) {
    console.error('Error fetching products:', error)
    return []
  }

  return data || []  // ADD || [] here
}

/* ---------- PRODUCT IMAGES ---------- */
export async function getProductImages(productId?: number) {
  const supabase = createClient()
  let query = supabase
    .from('ProductImage')
    .select('id, product_id, image_url')

  if (productId) query = query.eq('product_id', productId)

  const { data, error } = await query
  if (error) {
    console.error('Error fetching product images:', error)
    return []
  }
  return data
}

/* ---------- ORDERS ---------- */
export async function getOrders(userId?: string) {
  const supabase = createClient()
  let query = supabase
    .from('Order')
    .select('id, user_id, total_amount, status, created_at')

  if (userId) query = query.eq('user_id', userId)

  const { data, error } = await query
  if (error) {
    console.error('Error fetching orders:', error)
    return []
  }
  return data
}

/* ---------- ORDER ITEMS ---------- */
export async function getOrderItems(orderId: number) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('OrderItem')
    .select('id, order_id, product_id, quantity, price')
    .eq('order_id', orderId)

  if (error) {
    console.error('Error fetching order items:', error)
    return []
  }
  return data
}

/* ---------- CART ---------- */
export async function getCart(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('Cart')
    .select('id, user_id, product_id, quantity')
    .eq('user_id', userId)

  if (error) {
    console.error('Error fetching cart:', error)
    return []
  }
  return data
}


/* ---------- USERS ---------- */
export async function getUsers() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('User')
    .select('id, name, email, role')

  if (error) {
    console.error('Error fetching users:', error)
    return []
  }
  return data
}

/* ---------- REVIEWS ---------- */
export async function getReviews(productId?: number) {
  const supabase = createClient()
  let query = supabase
    .from('Review')
    .select('id, product_id, user_id, rating, comment, created_at')

  if (productId) query = query.eq('product_id', productId)

  const { data, error } = await query
  if (error) {
    console.error('Error fetching reviews:', error)
    return []
  }
  return data
}

/* ---------- USER SESSIONS ---------- */
export async function getUserSessions(userId?: string) {
  const supabase = createClient()
  let query = supabase
    .from('UserSession')
    .select('id, user_id, login_time, logout_time')

  if (userId) query = query.eq('user_id', userId)

  const { data, error } = await query
  if (error) {
    console.error('Error fetching user sessions:', error)
    return []
  }
  return data
}


