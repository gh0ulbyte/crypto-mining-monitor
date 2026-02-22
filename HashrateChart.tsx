'use client'

import { Miner } from '@/types/mining'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp } from 'lucide-react'
import { useState, useEffect } from 'react'

interface HashrateChartProps {
  miners: Miner[]
}

export default function HashrateChart({ miners }: HashrateChartProps) {
  const [chartData, setChartData] = useState<any[]>([])

  useEffect(() => {
    // Generar datos históricos simulados
    const generateData = () => {
      const now = new Date()
      const data = []
      for (let i = 9; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60000) // Últimos 10 minutos
        const dataPoint: any = {
          time: time.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
        }
        miners.slice(0, 3).forEach((miner, index) => {
          dataPoint[`Miner ${index + 1}`] = miner.hashrate + (Math.random() * 10 - 5)
        })
        data.push(dataPoint)
      }
      return data
    }

    setChartData(generateData())

    const interval = setInterval(() => {
      setChartData(generateData())
    }, 3000)

    return () => clearInterval(interval)
  }, [miners])

  const totalHashrate = miners.reduce((sum, m) => sum + m.hashrate, 0)

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <TrendingUp className="text-blue-400" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Hashrate en Tiempo Real</h3>
            <p className="text-sm text-dark-400">Rendimiento de minado</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-dark-400">Total</p>
          <p className="text-2xl font-bold text-white">{totalHashrate.toFixed(0)} TH/s</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorMiner1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorMiner2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorMiner3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="time" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" label={{ value: 'TH/s', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#fff',
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="Miner 1"
            stroke="#3b82f6"
            fillOpacity={1}
            fill="url(#colorMiner1)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="Miner 2"
            stroke="#8b5cf6"
            fillOpacity={1}
            fill="url(#colorMiner2)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="Miner 3"
            stroke="#10b981"
            fillOpacity={1}
            fill="url(#colorMiner3)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

