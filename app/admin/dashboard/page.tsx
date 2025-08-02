"use client";

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/lib/store"
import Link from "next/link"
import { Database, UploadCloud } from "lucide-react"

export default function AdminDashboardPage() {
  const { user, isAuthenticated } = useAppStore()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      router.replace("/login")
    }
  }, [isAuthenticated, user, router])

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 p-6 flex flex-col space-y-6">
        <h2 className="text-xl font-bold mb-6">Admin Panel</h2>
        <nav className="flex flex-col space-y-2">
          <Link href="/admin/upload" className="flex items-center space-x-2 text-blue-600 font-medium hover:underline">
            <UploadCloud className="h-5 w-5" />
            <span>Upload Dataset</span>
          </Link>
          <Link href="/admin/datasets" className="flex items-center space-x-2 text-blue-600 font-medium hover:underline">
            <Database className="h-5 w-5" />
            <span>Manage Datasets</span>
          </Link>
        </nav>
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-12">
        <h1 className="text-3xl font-bold mb-4">Welcome, Admin!</h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">Manage datasets, upload new data, and view platform stats here.</p>
        {/* Quick Stats (placeholder) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-2xl font-bold">Datasets</div>
            <div className="text-4xl text-blue-600 font-bold mt-2">--</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-2xl font-bold">Users</div>
            <div className="text-4xl text-blue-600 font-bold mt-2">--</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-2xl font-bold">Total Downloads</div>
            <div className="text-4xl text-blue-600 font-bold mt-2">--</div>
          </div>
        </div>
      </main>
    </div>
  )
} 