export const COLORS = {
  primary: {
    50: "#f0f9ff",
    100: "#e0f2fe",
    500: "#0ea5e9",
    600: "#0284c7",
    700: "#0369a1",
    900: "#0c4a6e",
  },
  secondary: {
    50: "#f8fafc",
    100: "#f1f5f9",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    900: "#0f172a",
  },
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
} as const

export const MAP_STYLES = {
  satellite: "satellite",
  streets: "streets",
  terrain: "terrain",
  dark: "dark",
} as const

// Note: MAPBOX_TOKEN not needed for Leaflet, but keeping for compatibility
export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ""
