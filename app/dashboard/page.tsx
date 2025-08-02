"use client"

import { useState, useEffect } from "react"
import { Download, Heart, ShoppingCart, TrendingUp, Database, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DatasetCard } from "@/components/dataset/dataset-card"
import { useAppStore } from "@/lib/store"
import type { Purchase } from "@/types"

// Mock user data
const mockPurchases: Purchase[] = [
  {
    id: "1",
    datasetId: "1",
    userId: "user1",
    price: 299,
    purchaseDate: "2024-01-15",
    downloadUrl: "/downloads/nyc-traffic-2024.zip",
  },
  {
    id: "2",
    datasetId: "2",
    userId: "user1",
    price: 199,
    purchaseDate: "2024-01-10",
    downloadUrl: "/downloads/global-climate-zones.zip",
  },
]

export default function DashboardPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { datasets, favoriteDatasets, user } = useAppStore()

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setPurchases(mockPurchases)
      setIsLoading(false)
    }, 1000)
  }, [])

  const favoriteDatasetsList = datasets.filter((dataset) => favoriteDatasets.includes(dataset.id))

  const purchasedDatasets = datasets.filter((dataset) =>
    purchases.some((purchase) => purchase.datasetId === dataset.id),
  )

  const stats = [
    {
      title: "Total Purchases",
      value: purchases.length,
      icon: ShoppingCart,
      color: "text-blue-600",
    },
    {
      title: "Favorite Datasets",
      value: favoriteDatasets.length,
      icon: Heart,
      color: "text-red-600",
    },
    {
      title: "Total Downloads",
      value: purchases.length,
      icon: Download,
      color: "text-green-600",
    },
    {
      title: "Total Spent",
      value: `$${purchases.reduce((sum, p) => sum + p.price, 0)}`,
      icon: TrendingUp,
      color: "text-purple-600",
    },
  ]

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Please log in to view your dashboard</h1>
        <Button>Log In</Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, {user.name}!</h1>
        <p className="text-slate-600 dark:text-slate-300">Manage your datasets, purchases, and account settings</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="purchases" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="purchases">My Purchases</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="purchases" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Purchase History</CardTitle>
              <CardDescription>View and download your purchased datasets</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : purchases.length === 0 ? (
                <div className="text-center py-8">
                  <Database className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No purchases yet</h3>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    Start exploring our dataset catalog to make your first purchase
                  </p>
                  <Button>Browse Catalog</Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {purchases.map((purchase) => {
                    const dataset = datasets.find((d) => d.id === purchase.datasetId)
                    if (!dataset) return null

                    return (
                      <div
                        key={purchase.id}
                        className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                            <Database className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-medium">{dataset.name}</h3>
                            <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                              <div className="flex items-center">
                                <Calendar className="h-3 w-3 mr-1" />
                                {purchase.purchaseDate}
                              </div>
                              <div className="flex items-center">
                                <span className="font-medium">${purchase.price}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="favorites" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Favorite Datasets</CardTitle>
              <CardDescription>Datasets you've marked as favorites</CardDescription>
            </CardHeader>
            <CardContent>
              {favoriteDatasetsList.length === 0 ? (
                <div className="text-center py-8">
                  <Heart className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No favorites yet</h3>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    Mark datasets as favorites to easily find them later
                  </p>
                  <Button>Browse Catalog</Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteDatasetsList.map((dataset) => (
                    <DatasetCard key={dataset.id} dataset={dataset} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your account details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    type="text"
                    defaultValue={user.name}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    defaultValue={user.email}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800"
                  />
                </div>
                <Button>Update Profile</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Preferences</CardTitle>
                <CardDescription>Customize your experience</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Default Map Style</label>
                  <select className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800">
                    <option value="streets">Streets</option>
                    <option value="satellite">Satellite</option>
                    <option value="terrain">Terrain</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Email notifications</span>
                  </label>
                </div>
                <div>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Marketing updates</span>
                  </label>
                </div>
                <Button>Save Preferences</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
