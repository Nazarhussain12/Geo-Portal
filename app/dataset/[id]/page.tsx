"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { ArrowLeft, Heart, Share2, Star, Calendar, Database, FileText, MapPin } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InteractiveMap } from "@/components/map/interactive-map"
import { LayerControl } from "@/components/map/layer-control"
import { useAppStore } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import type { Dataset } from "@/types"

export default function DatasetDetailPage() {
  const params = useParams()
  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { addToCart, toggleFavorite, favoriteDatasets } = useAppStore()
  const { addToast } = useToast()

  const isFavorite = dataset ? favoriteDatasets.includes(dataset.id) : false

  useEffect(() => {
    // Simulate API call to fetch dataset details
    setTimeout(() => {
      const mockDataset: Dataset = {
        id: params.id as string,
        name: "NYC Traffic Patterns 2024",
        description:
          "Comprehensive real-time traffic flow data across New York City with hourly updates, historical trends, and predictive analytics. This dataset includes traffic volume, speed measurements, congestion patterns, and incident reports across all five boroughs.",
        category: "Transportation",
        price: 299,
        format: "GeoJSON",
        size: "2.3 GB",
        lastUpdated: "2024-01-15",
        preview: "/api/preview/1",
        coordinates: [-74.006, 40.7128],
        bounds: [
          [-74.2591, 40.4774],
          [-73.7004, 40.9176],
        ],
        tags: ["traffic", "transportation", "real-time", "NYC", "analytics", "congestion"],
        rating: 4.8,
        downloads: 1247,
        featured: true,
      }
      setDataset(mockDataset)
      setIsLoading(false)
    }, 1000)
  }, [params.id])

  const handleAddToCart = () => {
    if (dataset) {
      addToCart(dataset)
      addToast({
        type: "success",
        title: "Added to cart",
        description: `${dataset.name} has been added to your cart`,
      })
    }
  }

  const handleToggleFavorite = () => {
    if (dataset) {
      toggleFavorite(dataset.id)
      addToast({
        type: "info",
        title: isFavorite ? "Removed from favorites" : "Added to favorites",
        description: `${dataset.name} ${isFavorite ? "removed from" : "added to"} your favorites`,
      })
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
          <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-6"></div>
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="space-y-4">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!dataset) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Dataset not found</h1>
        <Link href="/catalog">
          <Button>Back to Catalog</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400 mb-6">
        <Link href="/catalog" className="hover:text-blue-600 flex items-center">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Catalog
        </Link>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{dataset.category}</Badge>
              {dataset.featured && <Badge className="bg-yellow-500 text-white">Featured</Badge>}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{dataset.name}</h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-4">{dataset.description}</p>

            {/* Metadata */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="flex items-center space-x-2">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span className="font-medium">{dataset.rating}</span>
                <span className="text-slate-500">({dataset.downloads} downloads)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-sm">Updated {dataset.lastUpdated}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4 text-slate-400" />
                <span className="text-sm">{dataset.size}</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-slate-400" />
                <span className="text-sm">{dataset.format}</span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {dataset.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Purchase Card */}
          <div className="lg:w-80">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-6 sticky top-24">
              <div className="text-3xl font-bold text-blue-600 mb-4">${dataset.price}</div>

              <div className="space-y-3 mb-6">
                <Button onClick={handleAddToCart} className="w-full" size="lg">
                  Add to Cart
                </Button>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={handleToggleFavorite} className="flex-1 bg-transparent">
                    <Heart className={`h-4 w-4 mr-2 ${isFavorite ? "fill-current text-red-500" : ""}`} />
                    {isFavorite ? "Favorited" : "Favorite"}
                  </Button>
                  <Button variant="outline" size="sm" className="px-3 bg-transparent">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <div className="flex justify-between">
                  <span>License:</span>
                  <span>Commercial Use</span>
                </div>
                <div className="flex justify-between">
                  <span>Updates:</span>
                  <span>Monthly</span>
                </div>
                <div className="flex justify-between">
                  <span>Support:</span>
                  <span>Email & Chat</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="preview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="documentation">Documentation</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="preview" className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="relative">
                <InteractiveMap height="h-96" initialCenter={dataset.coordinates} initialZoom={11} />
                <LayerControl />
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Dataset Coverage</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>New York City, NY</span>
                </div>
                <div>
                  <span className="font-medium">Bounds:</span>
                  <div className="text-slate-600 dark:text-slate-400 mt-1">
                    SW: {dataset.bounds[0][1]}, {dataset.bounds[0][0]}
                    <br />
                    NE: {dataset.bounds[1][1]}, {dataset.bounds[1][0]}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Sample Data</h4>
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded text-xs font-mono">
                  {`{
  "type": "Feature",
  "properties": {
    "street_name": "Broadway",
    "traffic_volume": 1250,
    "avg_speed": 25.3,
    "congestion_level": "moderate"
  },
  "geometry": {
    "type": "LineString",
    "coordinates": [...]
  }
}`}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Dataset Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Format:</span>
                  <span>{dataset.format}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">File Size:</span>
                  <span>{dataset.size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Coordinate System:</span>
                  <span>WGS84 (EPSG:4326)</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Update Frequency:</span>
                  <span>Hourly</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Data Source:</span>
                  <span>NYC DOT</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Usage Rights</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">License Type:</span>
                  <span>Commercial</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Attribution:</span>
                  <span>Required</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Redistribution:</span>
                  <span>Allowed</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Modification:</span>
                  <span>Allowed</span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="documentation" className="space-y-6">
          <div className="prose dark:prose-invert max-w-none">
            <h3>Dataset Documentation</h3>
            <p>
              This dataset provides comprehensive traffic flow information for New York City, collected from various
              sensors and monitoring systems throughout the five boroughs.
            </p>

            <h4>Data Fields</h4>
            <ul>
              <li>
                <strong>street_name</strong>: Name of the street or avenue
              </li>
              <li>
                <strong>traffic_volume</strong>: Number of vehicles per hour
              </li>
              <li>
                <strong>avg_speed</strong>: Average speed in mph
              </li>
              <li>
                <strong>congestion_level</strong>: Categorical congestion rating
              </li>
              <li>
                <strong>timestamp</strong>: Data collection timestamp
              </li>
            </ul>

            <h4>Data Collection Methods</h4>
            <p>Data is collected using a combination of:</p>
            <ul>
              <li>Inductive loop detectors embedded in roadways</li>
              <li>Video analytics from traffic cameras</li>
              <li>GPS data from fleet vehicles</li>
              <li>Mobile phone location data (anonymized)</li>
            </ul>
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Customer Reviews</h3>
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                <span className="font-medium">{dataset.rating}</span>
                <span className="text-slate-500">({dataset.downloads} reviews)</span>
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  name: "Sarah Chen",
                  rating: 5,
                  date: "2024-01-10",
                  comment:
                    "Excellent dataset with very accurate traffic data. The real-time updates are incredibly useful for our transportation planning projects.",
                },
                {
                  name: "Mike Rodriguez",
                  rating: 4,
                  date: "2024-01-08",
                  comment:
                    "Good quality data, though I wish it included more historical data. The format is easy to work with and well documented.",
                },
                {
                  name: "Dr. Emily Watson",
                  rating: 5,
                  date: "2024-01-05",
                  comment:
                    "Perfect for academic research. The data quality is outstanding and the support team was very helpful with our questions.",
                },
              ].map((review, index) => (
                <div key={index} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{review.name}</span>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating ? "text-yellow-400 fill-current" : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-slate-500">{review.date}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
