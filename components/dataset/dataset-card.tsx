"use client"

import { useState } from "react"
import { Heart, Download, Star, ShoppingCart, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import type { Dataset } from "@/types"

interface DatasetCardProps {
  dataset: Dataset
  onPreview?: (dataset: Dataset) => void
}

export function DatasetCard({ dataset, onPreview }: DatasetCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const { addToCart, toggleFavorite, favoriteDatasets } = useAppStore()
  const { addToast } = useToast()

  const isFavorite = favoriteDatasets.includes(dataset.id)

  const handleAddToCart = () => {
    addToCart(dataset)
    addToast({
      type: "success",
      title: "Added to cart",
      description: `${dataset.name} has been added to your cart`,
    })
  }

  const handleToggleFavorite = () => {
    toggleFavorite(dataset.id)
    addToast({
      type: "info",
      title: isFavorite ? "Removed from favorites" : "Added to favorites",
      description: `${dataset.name} ${isFavorite ? "removed from" : "added to"} your favorites`,
    })
  }

  return (
    <div
      className="group relative bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden transition-all duration-200 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-600"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Preview Image */}
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-blue-400 text-4xl">🗺️</div>
        </div>

        {/* Overlay Actions */}
        <div
          className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity duration-200 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onPreview?.(dataset)}
            className="bg-white/90 hover:bg-white"
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
        </div>

        {/* Featured Badge */}
        {dataset.featured && <Badge className="absolute top-2 left-2 bg-yellow-500 text-white">Featured</Badge>}

        {/* Favorite Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleToggleFavorite}
          className={`absolute top-2 right-2 p-2 ${isFavorite ? "text-red-500" : "text-slate-400 hover:text-red-500"}`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
        </Button>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg line-clamp-1">{dataset.name}</h3>
          <div className="text-lg font-bold text-blue-600">${dataset.price}</div>
        </div>

        <p className="text-slate-600 dark:text-slate-300 text-sm mb-3 line-clamp-2">{dataset.description}</p>

        {/* Metadata */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
          <div className="flex items-center space-x-3">
            <div className="flex items-center">
              <Star className="h-3 w-3 mr-1 fill-current text-yellow-400" />
              {dataset.rating}
            </div>
            <div className="flex items-center">
              <Download className="h-3 w-3 mr-1" />
              {dataset.downloads}
            </div>
          </div>
          <div>{dataset.format}</div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {dataset.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {dataset.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{dataset.tags.length - 3}
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="flex space-x-2">
          <Button onClick={handleAddToCart} className="flex-1" size="sm">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
