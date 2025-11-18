import { ReactNode, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Package,
  TrendingUp,
  Users,
  UserCircle2,
  FolderOpen,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
} from 'lucide-react'
import LanguageSwitcher from './LanguageSwitcher'
import DataManagement from './DataManagement'
import RestoreDataButton from './RestoreDataButton'
import { useLanguage } from '../contexts/LanguageContext'
import { useSimpleAuth } from '../contexts/SimpleAuthContext'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()
  const { t, isRTL } = useLanguage()
  const { user, logout } = useSimpleAuth()

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: t.dashboard },
    { path: '/products', icon: Package, label: t.products },
    { path: '/movements', icon: TrendingUp, label: t.movements },
    { path: '/suppliers', icon: Users, label: t.suppliers },
    { path: '/clients', icon: UserCircle2, label: t.clients },
    { path: '/categories', icon: FolderOpen, label: t.categories },
    { path: '/reports', icon: BarChart3, label: t.reports },
    { path: '/settings', icon: Settings, label: isRTL ? 'الإعدادات' : 'Paramètres' },
  ]

  return (
    <div className={`flex h-screen bg-gray-50 app-bg-animated ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 256 : 80 }}
        className="bg-gradient-to-b from-blue-600 to-blue-800 text-white shadow-2xl relative"
      >
        <div className="p-4 flex items-center justify-between">
          <motion.div
            initial={false}
            animate={{ opacity: sidebarOpen ? 1 : 0 }}
            className="flex items-center space-x-2"
          >
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-blue-600 font-bold text-xl">O</span>
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-lg">ONSC</h1>
                <p className="text-xs text-blue-200">{t.appName}</p>
              </div>
            )}
          </motion.div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-blue-700 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="mt-8">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <Link key={item.path} to={item.path}>
                <motion.div
                  whileHover={{ x: 5 }}
                  className={`flex items-center space-x-3 px-4 py-3 mx-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-white text-blue-600 shadow-lg'
                      : 'hover:bg-blue-700 text-white'
                  }`}
                >
                  <Icon size={20} />
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-medium"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </motion.div>
              </Link>
            )
          })}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {menuItems.find((item) => item.path === location.pathname)
                  ?.label || 'Dashboard'}
              </h2>
              <p className="text-sm text-gray-500">
                {isRTL ? 'مرحباً بك في نظام إدارة المخزون' : 'Bienvenue dans votre système de gestion de stock'}
              </p>
            </div>
            <div className={`flex items-center ${isRTL ? 'space-x-reverse' : 'space-x-4'}`}>
              {/* Restore Data Button */}
              <RestoreDataButton />
              
              {/* Data Management */}
              <DataManagement />
              
              {/* Selector de idioma */}
              <LanguageSwitcher />
              
              {/* Botón de logout */}
              <button 
                onClick={logout}
                className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title={isRTL ? 'تسجيل الخروج' : 'Déconnexion'}
              >
                <LogOut size={18} />
                <span className="text-sm hidden md:inline">{isRTL ? 'خروج' : 'Déconnexion'}</span>
              </button>
              
              <div className={`text-${isRTL ? 'left' : 'right'} mr-2`}>
                <p className="text-sm font-medium text-gray-700">{user?.fullName || 'Admin'}</p>
                <p className="text-xs text-gray-500">{user?.role ? (isRTL ? 
                  (user.role === 'admin' ? 'مدير النظام' : user.role === 'manager' ? 'مدير' : 'مستخدم') : 
                  (user.role === 'admin' ? 'Administrateur' : user.role === 'manager' ? 'Manager' : 'Utilisateur')) : 'Admin'}
                </p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                {user?.username?.[0]?.toUpperCase() || 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}

export default Layout
