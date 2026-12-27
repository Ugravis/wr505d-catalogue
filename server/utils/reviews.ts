import type { DummyJsonProduct, DummyJsonRawProduct, DummyJsonProductReview, Review } from '#types/dummyjson'

/** GDPR: picks the public fields, so the author's e-mail never leaves the server (API, SSR payload, HTML). */
export function toPublicReview({ rating, comment, date, reviewerName }: DummyJsonProductReview): Review {
  return { rating, comment, date, reviewerName }
}

export function toPublicProduct(product: DummyJsonRawProduct): DummyJsonProduct {
  return { ...product, reviews: (product.reviews ?? []).map(toPublicReview) }
}

/** Demo data set (see `demoReviews` in nuxt.config): DummyJSON only returns a few reviews per product. */
export async function getDemoReviews(): Promise<Review[]> {
  const { default: reviews } = await import('../../tests/fixtures/reviews.json')
  return reviews.map(toPublicReview)
}
