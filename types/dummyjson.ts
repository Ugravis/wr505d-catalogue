export interface DummyJsonProductDimensions {
  width: number
  height: number
  depth: number
}

/** Review as returned by DummyJSON: server-side only, `reviewerEmail` is personal data. */
export interface DummyJsonProductReview {
  rating: number
  comment: string
  date: string
  reviewerName: string
  reviewerEmail: string
}

/** Review exposed by the BFF, without the author's e-mail. */
export type Review = Omit<DummyJsonProductReview, 'reviewerEmail'>

export interface DummyJsonProductMeta {
  createdAt: string
  updatedAt: string
  barcode: string
  qrCode: string
}

export interface DummyJsonProduct {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  tags: string[]
  brand?: string
  sku: string
  weight: number
  dimensions: DummyJsonProductDimensions
  warrantyInformation: string
  shippingInformation: string
  availabilityStatus: string
  reviews: Review[]
  returnPolicy: string
  minimumOrderQuantity: number
  meta: DummyJsonProductMeta
  images: string[]
  thumbnail: string
}

/** Product as returned by DummyJSON, before the BFF strips the reviewers' e-mails. */
export type DummyJsonRawProduct = Omit<DummyJsonProduct, 'reviews'> & { reviews?: DummyJsonProductReview[] }

/** Light projection of a product, enough for a thumbnail link (BFF `/api/products/summaries`). */
export type DummyJsonProductSummary = Pick<DummyJsonProduct, 'id' | 'title' | 'price' | 'thumbnail' | 'category'>

export interface DummyJsonProductListResponse {
  products: DummyJsonRawProduct[]
  total: number
  skip: number
  limit: number
}

export interface DummyJsonCategory {
  slug: string
  name: string
  url: string
}

export interface DummyJsonUser {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  gender: string
  image: string
}

/** Contact fields of the full `/auth/me` record: server-side only, exposed through `/api/checkout/contact`. */
export interface DummyJsonUserProfile extends DummyJsonUser {
  phone: string
  address: {
    address: string
    city: string
    state: string
    stateCode: string
    postalCode: string
    country: string
  }
}

export interface DummyJsonLoginRequest {
  username: string
  password: string
  expiresInMins?: number
}

export interface DummyJsonLoginResponse extends DummyJsonUser {
  accessToken: string
  refreshToken: string
}

export interface DummyJsonRefreshResponse {
  accessToken: string
  refreshToken: string
}

/** Cart product as returned by DummyJSON: neither category nor stock. */
export interface DummyJsonCartProduct {
  id: number
  title: string
  price: number
  quantity: number
  total: number
  discountPercentage: number
  discountedTotal: number
  thumbnail: string
}

export interface DummyJsonCart {
  id: number
  products: DummyJsonCartProduct[]
  total: number
  discountedTotal: number
  userId: number
  totalProducts: number
  totalQuantity: number
}

/** `GET /carts/user/{id}` */
export interface DummyJsonCartListResponse {
  carts: DummyJsonCart[]
  total: number
  skip: number
  limit: number
}

/** `POST /carts/add` */
export interface DummyJsonAddCartRequest {
  userId: number
  products: Pick<DummyJsonCartProduct, 'id' | 'quantity'>[]
}

/** `POST /carts/add` names the discounted line total `discountedPrice`, unlike `GET /carts`. */
export type DummyJsonAddCartResponse = Omit<DummyJsonCart, 'products'> & {
  products: (Omit<DummyJsonCartProduct, 'discountedTotal'> & { discountedPrice: number })[]
}
