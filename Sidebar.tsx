'use client'

import { useState } from 'react'
import { 
  LayoutDashboard, 
  Cpu, 
  Database, 
  Settings, 
  TrendingUp,
  Wallet,
  Menu,
  X
} from 'lucide-react'

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true)

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', active: true },
    { icon: Cpu, label: 'Miners', active: false },
    { icon: Database, label: 'Pools', active: false },
    { icon: Wallet, label: 'Billeteras', active: false },
    { icon: TrendingUp, label: 'Estadísticas', active: false },
    { icon: Settings, label: 'Configuración', active: false },
  ]

  return (
    <>
      {/* Botón móvil */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-dark-800 rounded-lg text-white"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          fixed lg:static
          top-0 left-0
          h-full
          w-64
          bg-dark-800
          border-r border-dark-700
          z-40
          transition-transform duration-300
          flex flex-col
        `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-dark-700">
          <h1 className="text-2xl font-bold text-white">
            <span className="text-primary-500">Coin</span>Box
          </h1>
          <p className="text-sm text-dark-400 mt-1">Mining Control</p>
        </div>

        {/* Menú */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item, index) => {
              const Icon = item.icon
              return (
                <li key={index}>
                  <a
                    href="#"
                    className={`
                      flex items-center gap-3
                      px-4 py-3
                      rounded-lg
                      transition-colors
                      ${
                        item.active
                          ? 'bg-primary-600 text-white'
                          : 'text-dark-300 hover:bg-dark-700 hover:text-white'
                      }
                    `}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-dark-700">
          <div className="text-xs text-dark-400">
            <p>Versión 1.0.0</p>
            <p className="mt-1">© 2025 CoinBox</p>
          </div>
        </div>
      </aside>

      {/* Overlay móvil */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

