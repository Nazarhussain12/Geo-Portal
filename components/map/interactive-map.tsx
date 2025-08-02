"use client"

import { useEffect, useRef, useState } from "react"
import { MapSkeleton } from "@/components/ui/loading-skeleton"
import { DataLayers } from "./data-layers"
import { useAppStore } from "@/lib/store"

interface InteractiveMapProps {
  height?: string
  showControls?: boolean
  onMapLoad?: (map: any) => void
  initialCenter?: [number, number]
  initialZoom?: number
  dataLayer?: string
}

export function InteractiveMap({
  height = "h-96",
  showControls = true,
  onMapLoad,
  initialCenter = [40.7128, -74.006], // Note: Leaflet uses [lat, lng]
  initialZoom = 10,
  dataLayer,
}: InteractiveMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { activeMapStyle, theme } = useAppStore()

  useEffect(() => {
    let isMounted = true

    const initMap = async () => {
      if (!mapContainer.current || mapRef.current) return

      try {
        // Load Leaflet from CDN
        const L = await loadLeaflet()

        if (!isMounted) return

        // Create map
        mapRef.current = L.map(mapContainer.current, {
          center: initialCenter,
          zoom: initialZoom,
          zoomControl: showControls,
        })

        // Add tile layer based on style
        const tileLayer = getTileLayer(L, activeMapStyle, theme)
        tileLayer.addTo(mapRef.current)

        // Map is ready
        setIsLoading(false)
        if (onMapLoad) {
          onMapLoad(mapRef.current)
        }
      } catch (error) {
        console.error('Error initializing map:', error)
        setIsLoading(false)
      }
    }

    initMap()

    return () => {
      isMounted = false
      if (mapRef.current && typeof mapRef.current.remove === 'function') {
        try {
          mapRef.current.remove()
        } catch (error) {
          console.warn('Error removing map:', error)
        }
        mapRef.current = null
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Update tile layer when style/theme changes
  useEffect(() => {
    if (mapRef.current && typeof mapRef.current.eachLayer === 'function') {
      const L = (window as any).L
      if (L) {
        try {
          // Remove existing layers
          mapRef.current.eachLayer((layer: any) => {
            if (layer instanceof L.TileLayer) {
              try {
                mapRef.current.removeLayer(layer)
              } catch (error) {
                console.warn('Error removing tile layer:', error)
              }
            }
          })

          // Add new tile layer
          const tileLayer = getTileLayer(L, activeMapStyle, theme)
          tileLayer.addTo(mapRef.current)
        } catch (error) {
          console.warn('Error updating tile layer:', error)
        }
      }
    }
  }, [activeMapStyle, theme])

  return (
    <div className={`relative w-full ${height} rounded-lg overflow-hidden`}>
      {isLoading && (
        <div className="absolute inset-0 z-10">
          <MapSkeleton />
        </div>
      )}
      <div ref={mapContainer} className="w-full h-full" style={{ opacity: isLoading ? 0 : 1 }} />

      {/* Add data layers if specified */}
      {!isLoading && mapRef.current && dataLayer && <DataLayers map={mapRef.current} layerType={dataLayer} />}
    </div>
  )
}

// Load Leaflet from CDN
async function loadLeaflet() {
  if ((window as any).L) {
    return (window as any).L
  }

  // Load CSS
  const link = document.createElement("link")
  link.rel = "stylesheet"
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  document.head.appendChild(link)

  // Load JS
  return new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    script.onload = () => {
      if ((window as any).L) {
        resolve((window as any).L)
      } else {
        reject(new Error('Leaflet failed to load'))
      }
    }
    script.onerror = () => reject(new Error('Failed to load Leaflet script'))
    document.head.appendChild(script)
  })
}

// Get appropriate tile layer based on style and theme
function getTileLayer(L: any, style: string, theme: string) {
  const attribution = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

  switch (style) {
    case "satellite":
      return L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles © Esri",
          maxZoom: 18,
        },
      )

    case "terrain":
      return L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
        attribution: "Map data: © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap",
        maxZoom: 17,
      })

    case "dark":
    case "streets":
    default:
      if (theme === "dark") {
        return L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
          attribution: attribution + " | © CARTO",
          maxZoom: 19,
        })
      } else {
        return L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: attribution,
          maxZoom: 19,
        })
      }
  }
}
