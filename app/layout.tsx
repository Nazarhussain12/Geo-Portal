import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/ui/theme-provider"
import { ToastProvider } from "@/components/ui/toast"
import { Header } from "@/components/layout/header"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "GeoData Marketplace - Professional Geospatial Data Platform",
  description:
    "Discover, visualize, and purchase high-quality geospatial datasets with interactive mapping capabilities.",
  keywords: "GIS, geospatial data, mapping, datasets, visualization",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <ToastProvider>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
              <Header />
              <main>{children}</main>
            </div>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
