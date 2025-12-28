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

  // normalize DB shape to match frontend `Product` type
  const items = (data || []).map((p: any) => ({
    ...p,
    title: p.title ?? p.name ?? "",
    imgs: p.imgs ?? p.images ?? undefined,
  }))

  return items
}

// Paginated products helper
export async function getProductsPaginated(params?: {
  page?: number;
  limit?: number;
  categoryId?: number;
  subcategoryId?: number;
  minPrice?: number;
  maxPrice?: number;
}) {
  const supabase = createClient()

  const page = params?.page ?? 1
  const limit = params?.limit ?? 9
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query: any = supabase.from('Product').select('*', { count: 'exact' })

  if (params?.categoryId) query = query.eq('categoryid', params.categoryId)
  if (params?.subcategoryId) query = query.eq('subcategoryid', params.subcategoryId)
  if (params?.minPrice) query = query.gte('price', params.minPrice)
  if (params?.maxPrice) query = query.lte('price', params.maxPrice)

  query = query.range(from, to)

  const { data, count, error } = await query

  if (error) {
    console.error('Error fetching paginated products:', error)
    return { items: [], total: 0 }
  }

  const items = (data || []).map((p: any) => ({
    ...p,
    title: p.title ?? p.name ?? "",
    imgs: p.imgs ?? p.images ?? undefined,
  }))

  return { items, total: count ?? 0 }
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

export async function getProductAverageRating(productid: number) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('Review')
    .select('rating')
    .eq('productid', productid);

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    return { average: 0, count: 0 };
  }

  const average = data.reduce((sum, review) => sum + review.rating, 0) / data.length;
  
  return { 
    average: Number(average.toFixed(1)), 
    count: data.length 
  };
}

// return a map of category id -> product count
export async function getCategoryCounts() {
  const supabase = createClient()

  const { data, error } = await supabase.from('Product').select('categoryid')
  if (error) {
    console.error('Error fetching product categories for counts:', error)
    return {}
  }

  const counts: Record<number, number> = {}
  ;(data || []).forEach((p: any) => {
    const id = p.categoryid
    if (id == null) return
    counts[id] = (counts[id] || 0) + 1
  })

  return counts
}

// return a map of subcategory id -> product count for a given category
export async function getSubcategoryCounts(categoryId: number) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('Product')
    .select('subcategoryid')
    .eq('categoryid', categoryId)

  if (error) {
    console.error('Error fetching product subcategories for counts:', error)
    return {}
  }

  const counts: Record<number, number> = {}
  ;(data || []).forEach((p: any) => {
    const id = p.subcategoryid
    if (id == null) return
    counts[id] = (counts[id] || 0) + 1
  })

  return counts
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


