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

  // attach images from ProductImage / Supabase storage when available
  // await Promise.all(items.map(async (it: any) => {
  //   try {
  //     const imgs = await getProductImages(it.id)
  //     if (imgs && imgs.length > 0) {
  //       // split into thumbnails and previews heuristically
  //       it.imgs = it.imgs ?? { thumbnails: [], previews: [] }
  //       it.imgs.previews = imgs
  //       // thumbnails: try to use first N smaller variants if present, fallback to previews
  //       it.imgs.thumbnails = imgs.slice(0, 2)
  //     }
  //   } catch (e) {
  //     // ignore per-product image resolution errors
  //     console.error('Error attaching images for product', it.id, e)
  //   }
  // }))

  // fallback to static images
  items.forEach((it: any) => {
    if (!it.imgs || !it.imgs.previews || it.imgs.previews.length === 0) {
      it.imgs = {
        thumbnails: ["/images/noimage.png"],
        previews: ["/images/noimage.png"]
      }
    }
  })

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

  // attach images from ProductImage / Supabase storage when available
  // await Promise.all(items.map(async (it: any) => {
  //   try {
  //     const imgs = await getProductImages(it.id)
  //     if (imgs && imgs.length > 0) {
  //       it.imgs = it.imgs ?? { thumbnails: [], previews: [] }
  //       it.imgs.previews = imgs
  //       it.imgs.thumbnails = imgs.slice(0, 2)
  //     }
  //   } catch (e) {
  //     console.error('Error attaching images for product', it.id, e)
  //   }
  // }))
  // fallback to static images if no images attached
  items.forEach((it: any) => {
    if (!it.imgs || !it.imgs.previews || it.imgs.previews.length === 0) {
      it.imgs = {
        thumbnails: ["/images/noimage.png"],
        previews: ["/images/noimage.png"]
      }
    }
  })

  // attach ratings
  await Promise.all(items.map(async (it: any) => {
    try {
      const ratingData = await getProductAverageRating(it.id);
      it.rating = ratingData.average;
      it.ratingCount = ratingData.count;
    } catch (e) {
      it.rating = 0;
      it.ratingCount = 0;
    }
  }));

  return { items, total: count ?? 0 }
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

export async function getTopReviews(limit: number = 5) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('Review')
    .select(`
      rating,
      content,
      User (
        name
      )
    `)
    .order('rating', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching top reviews:', error)
    return []
  }

  // Map to Testimonial type
  const testimonials = (data || []).map((r: any) => ({
    review: r.content || 'No review text available.',
    authorName: r.User?.name || 'Anonymous',
    authorRole: 'Customer',
    authorImg: '/images/users/user-01.jpg', // default image
    rating: r.rating
  }))

  return testimonials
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
export async function getImagesByProductId(productid: number) {
  // kept for backward compatibility - defer to getProductImages
  return getProductImages(productid)
}

// fetch product image rows and return array of public URLs (prefers public URL from storage)
export async function getProductImages(productId?: number) {
  const supabase = createClient();

  // try possible column names for product id
  let { data, error } = await supabase.from('ProductImage').select('*').eq('productid', productId).order('id', { ascending: true })

  if ((data == null || data.length === 0) && productId != null) {
    const res = await supabase.from('ProductImage').select('*').eq('product_id', productId).order('id', { ascending: true })
    data = res.data
    error = res.error
  }

  if (error) {
    console.error('Error fetching product images:', error)
    return []
  }

  const bucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET ?? 'products'

  const urls: string[] = []
  for (const row of (data || [])) {
    try {
      // common column names
      const candidates = [row.image_url, row.url, row.path, row.filename, row.filepath, row.key]
      const first = candidates.find((c) => typeof c === 'string' && c.length > 0)

      if (!first) continue

      if (/^https?:\/\//i.test(first)) {
        urls.push(first)
        continue
      }

      // treat as storage path and get public url
      const publicRes = supabase.storage.from(bucket).getPublicUrl(first)
      if (publicRes && publicRes.data && publicRes.data.publicUrl) urls.push(publicRes.data.publicUrl)
      else urls.push(first)
    } catch (e) {
      console.error('Error resolving product image row to URL', row, e)
    }
  }

  return urls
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


