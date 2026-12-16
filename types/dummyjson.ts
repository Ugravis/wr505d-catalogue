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
export type DummyJsonProductSummary = Pick<DummyJsonProduct, 'id' | 'title' | 'price' | 'thumbnail'>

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
