'use client'

import { useState, useEffect } from 'react'
import Dashboard from '@/components/Dashboard'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'
import { MiningData } from '@/types/mining'

export default function Home() {
  const [miningData, setMiningData] = useState<MiningData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulación de datos en tiempo real
    const generateMockData = (): MiningData => {
      return {
        totalHashrate: Math.floor(Math.random() * 1000) + 500,
        activeMiners: Math.floor(Math.random() * 50) + 20,
        totalEarnings: Math.random() * 0.5 + 0.1,
        poolHashrate: Math.floor(Math.random() * 500) + 200,
        miners: Array.from({ length: 10 }, (_, i) => ({
          id: `miner-${i + 1}`,
          name: `Antminer S21+ #${i + 1}`,
          hashrate: Math.floor(Math.random() * 100) + 50,
          temperature: Math.floor(Math.random() * 20) + 60,
          status: Math.random() > 0.1 ? 'active' : 'inactive',
          pool: i % 2 === 0 ? 'Pool 1' : 'Pool 2',
          uptime: Math.floor(Math.random() * 100) + 50,
        })),
        pools: [
          {
            id: 'pool-1',
            name: 'Pool 1',
            hashrate: Math.floor(Math.random() * 300) + 150,
            workers: Math.floor(Math.random() * 20) + 10,
            earnings: Math.random() * 0.3 + 0.05,
            wallet: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
          },
          {
            id: 'pool-2',
            name: 'Pool 2',
            hashrate: Math.floor(Math.random() * 200) + 100,
            workers: Math.floor(Math.random() * 15) + 5,
            earnings: Math.random() * 0.2 + 0.03,
            wallet: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
          },
        ],
      }
    }

    // Cargar datos iniciales
    setMiningData(generateMockData())
    setIsLoading(false)

    // Actualizar datos cada 3 segundos (simulando tiempo real)
    const interval = setInterval(() => {
      setMiningData(generateMockData())
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-dark-300">Cargando datos de minería...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          {miningData && <Dashboard data={miningData} />}
        </main>
      </div>
    </div>
  )
}

