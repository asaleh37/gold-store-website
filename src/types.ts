export interface KaratPrice {
  karat: number
  pricePerGram: number
}

export interface Product {
  id: string
  nameAr: string
  nameEn: string
  category: string
  karat: number | null
  weightG: number | null
  karatPricePerGram: number | null
  extrasPerGram: number
  pricePerGram: number | null
  price: number | null
  currency: string
  descriptionAr: string
  descriptionEn: string
  imageUrl: string | null
  available: boolean
  featured: boolean
}
