"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, TrendingUp, Users, Database, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InteractiveMap } from "@/components/map/interactive-map"
import { LayerControl } from "@/components/map/layer-control"
import { DatasetCard } from "@/components/dataset/dataset-card"
import { DatasetPreviewModal } from "@/components/dataset/dataset-preview-modal"
import { useAppStore } from "@/lib/store"
import type { Dataset } from "@/types"

export default function HomePage() {
  const [featuredDatasets, setFeaturedDatasets] = useState<Dataset[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [previewDataset, setPreviewDataset] = useState<Dataset | null>(null)
  const { setDatasets } = useAppStore()

  useEffect(() => {
    // Fetch real datasets from API
    const fetchDatasets = async () => {
      try {
        const response = await fetch("/api/datasets?featured=true&limit=6")
        const data = await response.json()
        setFeaturedDatasets(data.datasets || [])
        setDatasets(data.datasets || [])
      } catch (error) {
        console.error("Error fetching datasets:", error)
        // Fallback to mock data if API fails
        setFeaturedDatasets([])
      } finally {
        setIsLoaded(true)
      }
    }

    fetchDatasets()
  }, [setDatasets])

  const stats = [
    { icon: Database, label: "Datasets", value: "10,000+" },
    { icon: Users, label: "Active Users", value: "25,000+" },
    { icon: MapPin, label: "Countries", value: "195" },
    { icon: TrendingUp, label: "Data Points", value: "1B+" },
  ]

  const handlePreview = (dataset: Dataset) => {
    setPreviewDataset(dataset)
  }

  const closePreview = () => {
    setPreviewDataset(null)
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="container mx-auto px-4 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  Discover Premium Geospatial Data
                </h1>
                <p className="text-xl text-slate-600 dark:text-slate-300 leading-relaxed">
                  Access high-quality geospatial datasets with interactive visualization tools. Perfect for researchers,
                  analysts, and businesses worldwide.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/catalog">
                  <Button size="lg" className="w-full sm:w-auto">
                    Explore Catalog
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                    Learn More
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="flex justify-center mb-2">
                      <stat.icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Map Preview with Real Data */}
            <div className="relative">
              <div className="relative z-10">
                <InteractiveMap
                  height="h-96"
                  showControls={false}
                  initialCenter={[40.7128, -74.006]}
                  initialZoom={11}
                  dataLayer="earthquakes" // Show real earthquake data
                />
                <LayerControl />
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-blue-200 dark:bg-blue-800 rounded-full opacity-20 blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full opacity-20 blur-xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Datasets */}
      <section className="py-20 bg-white dark:bg-slate-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Datasets</h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Discover our most popular and recently updated geospatial datasets with real-time data
            </p>
          </div>

          {isLoaded ? (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {featuredDatasets.slice(0, 6).map((dataset) => (
                  <div key={dataset.id} className="animate-fade-in">
                    <DatasetCard dataset={dataset} onPreview={handlePreview} />
                  </div>
                ))}
              </div>

              <div className="text-center">
                <Link href="/catalog">
                  <Button size="lg" variant="outline">
                    View All Datasets
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-slate-200 dark:bg-slate-700 h-64 rounded-lg"></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose GeoData Marketplace?</h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Professional tools and premium data for your geospatial projects
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Real-time Data",
                description: "Access live data feeds from USGS, NYC Open Data, and other trusted sources.",
                icon: "⚡",
              },
              {
                title: "Interactive Visualization",
                description: "Explore datasets with powerful mapping tools and real-time visualization capabilities.",
                icon: "🗺️",
              },
              {
                title: "High-Quality Data",
                description: "Curated datasets from trusted sources with comprehensive metadata and documentation.",
                icon: "📊",
              },
              {
                title: "Multiple Formats",
                description: "Support for GeoJSON, Shapefile, KML, and other industry-standard formats.",
                icon: "📁",
              },
              {
                title: "Advanced Analytics",
                description: "Built-in tools for spatial analysis, filtering, and data transformation.",
                icon: "🔍",
              },
              {
                title: "Secure & Reliable",
                description: "Enterprise-grade security with 99.9% uptime and data backup guarantees.",
                icon: "🔒",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of professionals who trust GeoData Marketplace for their geospatial data needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-blue-600 bg-transparent"
              >
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {previewDataset && (
        <DatasetPreviewModal 
          dataset={previewDataset} 
          isOpen={!!previewDataset}
          onClose={closePreview} 
        />
      )}
    </div>
  )
}
