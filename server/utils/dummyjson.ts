import type {
  DummyJsonAddCartRequest,
  DummyJsonAddCartResponse,
  DummyJsonCartListResponse,
  DummyJsonCategory,
  DummyJsonLoginRequest,
  DummyJsonLoginResponse,
  DummyJsonProduct,
  DummyJsonProductListResponse,
  DummyJsonRawProduct,
  DummyJsonRefreshResponse,
  DummyJsonUser,
  DummyJsonUserProfile
} from '#types/dummyjson'
import { ACCESS_TOKEN_MAX_AGE } from '#shared/auth'
import type { CartItem } from '#shared/cart'
import type { CheckoutContact } from '#shared/checkout'
import { hasStatusCode } from '#shared/errors'
import { SORT_OPTIONS, type SortOption } from '#shared/products'

const DUMMYJSON_BASE = 'https://dummyjson.com'

async function fetchUpstreamProducts(search: string, category: string, sort: SortOption): Promise<DummyJsonProduct[]> {
  const { sortBy, order } = SORT_OPTIONS.find(option => option.value === sort) ?? SORT_OPTIONS[0]
  const params: Record<string, string> = { limit: '0', sortBy, order }

  let endpoint = `${DUMMYJSON_BASE}/products`
  if (search) {
    endpoint = `${DUMMYJSON_BASE}/products/search`
    params.q = search
  } else if (category) {
    endpoint = `${DUMMYJSON_BASE}/products/category/${encodeURIComponent(category)}`
  }

  const response = await $fetch<DummyJsonProductListResponse>(endpoint, { query: params })

  const products = response.products.map(toPublicProduct)

  // DummyJSON can't combine full-text search with a category filter, so when both
  // are set we search upstream and narrow down to the category ourselves.
  return search && category
    ? products.filter(product => product.category === category)
    : products
}

/**
 * Upstream DummyJSON has no min/max price filter, so the BFF fetches the full
 * matching set (sorted, limit=0) once and caches it server-side: price
 * filtering and pagination are then recomputed locally per request without
 * re-hitting DummyJSON for every keystroke or page change.
 */
export const getUpstreamProducts = defineCachedFunction(fetchUpstreamProducts, {
  name: 'dummyjson-public-products',
  maxAge: 60,
  getKey: (search, category, sort) => `${search || '_'}:${category || '_'}:${sort}`
})

export const getUpstreamCategories = defineCachedFunction(
  () => $fetch<DummyJsonCategory[]>(`${DUMMYJSON_BASE}/products/categories`),
  {
    name: 'dummyjson-categories',
    maxAge: 60 * 60,
    getKey: () => 'all'
  }
)

async function fetchUpstreamProduct(id: number): Promise<DummyJsonProduct> {
  try {
    return toPublicProduct(await $fetch<DummyJsonRawProduct>(`${DUMMYJSON_BASE}/products/${id}`))
  } catch (error) {
    throw hasStatusCode(error, 404)
      ? createError({ statusCode: 404, statusMessage: 'Produit introuvable' })
      : createError({ statusCode: 502, statusMessage: 'Service produits indisponible' })
  }
}

// "public" in the cache names: entries cached before e-mails were stripped must never be served again.
export const getUpstreamProduct = defineCachedFunction(fetchUpstreamProduct, {
  name: 'dummyjson-public-product',
  maxAge: 60,
  getKey: (id: number) => String(id)
})

/**
 * DummyJSON's `/auth/me` returns the full user record (including the
 * plaintext `password` and other PII), not just the trimmed shape its own
 * `/auth/login` response uses. Pick only the known-safe fields so nothing
 * extra ever leaks through the BFF to the client.
 */
function pickUser(user: DummyJsonUser): DummyJsonUser {
  const { id, username, email, firstName, lastName, gender, image } = user
  return { id, username, email, firstName, lastName, gender, image }
}

export async function loginUpstream(body: DummyJsonLoginRequest): Promise<DummyJsonLoginResponse> {
  try {
    const response = await $fetch<DummyJsonLoginResponse>(`${DUMMYJSON_BASE}/auth/login`, { method: 'POST', body })
    return { ...pickUser(response), accessToken: response.accessToken, refreshToken: response.refreshToken }
  } catch (error) {
    throw hasStatusCode(error, 400)
      ? createError({ statusCode: 401, statusMessage: 'Identifiants invalides' })
      : createError({ statusCode: 502, statusMessage: 'Service d\'authentification indisponible' })
  }
}

async function fetchProfileUpstream(accessToken: string): Promise<DummyJsonUserProfile> {
  try {
    return await $fetch<DummyJsonUserProfile>(`${DUMMYJSON_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
  } catch (error) {
    throw hasStatusCode(error, 401)
      ? createError({ statusCode: 401, statusMessage: 'Session invalide' })
      : createError({ statusCode: 502, statusMessage: 'Service d\'authentification indisponible' })
  }
}

export async function fetchMeUpstream(accessToken: string): Promise<DummyJsonUser> {
  return pickUser(await fetchProfileUpstream(accessToken))
}

/** Contact details of the signed-in user, limited to what the checkout form needs. */
export async function fetchContactUpstream(accessToken: string): Promise<CheckoutContact> {
  const { firstName, lastName, phone, address } = await fetchProfileUpstream(accessToken)
  return {
    fullName: `${firstName} ${lastName}`,
    address: address.address,
    postalCode: address.postalCode,
    city: address.city,
    phone
  }
}

export async function fetchUserCartItemsUpstream(userId: number): Promise<CartItem[]> {
  try {
    const { carts } = await $fetch<DummyJsonCartListResponse>(`${DUMMYJSON_BASE}/carts/user/${userId}`)
    return carts.flatMap(cart => cart.products.map(({ id, quantity }) => ({ productId: id, quantity })))
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Service panier indisponible' })
  }
}

export async function addCartUpstream(userId: number, items: CartItem[]): Promise<DummyJsonAddCartResponse> {
  const body: DummyJsonAddCartRequest = {
    userId,
    products: items.map(({ productId, quantity }) => ({ id: productId, quantity }))
  }
  try {
    return await $fetch<DummyJsonAddCartResponse>(`${DUMMYJSON_BASE}/carts/add`, { method: 'POST', body })
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Service commande indisponible' })
  }
}

export async function refreshUpstream(refreshToken: string): Promise<DummyJsonRefreshResponse> {
  try {
    return await $fetch<DummyJsonRefreshResponse>(`${DUMMYJSON_BASE}/auth/refresh`, {
      method: 'POST',
      body: { refreshToken, expiresInMins: ACCESS_TOKEN_MAX_AGE / 60 }
    })
  } catch (error) {
    throw hasStatusCode(error, 401) || hasStatusCode(error, 403)
      ? createError({ statusCode: 401, statusMessage: 'Session expirée' })
      : createError({ statusCode: 502, statusMessage: 'Service d\'authentification indisponible' })
  }
}
