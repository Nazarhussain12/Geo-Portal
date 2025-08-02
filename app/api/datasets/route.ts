import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"
import { DataAPIClient } from "@/lib/api-client"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const search = searchParams.get("search")
    const featured = searchParams.get("featured")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    let queryText = `
      SELECT 
        id, name, description, category, price, format, file_size,
        ST_X(coordinates) as longitude, ST_Y(coordinates) as latitude,
        ST_AsGeoJSON(bounds) as bounds_geojson,
        tags, rating, download_count, featured, created_at, updated_at
      FROM datasets 
      WHERE active = TRUE
    `
    const queryParams: any[] = []
    let paramCount = 0

    if (category && category !== "all") {
      paramCount++
      queryText += ` AND category = $${paramCount}`
      queryParams.push(category)
    }

    if (search) {
      paramCount++
      queryText += ` AND (name ILIKE $${paramCount} OR description ILIKE $${paramCount} OR $${paramCount} = ANY(tags))`
      queryParams.push(`%${search}%`)
    }

    if (featured === "true") {
      queryText += ` AND featured = TRUE`
    }

    queryText += ` ORDER BY featured DESC, rating DESC, created_at DESC`
    queryText += ` LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`
    queryParams.push(limit, offset)

    const result = await query(queryText, queryParams)

    // Transform database results to match frontend Dataset type
    const datasets = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      category: row.category,
      price: Number.parseFloat(row.price),
      format: row.format,
      size: formatFileSize(row.file_size),
      lastUpdated: row.updated_at.toISOString().split("T")[0],
      preview: `/api/preview/${row.id}`,
      coordinates: [row.longitude, row.latitude],
      bounds: row.bounds_geojson
        ? JSON.parse(row.bounds_geojson).coordinates[0]
        : [
            [-180, -90],
            [180, 90],
          ],
      tags: row.tags || [],
      rating: Number.parseFloat(row.rating) || 0,
      downloads: row.download_count || 0,
      featured: row.featured || false,
    }))

    return NextResponse.json({
      datasets,
      total: result.rowCount,
      limit,
      offset,
    })
  } catch (error) {
    console.error("Error fetching datasets:", error)
    return NextResponse.json({ error: "Failed to fetch datasets" }, { status: 500 })
  }
}

function formatFileSize(bytes: number | null): string {
  if (!bytes) return "Unknown"
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"]
  if (bytes === 0) return "0 Bytes"
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i]
}
