export interface Dataset {
  id: string
  name: string
  description: string
  category: string
  price: number
  format: string
  size: string
  lastUpdated: string
  preview: string
  coordinates: [number, number]
  bounds: [[number, number], [number, number]]
  tags: string[]
  rating: number
  downloads: number
  featured: boolean
}

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: "user" | "admin"
  preferences: {
    theme: "light" | "dark"
    defaultMapStyle: string
    favoriteDatasets: string[]
  }
  purchaseHistory: Purchase[]
}

export interface Purchase {
  id: string
  datasetId: string
  userId: string
  price: number
  purchaseDate: string
  downloadUrl: string
}

export interface CartItem {
  dataset: Dataset
  quantity: number
}

export interface MapLayer {
  id: string
  name: string
  type: "heatmap" | "choropleth" | "points" | "raster"
  visible: boolean
  opacity: number
  data?: any
}
