import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User, Dataset, CartItem, MapLayer } from "@/types"

interface AppState {
  // User state
  user: User | null
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  logout: () => void

  // Theme state
  theme: "light" | "dark"
  toggleTheme: () => void

  // Cart state
  cart: CartItem[]
  addToCart: (dataset: Dataset) => void
  removeFromCart: (datasetId: string) => void
  clearCart: () => void

  // Map state
  mapLayers: MapLayer[]
  activeMapStyle: string
  setActiveMapStyle: (style: string) => void
  toggleLayer: (layerId: string) => void
  setLayerOpacity: (layerId: string, opacity: number) => void

  // Datasets state
  datasets: Dataset[]
  setDatasets: (datasets: Dataset[]) => void
  favoriteDatasets: string[]
  toggleFavorite: (datasetId: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User state
      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      logout: () => set({ user: null, isAuthenticated: false }),

      // Theme state
      theme: "light",
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light",
        })),

      // Cart state
      cart: [],
      addToCart: (dataset) =>
        set((state) => {
          const existingItem = state.cart.find((item) => item.dataset.id === dataset.id)
          if (existingItem) return state
          return { cart: [...state.cart, { dataset, quantity: 1 }] }
        }),
      removeFromCart: (datasetId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.dataset.id !== datasetId),
        })),
      clearCart: () => set({ cart: [] }),

      // Map state
      mapLayers: [],
      activeMapStyle: "streets",
      setActiveMapStyle: (style) => set({ activeMapStyle: style }),
      toggleLayer: (layerId) =>
        set((state) => ({
          mapLayers: state.mapLayers.map((layer) =>
            layer.id === layerId ? { ...layer, visible: !layer.visible } : layer,
          ),
        })),
      setLayerOpacity: (layerId, opacity) =>
        set((state) => ({
          mapLayers: state.mapLayers.map((layer) => (layer.id === layerId ? { ...layer, opacity } : layer)),
        })),

      // Datasets state
      datasets: [],
      setDatasets: (datasets) => set({ datasets }),
      favoriteDatasets: [],
      toggleFavorite: (datasetId) =>
        set((state) => {
          const isFavorite = state.favoriteDatasets.includes(datasetId)
          return {
            favoriteDatasets: isFavorite
              ? state.favoriteDatasets.filter((id) => id !== datasetId)
              : [...state.favoriteDatasets, datasetId],
          }
        }),
    }),
    {
      name: "geodata-marketplace-store",
      partialize: (state) => ({
        theme: state.theme,
        favoriteDatasets: state.favoriteDatasets,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
