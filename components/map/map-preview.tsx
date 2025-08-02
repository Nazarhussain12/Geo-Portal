"use client";

import { useEffect, useRef } from "react"
import { InteractiveMap } from "./interactive-map"

interface MapPreviewProps {
  geojson?: any // GeoJSON object or URL
  points?: { lat: number; lon: number }[]
  height?: string
}

export function MapPreview({ geojson, points, height = "h-64" }: MapPreviewProps) {
  const mapRef = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current) return
    const L = (window as any).L
    if (!L) return

    // Remove existing layers
    mapRef.current.eachLayer((layer: any) => {
      if (!(layer instanceof L.TileLayer)) {
        mapRef.current.removeLayer(layer)
      }
    })

    // Add GeoJSON
    if (geojson) {
      if (typeof geojson === "string") {
        fetch(geojson)
          .then((res) => res.json())
          .then((data) => {
            const layer = L.geoJSON(data)
            layer.addTo(mapRef.current)
            mapRef.current.fitBounds(layer.getBounds(), { maxZoom: 12 })
          })
      } else {
        const layer = L.geoJSON(geojson)
        layer.addTo(mapRef.current)
        mapRef.current.fitBounds(layer.getBounds(), { maxZoom: 12 })
      }
    }

    // Add points
    if (points && points.length > 0) {
      const markers = points.map((pt) => L.marker([pt.lat, pt.lon]))
      const group = L.featureGroup(markers)
      group.addTo(mapRef.current)
      mapRef.current.fitBounds(group.getBounds(), { maxZoom: 12 })
    }
  }, [geojson, points])

  return (
    <InteractiveMap
      height={height}
      showControls={false}
      onMapLoad={(map) => {
        mapRef.current = map
      }}
    />
  )
} 