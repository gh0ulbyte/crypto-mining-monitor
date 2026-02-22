'use client'

import { Miner } from '@/types/mining'
import { Activity, AlertCircle, CheckCircle, XCircle } from 'lucide-react'

interface MinersTableProps {
  miners: Miner[]
}

export default function MinersTable({ miners }: MinersTableProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="text-green-500" size={20} />
      case 'inactive':
        return <XCircle className="text-gray-500" size={20} />
      case 'error':
        return <AlertCircle className="text-red-500" size={20} />
      default:
        return <Activity className="text-blue-500" size={20} />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-400 border-green-500/20'
      case 'inactive':
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20'
      case 'error':
        return 'bg-red-500/10 text-red-400 border-red-500/20'
      default:
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    }
  }

  const getTemperatureColor = (temp: number) => {
    if (temp >= 80) return 'text-red-400'
    if (temp >= 70) return 'text-yellow-400'
    return 'text-green-400'
  }

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-700 overflow-hidden">
      <div className="p-6 border-b border-dark-700">
        <h2 className="text-xl font-bold text-white">Miners Activos</h2>
        <p className="text-sm text-dark-400 mt-1">Monitoreo en tiempo real de todos los equipos</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-dark-700/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-dark-300 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-dark-300 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-dark-300 uppercase tracking-wider">
                Hashrate
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-dark-300 uppercase tracking-wider">
                Temperatura
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-dark-300 uppercase tracking-wider">
                Pool
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-dark-300 uppercase tracking-wider">
                Uptime
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-700">
            {miners.map((miner) => (
              <tr key={miner.id} className="hover:bg-dark-700/30 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(miner.status)}
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(
                        miner.status
                      )}`}
                    >
                      {miner.status === 'active' ? 'Activo' : miner.status === 'inactive' ? 'Inactivo' : 'Error'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-white">{miner.name}</div>
                  <div className="text-xs text-dark-400">{miner.id}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-white font-medium">{miner.hashrate} TH/s</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`text-sm font-medium ${getTemperatureColor(miner.temperature)}`}>
                    {miner.temperature}°C
                  </div>
                  {miner.temperature >= 80 && (
                    <div className="text-xs text-red-400 mt-1">⚠️ Alta temperatura</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-white">{miner.pool}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-white">{miner.uptime}%</div>
                  <div className="w-full bg-dark-700 rounded-full h-1.5 mt-1">
                    <div
                      className="bg-primary-500 h-1.5 rounded-full"
                      style={{ width: `${miner.uptime}%` }}
                    ></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

