import type { Dataset } from "@/types"

// Real public APIs for geospatial data
export const DATA_APIS = {
  // NYC Open Data
  NYC_TRAFFIC: "https://data.cityofnewyork.us/resource/i4gi-tjb9.json",
  NYC_WIFI: "https://data.cityofnewyork.us/resource/yjub-udmw.json",
  NYC_TREES: "https://data.cityofnewyork.us/resource/nwxe-4ae8.json",

  // USGS Earthquake Data
  EARTHQUAKES: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",

  // OpenWeatherMap (requires API key)
  WEATHER_STATIONS: "https://api.openweathermap.org/data/2.5/find",

  // Natural Earth Data
  COUNTRIES: "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson",

  // US Census Data
  US_STATES: "https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json",

  // Global Air Quality
  AIR_QUALITY: "https://api.openaq.org/v2/locations",
}

export class DataAPIClient {
  private static instance: DataAPIClient
  private cache = new Map<string, any>()

  static getInstance(): DataAPIClient {
    if (!DataAPIClient.instance) {
      DataAPIClient.instance = new DataAPIClient()
    }
    return DataAPIClient.instance
  }

  async fetchGeoJSON(url: string, options?: RequestInit): Promise<any> {
    if (this.cache.has(url)) {
      return this.cache.get(url)
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...options?.headers,
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      this.cache.set(url, data)
      return data
    } catch (error) {
      console.error(`Failed to fetch data from ${url}:`, error)
      throw error
    }
  }

  async fetchNYCTrafficData(limit = 1000): Promise<any[]> {
    const url = `${DATA_APIS.NYC_TRAFFIC}?$limit=${limit}&$where=latitude IS NOT NULL AND longitude IS NOT NULL`
    return this.fetchGeoJSON(url)
  }

  async fetchEarthquakeData(): Promise<any> {
    return this.fetchGeoJSON(DATA_APIS.EARTHQUAKES)
  }

  async fetchCountriesGeoJSON(): Promise<any> {
    return this.fetchGeoJSON(DATA_APIS.COUNTRIES)
  }

  async fetchUSStatesGeoJSON(): Promise<any> {
    return this.fetchGeoJSON(DATA_APIS.US_STATES)
  }

  async fetchAirQualityData(limit = 100): Promise<any> {
    const url = `${DATA_APIS.AIR_QUALITY}?limit=${limit}&has_geo=true`
    return this.fetchGeoJSON(url)
  }

  // Convert API data to our Dataset format
  convertToDataset(apiData: any, type: string): Dataset {
    const baseDataset = {
      id: `api-${type}-${Date.now()}`,
      category: this.getCategoryByType(type),
      format: "GeoJSON",
      lastUpdated: new Date().toISOString().split("T")[0],
      rating: 4.5,
      downloads: Math.floor(Math.random() * 1000) + 100,
      featured: false,
      tags: this.getTagsByType(type),
    }

    switch (type) {
      case "earthquakes":
        return {
          ...baseDataset,
          name: "Real-time Earthquake Data",
          description:
            "Live earthquake data from USGS including magnitude, depth, and location information updated every minute.",
          price: 0, // Free public data
          size: "~500 KB",
          coordinates: [0, 0],
          bounds: [
            [-180, -90],
            [180, 90],
          ],
          preview: "/api/preview/earthquakes",
        }

      case "nyc-traffic":
        return {
          ...baseDataset,
          name: "NYC Real-time Traffic Data",
          description: "Live traffic conditions, incidents, and road closures across New York City from NYC Open Data.",
          price: 0,
          size: "~2 MB",
          coordinates: [40.7128, -74.006],
          bounds: [
            [-74.2591, 40.4774],
            [-73.7004, 40.9176],
          ],
          preview: "/api/preview/nyc-traffic",
        }

      case "countries":
        return {
          ...baseDataset,
          name: "World Countries Boundaries",
          description: "Complete world countries boundaries with detailed geographic information and country metadata.",
          price: 0,
          size: "~1.5 MB",
          coordinates: [0, 0],
          bounds: [
            [-180, -90],
            [180, 90],
          ],
          preview: "/api/preview/countries",
        }

      default:
        return {
          ...baseDataset,
          name: "Unknown Dataset",
          description: "Dataset from external API",
          price: 0,
          size: "Unknown",
          coordinates: [0, 0],
          bounds: [
            [-180, -90],
            [180, 90],
          ],
          preview: "/api/preview/unknown",
        }
    }
  }

  private getCategoryByType(type: string): string {
    const categoryMap: Record<string, string> = {
      earthquakes: "Natural Disasters",
      "nyc-traffic": "Transportation",
      countries: "Administrative",
      "air-quality": "Environment",
      weather: "Climate",
    }
    return categoryMap[type] || "Other"
  }

  private getTagsByType(type: string): string[] {
    const tagMap: Record<string, string[]> = {
      earthquakes: ["earthquakes", "usgs", "real-time", "natural-disasters"],
      "nyc-traffic": ["traffic", "nyc", "transportation", "real-time"],
      countries: ["countries", "boundaries", "administrative", "world"],
      "air-quality": ["air-quality", "environment", "pollution", "health"],
      weather: ["weather", "climate", "meteorology", "real-time"],
    }
    return tagMap[type] || ["api", "external"]
  }
}
