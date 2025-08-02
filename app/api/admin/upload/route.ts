import { NextResponse } from "next/server"
import { query } from "@/lib/database"
import { v4 as uuidv4 } from "uuid"
import path from "path"
import fs from "fs/promises"
import AdmZip from "adm-zip"
import shapefile from "shapefile"

export const runtime = "nodejs"

export async function POST(req: Request) {
  try {
    // Parse form data
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const name = formData.get("name") as string
    const description = formData.get("description") as string
    const category = formData.get("category") as string
    const price = parseFloat(formData.get("price") as string)
    const format = formData.get("format") as string

    if (!file || !name || !category || !price || !format) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 })
    }

    // Save file to /public/uploads
    const ext = path.extname(file.name) || ".dat"
    const filename = `${uuidv4()}${ext}`
    const uploadDir = path.join(process.cwd(), "public", "uploads")
    await fs.mkdir(uploadDir, { recursive: true })
    const arrayBuffer = await file.arrayBuffer()
    const filePath = path.join(uploadDir, filename)
    await fs.writeFile(filePath, Buffer.from(arrayBuffer))
    const fileUrl = `/uploads/${filename}`

    let geojsonUrl = null
    let warning = null
    if (format === "Shapefile" && ext === ".zip") {
      // Extract ZIP
      const zip = new AdmZip(filePath)
      const extractDir = path.join(uploadDir, uuidv4())
      zip.extractAllTo(extractDir, true)
      // Find .shp, .shx, .dbf
      const files = await fs.readdir(extractDir)
      const shp = files.find(f => f.endsWith('.shp'))
      const dbf = files.find(f => f.endsWith('.dbf'))
      const shx = files.find(f => f.endsWith('.shx'))
      if (shp && dbf && shx) {
        try {
          // Parse shapefile to GeoJSON
          const shpPath = path.join(extractDir, shp)
          const dbfPath = path.join(extractDir, dbf)
          const geojson = { type: "FeatureCollection", features: [] }
          const source = await shapefile.open(shpPath, dbfPath)
          let result = await source.read()
          while (!result.done) {
            geojson.features.push(result.value)
            result = await source.read()
          }
          // Save GeoJSON file
          const geojsonFilename = `${uuidv4()}.geojson`
          const geojsonPath = path.join(uploadDir, geojsonFilename)
          await fs.writeFile(geojsonPath, JSON.stringify(geojson))
          geojsonUrl = `/uploads/${geojsonFilename}`
        } catch (err) {
          warning = "Shapefile extracted but could not be converted to GeoJSON. Preview will not be available."
        }
      } else {
        return NextResponse.json({ error: "ZIP must contain .shp, .shx, and .dbf files for a valid Shapefile." }, { status: 400 })
      }
    } else if (format === "GeoJSON" && (ext === ".geojson" || ext === ".json")) {
      geojsonUrl = fileUrl
    }

    // Insert dataset into DB
    await query(
      `INSERT INTO datasets (name, description, category, price, format, file_size, file_url, preview_url, tags, featured, active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, FALSE, TRUE, NOW(), NOW())`,
      [
        name,
        description,
        category,
        price,
        format,
        file.size,
        fileUrl,
        geojsonUrl,
        "{}"
      ]
    )

    return NextResponse.json({ success: true, fileUrl, geojsonUrl, warning })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed." }, { status: 500 })
  }
} 