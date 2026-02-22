'use client'

import { MiningData } from '@/types/mining'
import StatsCards from './StatsCards'
import MinersTable from './MinersTable'
import PoolsSection from './PoolsSection'
import TemperatureChart from './TemperatureChart'
import HashrateChart from './HashrateChart'

interface DashboardProps {
  data: MiningData
}

export default function Dashboard({ data }: DashboardProps) {
  return (
    <div className="space-y-6">
      {/* Título */}
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard de Minería</h1>
        <p className="text-dark-400 mt-1">Monitoreo en tiempo real de tus equipos</p>
      </div>

      {/* Tarjetas de estadísticas */}
      <StatsCards data={data} />

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HashrateChart miners={data.miners} />
        <TemperatureChart miners={data.miners} />
      </div>

      {/* Tabla de mineros */}
      <MinersTable miners={data.miners} />

      {/* Sección de Pools */}
      <PoolsSection pools={data.pools} />
    </div>
  )
}

