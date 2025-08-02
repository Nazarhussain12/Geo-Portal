"use client"

import { useState, useEffect } from "react"
import { Search, Grid, List, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DatasetCard } from "@/components/dataset/dataset-card"
import { DatasetPreviewModal } from "@/components/dataset/dataset-preview-modal"
import { DatasetCardSkeleton } from "@/components/ui/loading-skeleton"
import { useAppStore } from "@/lib/store"
import type { Dataset } from "@/types"

export default function CatalogPage() {
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [filteredDatasets, setFilteredDatasets] = useState<Dataset[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("featured")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showFilters, setShowFilters] = useState(false)
  const [previewDataset, setPreviewDataset] = useState<Dataset | null>(null)

  const { setDatasets: setStoreDatasets } = useAppStore()

  useEffect(() => {
    setIsLoading(true)
    fetch("/api/datasets")
      .then((res) => res.json())
      .then((data) => {
        setDatasets(data.datasets || [])
        setStoreDatasets(data.datasets || [])
        setIsLoading(false)
      })
      .catch(() => setIsLoading(false))
  }, [setStoreDatasets])

  useEffect(() => {
    let filtered = datasets
    if (searchQuery) {
      filtered = filtered.filter(
        (dataset) =>
          dataset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dataset.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dataset.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    }
    if (selectedCategory !== "all") {
      filtered = filtered.filter((dataset) => dataset.category === selectedCategory)
    }
    switch (sortBy) {
      case "featured":
        filtered = filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
        break
      case "price-low":
        filtered = filtered.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        filtered = filtered.sort((a, b) => b.price - a.price)
        break
      case "rating":
        filtered = filtered.sort((a, b) => b.rating - a.rating)
        break
      case "downloads":
        filtered = filtered.sort((a, b) => b.downloads - a.downloads)
        break
      case "newest":
        filtered = filtered.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
        break
    }
    setFilteredDatasets(filtered)
  }, [datasets, searchQuery, selectedCategory, sortBy])

  const categories = ["all", ...Array.from(new Set(datasets.map((d) => d.category)))]

  const handlePreview = (dataset: Dataset) => {
    setPreviewDataset(dataset)
  }

  const closePreview = () => {
    setPreviewDataset(null)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Dataset Catalog</h1>
        <p className="text-slate-600 dark:text-slate-300 text-lg">
          Discover and purchase high-quality geospatial datasets from around the world
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search datasets, tags, or descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full lg:w-48">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category === "all" ? "All Categories" : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full lg:w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="downloads">Most Downloaded</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode Toggle */}
          <div className="flex border rounded-lg">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="rounded-r-none"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          {/* Advanced Filters Toggle */}
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <div className="flex space-x-2">
                  <Input placeholder="Min" type="number" />
                  <Input placeholder="Max" type="number" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">File Format</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Any format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Format</SelectItem>
                    <SelectItem value="geojson">GeoJSON</SelectItem>
                    <SelectItem value="shapefile">Shapefile</SelectItem>
                    <SelectItem value="raster">Raster</SelectItem>
                    <SelectItem value="netcdf">NetCDF</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">File Size</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Any size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Size</SelectItem>
                    <SelectItem value="small">Under 1 GB</SelectItem>
                    <SelectItem value="medium">1-5 GB</SelectItem>
                    <SelectItem value="large">Over 5 GB</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mb-6">
        <p className="text-slate-600 dark:text-slate-300">
          {isLoading ? "Loading..." : `${filteredDatasets.length} datasets found`}
        </p>
      </div>

      {/* Dataset Grid/List */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <DatasetCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
          {filteredDatasets.map((dataset) => (
            <DatasetCard key={dataset.id} dataset={{...dataset, price: `PKR ${dataset.price}`}} onPreview={handlePreview} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredDatasets.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold mb-2">No datasets found</h3>
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            Try adjusting your search criteria or browse all categories
          </p>
          <Button
            onClick={() => {
              setSearchQuery("")
              setSelectedCategory("all")
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Dataset Preview Modal */}
      <DatasetPreviewModal
        dataset={previewDataset}
        isOpen={!!previewDataset}
        onClose={closePreview}
      />
    </div>
  )
}
