'use client'

import { Bell, Search, User, Wifi, WifiOff } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Header() {
  const [isOnline, setIsOnline] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    // Simular estado de conexión
    const interval = setInterval(() => {
      setIsOnline(Math.random() > 0.1)
      setCurrentTime(new Date())
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <header className="bg-dark-800 border-b border-dark-700 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Búsqueda */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-400" size={20} />
            <input
              type="text"
              placeholder="Buscar mineros, pools..."
              className="w-full pl-10 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Estado y acciones */}
        <div className="flex items-center gap-4">
          {/* Estado de conexión */}
          <div className="flex items-center gap-2">
            {isOnline ? (
              <>
                <Wifi className="text-green-500" size={20} />
                <span className="text-sm text-dark-300">En línea</span>
              </>
            ) : (
              <>
                <WifiOff className="text-red-500" size={20} />
                <span className="text-sm text-red-400">Desconectado</span>
              </>
            )}
          </div>

          {/* Hora actual */}
          <div className="text-sm text-dark-300">
            {currentTime.toLocaleTimeString('es-AR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>

          {/* Notificaciones */}
          <button className="relative p-2 text-dark-300 hover:text-white hover:bg-dark-700 rounded-lg transition-colors">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Usuario */}
          <button className="flex items-center gap-2 p-2 text-dark-300 hover:text-white hover:bg-dark-700 rounded-lg transition-colors">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
              <User size={18} />
            </div>
          </button>
        </div>
      </div>
    </header>
  )
}

