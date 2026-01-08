'use client'

import { createClient } from '@/utils/supabase/client'

const FALLBACK_IMAGE = "/images/noimage.png"

async function hydrateProductImages(items: any[]) {
  await Promise.all(items.map(async (it: any) => {
    if (it?.imgs?.previews?.length) return

    try {
      const supabaseImages = await getProductImages(it.id)
      if (supabaseImages.length > 0) {
        const base = it.imgs ?? { thumbnails: [], previews: [] }
        it.imgs = {
          ...base,
          previews: supabaseImages,
          thumbnails: base.thumbnails?.length ? base.thumbnails : supabaseImages.slice(0, 2),
        }
      }
    } catch (e) {
      console.error('Error hydrating product images', it?.id, e)
    }
  }))

  items.forEach((it: any) => {
    if (!it?.imgs?.previews?.length) {
      it.imgs = { thumbnails: [FALLBACK_IMAGE], previews: [FALLBACK_IMAGE] }
    }
  })
}

/* ---------- AUTH ---------- */
export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  window.location.href = '/signin'
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }
  
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
    created_at: user.created_at
  }
}

/* ---------- CATEGORY ---------- */
export async function getCategories() {
  const supabase = await createClient()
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
  const supabase = await createClient()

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

  await hydrateProductImages(items)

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
  searchTerm?: string;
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
  if (params?.searchTerm) {
    const term = params.searchTerm.trim()
    if (term.length > 0) {
      // search across common textual fields
      const like = `%${term}%`
      // Product table has "name" as primary text column
      query = query.ilike('name', like)
    }
  }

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

  await hydrateProductImages(items)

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

// quick search helper for autosuggest
export async function searchProducts(term: string, limit: number = 5) {
  const supabase = createClient()
  const cleaned = term.trim()
  if (!cleaned) return []

  const like = `%${cleaned}%`
  const { data, error } = await supabase
    .from('Product')
    .select('*')
    .ilike('name', like)
    .limit(limit)

  if (error) {
    console.error('Error searching products:', error?.message ?? error)
    return []
  }

  const items = (data || []).map((p: any) => ({
    id: p.id,
    title: p.title ?? p.name ?? '',
    price: p.price ?? 0,
    imgs: p.imgs ?? p.images ?? undefined,
  }))

  await hydrateProductImages(items)

  return items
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
  if (!productId) return []

  try {
    const supabase = await createClient();

    // try possible column names for product id
    let { data, error } = await supabase.from('ProductImage').select('*').eq('productid', productId).order('id', { ascending: true })

    if ((data == null || data.length === 0)) {
      const res = await supabase.from('ProductImage').select('*').eq('product_id', productId).order('id', { ascending: true })
      data = res.data
      error = error ?? res.error
    }

    if (error) {
      console.warn('Product images not available; falling back', { productId, error: error?.message ?? error })
      return []
    }

    const bucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET ?? 'products'

    const urls: string[] = []
    for (const row of (data || [])) {
      try {
        // common column names
        const candidates = [row.image_url, row.imageurl, row.url, row.path, row.filename, row.filepath, row.key]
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
  } catch (e) {
    console.warn('Unexpected error fetching product images; using fallback', { productId, error: (e as any)?.message ?? e })
    return []
  }
}

/* ---------- CART ---------- */
export async function addToCart(productId: number, qty: number = 1) {
  const supabase = await createClient()

  // get logged-in user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated')
  }

  // check if product already in cart
  const { data: existing, error: fetchError } = await supabase
    .from('Cart')
    .select('id, quantity')
    .eq('userid', user.id)
    .eq('productid', productId)
    .single()

  if (fetchError && fetchError.code !== 'PGRST116') {
    // PGRST116 = no rows found (safe to ignore)
    throw fetchError
  }

  // if exists → update quantity
  if (existing) {
    const { error } = await supabase
      .from('Cart')
      .update({ quantity: existing.quantity + qty })
      .eq('id', existing.id)

    if (error) throw error
    return
  }

  // else → insert new row
  const { error } = await supabase.from('Cart').insert({
    userid: user.id,
    productid: productId,
    quantity: qty,
  })

  if (error) throw error
}
export async function getCartItems() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('Cart')
    .select(`
      id,
      quantity,
      Product (
        id,
        name,
        price,
        ProductImage (
          imageurl
        )
      )
    `)
    .eq('userid', user.id)

  if (error) {
    console.error('Error fetching cart items:', error)
    return []
  }

  // normalize for frontend
  return (data || []).map((row: any) => ({
    cartId: row.id,
    quantity: row.quantity,
    productId: row.Product.id,
    title: row.Product.name,
    price: row.Product.price,
    image:
      row.Product.ProductImage?.[0]?.imageurl ??
      '/images/noimage.png',
  }))
}
export async function removeFromCart(productId: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from('Cart')
    .delete()
    .eq('userid', user.id)
    .eq('productid', productId)
}

export async function removeFromCartById(cartId: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from('Cart')
    .delete()
    .eq('id', cartId)
}
export async function updateCartQuantity(productId: number, quantity: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from('Cart')
    .update({ quantity })
    .eq('userid', user.id)
    .eq('productid', productId)
}

export async function updateCartQuantityById(cartId: number, quantity: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from('Cart')
    .update({ quantity })
    .eq('id', cartId)
}

export async function checkoutCart(totalAmount: number, paymentMethod: string = 'card') {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (!user || userError) {
    throw new Error('User not authenticated')
  }

  try {
    // Get all cart items for this user
    const { data: cartItems, error: cartError } = await supabase
      .from('Cart')
      .select('id, productid, quantity')
      .eq('userid', user.id)

    if (cartError) throw new Error(`Failed to fetch cart items: ${cartError.message}`)
    if (!cartItems || cartItems.length === 0) throw new Error('Cart is empty')

    // Get product details for price at purchase
    const productIds = cartItems.map(item => item.productid)
    const { data: products, error: productsError } = await supabase
      .from('Product')
      .select('id, price')
      .in('id', productIds)

    if (productsError) throw new Error(`Failed to fetch products: ${productsError.message}`)

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('Order')
      .insert({
        userid: user.id,
        totalamount: totalAmount,
        paymentmethod: paymentMethod,
        status: 'completed',
        createdat: new Date().toISOString()
      })
      .select()
      .single()

    if (orderError) throw new Error(`Failed to create order: ${orderError.message}`)

    // Create order items
    const orderItems = cartItems.map(cartItem => {
      const product = products.find(p => p.id === cartItem.productid)
      return {
        orderid: order.id,
        productid: cartItem.productid,
        priceatpurchase: product?.price || 0,
        quantity: cartItem.quantity
      }
    })

    const { error: orderItemsError } = await supabase
      .from('OrderItem')
      .insert(orderItems)

    if (orderItemsError) throw new Error(`Failed to create order items: ${orderItemsError.message}`)

    // Clear cart after successful order
    const { error: deleteError } = await supabase
      .from('Cart')
      .delete()
      .eq('userid', user.id)

    if (deleteError) throw new Error(`Failed to clear cart: ${deleteError.message}`)

    return {
      success: true,
      orderId: order.id,
      message: 'Order created successfully'
    }
  } catch (error) {
    console.error('Checkout error:', error)
    throw error
  }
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


