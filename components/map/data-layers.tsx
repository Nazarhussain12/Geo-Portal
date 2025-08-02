"use client"

import { useEffect, useState } from "react"
import { DataAPIClient } from "@/lib/api-client"
import { useToast } from "@/components/ui/toast"

interface DataLayersProps {
  map: any // Leaflet map instance
  layerType: string
}

export function DataLayers({ map, layerType }: DataLayersProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [layerGroup, setLayerGroup] = useState<any>(null)
  const { addToast } = useToast()
  const apiClient = DataAPIClient.getInstance()

  useEffect(() => {
    if (!map || !layerType) return

    const loadDataLayer = async () => {
      setIsLoading(true)
      try {
        let data: any
        let layerOptions: any = {}

        // Load different data types
        switch (layerType) {
          case "earthquakes":
            data = await apiClient.fetchEarthquakeData()
            layerOptions = {
              pointToLayer: (feature: any, latlng: any) => {
                const magnitude = feature.properties.mag || 0
                return (window as any).L.circleMarker(latlng, {
                  radius: Math.max(magnitude * 2, 3),
                  fillColor: getMagnitudeColor(magnitude),
                  color: "#000",
                  weight: 1,
                  opacity: 1,
                  fillOpacity: 0.7,
                })
              },
              onEachFeature: (feature: any, layer: any) => {
                if (feature.properties) {
                  const props = feature.properties
                  layer.bindPopup(`
                    <div class="p-2">
                      <h3 class="font-bold">${props.title || "Earthquake"}</h3>
                      <p><strong>Magnitude:</strong> ${props.mag || "N/A"}</p>
                      <p><strong>Depth:</strong> ${props.depth || "N/A"} km</p>
                      <p><strong>Time:</strong> ${new Date(props.time).toLocaleString()}</p>
                      <p><strong>Location:</strong> ${props.place || "N/A"}</p>
                    </div>
                  `)
                }
              },
            }
            break

          case "countries":
            data = await apiClient.fetchCountriesGeoJSON()
            layerOptions = {
              style: {
                fillColor: "#3b82f6",
                weight: 2,
                opacity: 1,
                color: "#1e40af",
                fillOpacity: 0.3,
              },
              onEachFeature: (feature: any, layer: any) => {
                if (feature.properties) {
                  const props = feature.properties
                  layer.bindPopup(`
                    <div class="p-2">
                      <h3 class="font-bold">${props.NAME || props.name || "Country"}</h3>
                      <p><strong>Population:</strong> ${props.POP_EST?.toLocaleString() || "N/A"}</p>
                      <p><strong>GDP:</strong> ${props.GDP_MD_EST ? "$" + props.GDP_MD_EST.toLocaleString() + "M" : "N/A"}</p>
                    </div>
                  `)
                }
              },
            }
            break

          case "nyc-traffic":
            const trafficData = await apiClient.fetchNYCTrafficData(500)
            // Convert to GeoJSON format
            data = {
              type: "FeatureCollection",
              features: trafficData
                .map((item: any) => ({
                  type: "Feature",
                  properties: {
                    ...item,
                    title: item.street || "Traffic Point",
                  },
                  geometry: {
                    type: "Point",
                    coordinates: [Number.parseFloat(item.longitude), Number.parseFloat(item.latitude)],
                  },
                }))
                .filter((feature: any) => feature.geometry.coordinates[0] && feature.geometry.coordinates[1]),
            }
            layerOptions = {
              pointToLayer: (feature: any, latlng: any) => {
                return (window as any).L.circleMarker(latlng, {
                  radius: 5,
                  fillColor: "#ef4444",
                  color: "#dc2626",
                  weight: 1,
                  opacity: 1,
                  fillOpacity: 0.8,
                })
              },
              onEachFeature: (feature: any, layer: any) => {
                if (feature.properties) {
                  const props = feature.properties
                  layer.bindPopup(`
                    <div class="p-2">
                      <h3 class="font-bold">${props.title}</h3>
                      <p><strong>Street:</strong> ${props.street || "N/A"}</p>
                      <p><strong>Borough:</strong> ${props.borough || "N/A"}</p>
                      <p><strong>Status:</strong> ${props.status || "N/A"}</p>
                    </div>
                  `)
                }
              },
            }
            break

          default:
            return
        }

        if (data && (window as any).L) {
          // Remove existing layer
          if (layerGroup) {
            map.removeLayer(layerGroup)
          }

          // Add new layer
          const newLayerGroup = (window as any).L.geoJSON(data, layerOptions)
          newLayerGroup.addTo(map)
          setLayerGroup(newLayerGroup)

          // Fit map to data bounds if possible
          try {
            if (data.type === "FeatureCollection" && data.features && data.features.length > 0) {
              const bounds = newLayerGroup.getBounds()
              if (bounds.isValid()) {
                map.fitBounds(bounds, { padding: [20, 20] })
              }
            }
          } catch (e) {
            console.warn("Could not fit map to data bounds:", e)
          }

          addToast({
            type: "success",
            title: "Data loaded",
            description: `${layerType} data loaded successfully`,
          })
        }
      } catch (error) {
        console.error("Error loading data layer:", error)
        addToast({
          type: "error",
          title: "Failed to load data",
          description: `Could not load ${layerType} data`,
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadDataLayer()

    return () => {
      if (layerGroup && map && typeof map.removeLayer === 'function') {
        try {
          map.removeLayer(layerGroup)
        } catch (error) {
          console.warn('Error removing data layer:', error)
        }
      }
    }
  }, [map, layerType]) // eslint-disable-line react-hooks/exhaustive-deps

  return null // This component doesn't render anything
}

function getMagnitudeColor(magnitude: number): string {
  if (magnitude >= 7) return "#800026"
  if (magnitude >= 6) return "#BD0026"
  if (magnitude >= 5) return "#E31A1C"
  if (magnitude >= 4) return "#FC4E2A"
  if (magnitude >= 3) return "#FD8D3C"
  if (magnitude >= 2) return "#FEB24C"
  if (magnitude >= 1) return "#FED976"
  return "#FFEDA0"
}
