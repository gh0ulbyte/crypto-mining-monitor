'use client'

import { MiningData } from '@/types/mining'
import { TrendingUp, Cpu, DollarSign, Database } from 'lucide-react'

interface StatsCardsProps {
  data: MiningData
}

export default function StatsCards({ data }: StatsCardsProps) {
  const stats = [
    {
      title: 'Hashrate Total',
      value: `${data.totalHashrate.toLocaleString()} TH/s`,
      icon: TrendingUp,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      change: '+5.2%',
    },
    {
      title: 'Miners Activos',
      value: `${data.activeMiners}`,
      icon: Cpu,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
      change: `${data.miners.filter(m => m.status === 'active').length} activos`,
    },
    {
      title: 'Ganancias Totales',
      value: `${data.totalEarnings.toFixed(6)} BTC`,
      icon: DollarSign,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      change: '+12.5%',
    },
    {
      title: 'Hashrate Pool',
      value: `${data.poolHashrate.toLocaleString()} TH/s`,
      icon: Database,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      change: `${data.pools.length} pools`,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <div
            key={index}
            className="bg-dark-800 rounded-xl p-6 border border-dark-700 hover:border-primary-500/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <Icon className={stat.color} size={24} />
              </div>
              <span className="text-xs text-green-400 font-medium">{stat.change}</span>
            </div>
            <h3 className="text-sm text-dark-400 mb-1">{stat.title}</h3>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        )
      })}
    </div>
  )
}

