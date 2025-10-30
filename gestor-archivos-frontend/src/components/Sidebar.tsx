import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  FolderOpen, 
  Settings,
  ChevronRight,
  Building2,
  Target
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const navigationItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Facturas',
    href: '/facturas',
    icon: FileText,
  },
  {
    name: 'Soportes',
    href: '/soportes',
    icon: FolderOpen,
  },
  {
    name: 'Usuarios',
    href: '/usuarios',
    icon: Users,
  },
  {
    name: 'EPS/Entidades',
    href: '/eps',
    icon: Building2,
  },
  {
    name: 'Ámbitos',
    href: '/ambitos',
    icon: Target,
  },
];

export function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-6">
        {/* Información del usuario */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-semibold text-sm">
                {user?.nombre?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">{user?.nombre}</p>
              <p className="text-gray-500 text-xs capitalize">{user?.rol}</p>
            </div>
          </div>
        </div>

        {/* Navegación principal */}
        <nav className="space-y-2">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Navegación
          </h3>
          
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-500'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </NavLink>
            );
          })}
        </nav>

        {/* Configuración */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <NavLink
            to="/configuracion"
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <Settings className="w-5 h-5" />
            <span>Configuración</span>
          </NavLink>
        </div>

        {/* Estadísticas rápidas */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Resumen</h4>
          <div className="space-y-2 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Facturas este mes:</span>
              <span className="font-medium">24</span>
            </div>
            <div className="flex justify-between">
              <span>Archivos subidos:</span>
              <span className="font-medium">156</span>
            </div>
            <div className="flex justify-between">
              <span>Usuarios activos:</span>
              <span className="font-medium">8</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
