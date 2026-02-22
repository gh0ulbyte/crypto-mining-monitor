'use client'

import { Pool } from '@/types/mining'
import { Database, Copy, ExternalLink } from 'lucide-react'
import { useState } from 'react'

interface PoolsSectionProps {
  pools: Pool[]
}

export default function PoolsSection({ pools }: PoolsSectionProps) {
  const [copiedWallet, setCopiedWallet] = useState<string | null>(null)

  const copyToClipboard = (text: string, poolId: string) => {
    navigator.clipboard.writeText(text)
    setCopiedWallet(poolId)
    setTimeout(() => setCopiedWallet(null), 2000)
  }

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-700 overflow-hidden">
      <div className="p-6 border-b border-dark-700">
        <div className="flex items-center gap-3">
          <Database className="text-primary-500" size={24} />
          <div>
            <h2 className="text-xl font-bold text-white">Pools y Billeteras</h2>
            <p className="text-sm text-dark-400 mt-1">Gestiona tus pools y visualiza las billeteras de clientes</p>
          </div>
        </div>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pools.map((pool) => (
            <div
              key={pool.id}
              className="bg-dark-700/50 rounded-lg p-6 border border-dark-600 hover:border-primary-500/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">{pool.name}</h3>
                <div className="px-3 py-1 bg-green-500/10 text-green-400 rounded-full text-xs font-medium border border-green-500/20">
                  Activo
                </div>
              </div>

              <div className="space-y-4">
                {/* Estadísticas del Pool */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-dark-400 mb-1">Hashrate</p>
                    <p className="text-lg font-semibold text-white">{pool.hashrate} TH/s</p>
                  </div>
                  <div>
                    <p className="text-xs text-dark-400 mb-1">Workers</p>
                    <p className="text-lg font-semibold text-white">{pool.workers}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-dark-400 mb-1">Ganancias</p>
                  <p className="text-lg font-semibold text-yellow-400">{pool.earnings.toFixed(6)} BTC</p>
                </div>

                {/* Billetera */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-dark-400">Billetera</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => copyToClipboard(pool.wallet, pool.id)}
                        className="p-1.5 text-dark-400 hover:text-white hover:bg-dark-600 rounded transition-colors"
                        title="Copiar billetera"
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        className="p-1.5 text-dark-400 hover:text-white hover:bg-dark-600 rounded transition-colors"
                        title="Ver en explorador"
                      >
                        <ExternalLink size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="bg-dark-600 rounded-lg p-3 border border-dark-500">
                    <p className="text-xs font-mono text-white break-all">{pool.wallet}</p>
                    {copiedWallet === pool.id && (
                      <p className="text-xs text-green-400 mt-2">✓ Copiado al portapapeles</p>
                    )}
                  </div>
                </div>

                {/* Barra de progreso de hashrate */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-dark-400">Rendimiento</p>
                    <p className="text-xs text-white font-medium">
                      {((pool.hashrate / 500) * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="w-full bg-dark-600 rounded-full h-2">
                    <div
                      className="bg-primary-500 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min((pool.hashrate / 500) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

