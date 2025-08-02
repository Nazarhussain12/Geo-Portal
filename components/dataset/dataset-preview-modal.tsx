"use client";

import { useState } from "react"
import { X, Download, Star, MapPin, Calendar, FileText, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/lib/store"
import { useToast } from "@/components/ui/use-toast"
import type { Dataset } from "@/types"
import { MapPreview } from '@/components/map/map-preview'
import Papa from 'papaparse'

interface DatasetPreviewModalProps {
  dataset: Dataset | null
  isOpen: boolean
  onClose: () => void
}

export function DatasetPreviewModal({ dataset, isOpen, onClose }: DatasetPreviewModalProps) {
  const { addToCart, toggleFavorite, favoriteDatasets } = useAppStore()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  if (!isOpen || !dataset) return null

  const isFavorite = favoriteDatasets.includes(dataset.id)

  const handleAddToCart = () => {
    addToCart(dataset)
    toast({ title: "Added to cart", description: `${dataset.name} has been added to your cart` })
  }

  const handleToggleFavorite = () => {
    toggleFavorite(dataset.id)
    toast({ 
      title: isFavorite ? "Removed from favorites" : "Added to favorites",
      description: `${dataset.name} ${isFavorite ? "removed from" : "added to"} your favorites`
    })
  }

  const handleDownload = async () => {
    setIsLoading(true)
    // Simulate download
    setTimeout(() => {
      setIsLoading(false)
      toast({ title: "Download started", description: "Your dataset download has begun" })
    }, 2000)
  }

  let mapPreviewProps: any = {}
  if (dataset.preview) {
    if (dataset.format === 'GeoJSON' || dataset.format === 'Shapefile') {
      mapPreviewProps.geojson = dataset.preview
    } else if (dataset.format === 'CSV' && typeof dataset.preview === 'string') {
      // Parse CSV for points
      const csv = Papa.parse(dataset.preview, { header: true })
      const points = (csv.data as any[]).map(row => {
        const lat = parseFloat(row.lat || row.latitude || row.Latitude || row.LAT || row.LATITUDE)
        const lon = parseFloat(row.lon || row.lng || row.lon || row.longitude || row.Longitude || row.LON || row.LONGITUDE)
        if (!isNaN(lat) && !isNaN(lon)) return { lat, lon }
        return null
      }).filter(Boolean)
      mapPreviewProps.points = points
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">{dataset.name}</h2>
            <p className="text-slate-600 dark:text-slate-300">{dataset.description}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column - Preview */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Map Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 rounded-lg overflow-hidden">
                    {dataset.preview ? (
                      <MapPreview {...mapPreviewProps} height="h-64" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-slate-500">No preview available for this dataset.</div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Details */}
            <div className="space-y-4">
              {/* Price and Actions */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="text-3xl font-bold text-blue-600">${dataset.price}</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleToggleFavorite}
                      className={isFavorite ? "text-red-500" : "text-slate-400"}
                    >
                      <Star className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
                    </Button>
                  </div>
                  <div className="flex space-x-2">
                    <Button onClick={handleAddToCart} className="flex-1">
                      Add to Cart
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleDownload}
                      disabled={isLoading}
                      className="flex-1"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      {isLoading ? "Downloading..." : "Download"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Dataset Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Dataset Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Format:</span>
                    <span className="font-medium">{dataset.format}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Size:</span>
                    <span className="font-medium">{dataset.size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Category:</span>
                    <span className="font-medium">{dataset.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Last Updated:</span>
                    <span className="font-medium">{dataset.lastUpdated}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Rating:</span>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 fill-current text-yellow-400 mr-1" />
                      <span className="font-medium">{dataset.rating}</span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Downloads:</span>
                    <span className="font-medium">{dataset.downloads}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Tags */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Tag className="h-5 w-5 mr-2" />
                    Tags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {dataset.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 