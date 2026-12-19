/**
 * Google reviews for the SanaBalance business profile, read on the server
 * through the Places API (New). Needs GOOGLE_PLACES_API_KEY; without it, or on
 * any error, returns null and the homepage simply hides the section.
 * Google returns at most 5 reviews ("most relevant") plus the average rating.
 */

export const GOOGLE_PLACE_ID = 'ChIJpaDiGmUvm0cRXrrm1qMBtxQ'

export type GoogleReview = {
  author: string
  authorUrl?: string
  authorPhoto?: string
  rating: number
  text: string
  relativeTime: string
  publishTime?: string
}

export type GoogleReviews = {
  rating: number
  total: number
  mapsUrl: string
  writeReviewUrl: string
  reviews: GoogleReview[]
}

type PlacesResponse = {
  rating?: number
  userRatingCount?: number
  googleMapsUri?: string
  reviews?: {
    rating?: number
    relativePublishTimeDescription?: string
    publishTime?: string
    text?: { text?: string }
    originalText?: { text?: string }
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string }
  }[]
}

export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY
  if (!key) return null

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${GOOGLE_PLACE_ID}?languageCode=de&regionCode=CH`,
      {
        headers: {
          'X-Goog-Api-Key': key,
          'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews',
        },
        // Refresh once a day: new reviews show up within 24 hours, ~30 API calls a month.
        next: { revalidate: 86400 },
      },
    )
    if (!res.ok) return null
    const data = (await res.json()) as PlacesResponse
    if (!data.rating || !data.userRatingCount) return null

    const reviews: GoogleReview[] = (data.reviews ?? [])
      .map((r) => ({
        author: r.authorAttribution?.displayName ?? 'Google-Nutzer',
        authorUrl: r.authorAttribution?.uri,
        authorPhoto: r.authorAttribution?.photoUri,
        rating: r.rating ?? 0,
        text: (r.originalText?.text ?? r.text?.text ?? '').trim(),
        relativeTime: r.relativePublishTimeDescription ?? '',
        publishTime: r.publishTime,
      }))
      .filter((r) => r.text.length > 0)

    return {
      rating: data.rating,
      total: data.userRatingCount,
      mapsUrl: data.googleMapsUri ?? `https://www.google.com/maps/place/?q=place_id:${GOOGLE_PLACE_ID}`,
      writeReviewUrl: `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`,
      reviews,
    }
  } catch {
    return null
  }
}
