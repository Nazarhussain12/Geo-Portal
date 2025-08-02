"use client";

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UploadCloud, FileText, Loader2 } from "lucide-react"
import { MapPreview } from '@/components/map/map-preview'
import Papa from 'papaparse'

export default function AdminUploadPage() {
  const { user, isAuthenticated } = useAppStore()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [mapPreview, setMapPreview] = useState<{geojson?: any, points?: {lat: number, lon: number}[]} | null>(null)
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    format: "GeoJSON",
  })
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      router.replace("/login")
    }
  }, [isAuthenticated, user, router])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null
    setFile(f)
    setPreview(null)
    setMapPreview(null)
    if (f) {
      if (f.type === "application/json" || f.name.endsWith('.geojson') || f.name.endsWith('.json')) {
        const reader = new FileReader()
        reader.onload = (ev) => {
          setPreview(ev.target?.result as string)
          try {
            setMapPreview({ geojson: JSON.parse(ev.target?.result as string) })
          } catch {}
        }
        reader.readAsText(f)
      } else if (f.name.endsWith('.csv')) {
        const reader = new FileReader()
        reader.onload = (ev) => {
          setPreview(ev.target?.result as string)
          const csv = Papa.parse(ev.target?.result as string, { header: true })
          const points = (csv.data as any[]).map(row => {
            const lat = parseFloat(row.lat || row.latitude || row.Latitude || row.LAT || row.LATITUDE)
            const lon = parseFloat(row.lon || row.lng || row.lon || row.longitude || row.Longitude || row.LON || row.LONGITUDE)
            if (!isNaN(lat) && !isNaN(lon)) return { lat, lon }
            return null
          }).filter(Boolean)
          setMapPreview({ points })
        }
        reader.readAsText(f)
      }
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setUploadStatus("Please select a file to upload.")
      return
    }
    setUploading(true)
    setUploadStatus(null)
    const formData = new FormData()
    formData.append("file", file)
    Object.entries(form).forEach(([key, value]) => formData.append(key, value))
    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })
      if (res.ok) {
        setUploadStatus("Upload successful!")
        setFile(null)
        setPreview(null)
        setMapPreview(null)
        setForm({ name: "", description: "", category: "", price: "", format: "GeoJSON" })
        if (fileInputRef.current) fileInputRef.current.value = ""
      } else {
        const data = await res.json()
        setUploadStatus(data.error || "Upload failed.")
      }
    } catch (err) {
      setUploadStatus("Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      <aside className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 p-6 flex flex-col space-y-6">
        <h2 className="text-xl font-bold mb-6">Admin Panel</h2>
        <nav className="flex flex-col space-y-2">
          <a href="/admin/upload" className="flex items-center space-x-2 text-blue-600 font-medium hover:underline">
            <UploadCloud className="h-5 w-5" />
            <span>Upload Dataset</span>
          </a>
          <a href="/admin/datasets" className="flex items-center space-x-2 text-blue-600 font-medium hover:underline">
            <FileText className="h-5 w-5" />
            <span>Manage Datasets</span>
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-12">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Upload New Dataset</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block font-medium mb-1">Dataset File</label>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept={form.format === "Shapefile" ? ".zip" : ".geojson,.json,.csv"}
                  onChange={handleFileChange}
                  required
                />
                <div className="text-xs text-slate-500 mt-1">
                  Accepted: {form.format === "Shapefile" ? "Shapefile ZIP (.zip)" : "GeoJSON, CSV"}
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Name</label>
                <Input name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div>
                <label className="block font-medium mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} className="w-full border rounded p-2" rows={3} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <Input name="category" value={form.category} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block font-medium mb-1">Price (USD)</label>
                  <Input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Format</label>
                <select name="format" value={form.format} onChange={handleChange} className="w-full border rounded p-2">
                  <option value="GeoJSON">GeoJSON</option>
                  <option value="Shapefile">Shapefile</option>
                  <option value="CSV">CSV</option>
                </select>
              </div>
              {preview && (
                <div className="bg-slate-100 dark:bg-slate-700 rounded p-4 mt-2 overflow-x-auto max-h-48">
                  <pre className="text-xs whitespace-pre-wrap">{preview}</pre>
                </div>
              )}
              {mapPreview && (
                <div className="mt-4">
                  <MapPreview geojson={mapPreview.geojson} points={mapPreview.points} height="h-64" />
                </div>
              )}
              <div className="flex items-center space-x-4">
                <Button type="submit" disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <UploadCloud className="h-4 w-4 mr-2" />}
                  {uploading ? "Uploading..." : "Upload Dataset"}
                </Button>
                {uploadStatus && <span className="text-sm text-slate-600 dark:text-slate-300">{uploadStatus}</span>}
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
} 