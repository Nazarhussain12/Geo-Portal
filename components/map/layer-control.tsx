"use client"

import { useState } from "react"
import { Layers, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"

const MAP_STYLES = {
  streets: "Streets",
  satellite: "Satellite",
  terrain: "Terrain",
  dark: "Dark",
}

export function LayerControl() {
  const [isOpen, setIsOpen] = useState(false)
  const { mapLayers, activeMapStyle, setActiveMapStyle, toggleLayer, setLayerOpacity } = useAppStore()

  return (
    <div className="absolute top-4 left-4 z-10">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(!isOpen)} className="p-2">
          <Layers className="h-4 w-4" />
        </Button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 p-4">
            <h3 className="font-medium mb-3">Map Layers</h3>

            {/* Base Map Styles */}
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-2">Base Map</h4>
              <div className="space-y-1">
                {Object.entries(MAP_STYLES).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setActiveMapStyle(key)}
                    className={`w-full text-left px-2 py-1 rounded text-sm ${
                      activeMapStyle === key
                        ? "bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100"
                        : "hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Data Layers */}
            {mapLayers.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2">Data Layers</h4>
                <div className="space-y-2">
                  {mapLayers.map((layer) => (
                    <div key={layer.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleLayer(layer.id)}
                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                          {layer.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        </button>
                        <span className="text-sm">{layer.name}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={layer.opacity}
                        onChange={(e) => setLayerOpacity(layer.id, Number.parseFloat(e.target.value))}
                        className="w-16"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
