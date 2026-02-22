'use client'

import { Miner } from '@/types/mining'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Thermometer } from 'lucide-react'
import { useState, useEffect } from 'react'

interface TemperatureChartProps {
  miners: Miner[]
}

export default function TemperatureChart({ miners }: TemperatureChartProps) {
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
          dataPoint[`Miner ${index + 1}`] = miner.temperature + (Math.random() * 4 - 2)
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

  const avgTemperature = miners.reduce((sum, m) => sum + m.temperature, 0) / miners.length

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-500/10 rounded-lg">
            <Thermometer className="text-red-400" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Temperatura de Equipos</h3>
            <p className="text-sm text-dark-400">Monitoreo en tiempo real</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-dark-400">Promedio</p>
          <p className="text-2xl font-bold text-white">{avgTemperature.toFixed(1)}°C</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="time" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" label={{ value: '°C', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#fff',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="Miner 1"
            stroke="#ef4444"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="Miner 2"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="Miner 3"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Alertas de temperatura */}
      <div className="mt-4 space-y-2">
        {miners
          .filter((m) => m.temperature >= 80)
          .map((miner) => (
            <div key={miner.id} className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 p-2 rounded">
              <span>⚠️</span>
              <span>
                {miner.name}: {miner.temperature}°C (Temperatura alta)
              </span>
            </div>
          ))}
      </div>
    </div>
  )
}

