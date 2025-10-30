import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { 
  Users, 
  Building2,
  Target,
  TrendingUp,
  UserPlus,
  Settings,
  BarChart3,
  Activity
} from 'lucide-react';
import { NumberService } from '../services/utils';

export function DashboardAdmin() {
  const navigate = useNavigate();
  const { useDashboardStats, useUsuarios } = useApi();
  
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: usuariosData, isLoading: usuariosLoading } = useUsuarios({ per_page: 10 });

  const recentUsuarios = usuariosData?.data || [];

  const statCards = [
    {
      title: 'Usuarios Activos',
      value: stats?.total_usuarios || 0,
      icon: Users,
      color: 'bg-blue-500',
      subtitle: 'En el sistema',
    },
    {
      title: 'Total Facturas',
      value: stats?.total_facturas || 0,
      icon: TrendingUp,
      color: 'bg-green-500',
      subtitle: 'Registradas',
    },
    {
      title: 'Archivos Subidos',
      value: stats?.total_archivos || 0,
      icon: Activity,
      color: 'bg-purple-500',
      subtitle: 'Documentos',
    },
    {
      title: 'Facturas Este Mes',
      value: stats?.facturas_mes_actual || 0,
      icon: BarChart3,
      color: 'bg-yellow-500',
      subtitle: 'Actividad',
    },
  ];

  const quickActions = [
    {
      title: 'Gestionar Usuarios',
      description: 'Crear, editar y eliminar usuarios',
      icon: Users,
      onClick: () => navigate('/usuarios'),
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      title: 'Configurar EPS',
      description: 'Gestionar entidades de salud',
      icon: Building2,
      onClick: () => navigate('/eps'),
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      title: 'Configurar Ámbitos',
      description: 'Áreas de atención médica',
      icon: Target,
      onClick: () => navigate('/ambitos'),
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      title: 'Configuración',
      description: 'Ajustes del sistema',
      icon: Settings,
      onClick: () => navigate('/configuracion'),
      color: 'bg-yellow-500 hover:bg-yellow-600',
    },
  ];

  const rolesCount = [
    { rol: 'Administradores', count: recentUsuarios.filter(u => u.rol === 'admin').length, color: 'bg-red-100 text-red-800' },
    { rol: 'Usuarios', count: recentUsuarios.filter(u => u.rol === 'usuario').length, color: 'bg-blue-100 text-blue-800' },
  ];

  return (
    <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Panel de Administración</h1>
          <p className="text-gray-600">Gestiona usuarios, configuraciones y sistema</p>
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {statsLoading ? '...' : stat.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                </div>
                <div className={`${stat.color} p-4 rounded-lg`}>
                  <Icon className="h-7 w-7 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Acciones rápidas */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Gestión del Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={action.onClick}
                className={`${action.color} p-6 rounded-lg text-white transition-all transform hover:scale-105 text-left`}
              >
                <div className="flex flex-col space-y-3">
                  <Icon className="h-8 w-8" />
                  <div>
                    <h4 className="font-semibold text-lg">{action.title}</h4>
                    <p className="text-sm text-white/80 mt-1">{action.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Usuarios recientes */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Usuarios del Sistema</h3>
            <button 
              onClick={() => navigate('/usuarios')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1"
            >
              <span>Ver todos</span>
              <span>→</span>
            </button>
          </div>
          
          {usuariosLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : recentUsuarios.length > 0 ? (
            <div className="space-y-3">
              {recentUsuarios.map((usuario) => (
                <div 
                  key={usuario.id} 
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer"
                  onClick={() => navigate('/usuarios')}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">
                        {usuario.nombre.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{usuario.nombre}</p>
                      <p className="text-sm text-gray-500">{usuario.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      usuario.rol === 'admin' 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {usuario.rol.toUpperCase()}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      usuario.activo 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {usuario.activo ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">No hay usuarios registrados</p>
              <button 
                onClick={() => navigate('/usuarios')}
                className="btn btn-primary"
              >
                Crear Usuario
              </button>
            </div>
          )}
        </div>

        {/* Estadísticas por rol */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribución de Usuarios</h3>
          <div className="space-y-3">
            {rolesCount.map((item, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.rol}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${item.color}`}>
                    {item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Botón crear usuario */}
          <button
            onClick={() => navigate('/usuarios')}
            className="mt-6 w-full btn btn-primary flex items-center justify-center space-x-2"
          >
            <UserPlus className="h-5 w-5" />
            <span>Nuevo Usuario</span>
          </button>

          {/* Enlaces rápidos */}
          <div className="mt-6 space-y-2">
            <button 
              onClick={() => navigate('/eps')}
              className="w-full flex items-center justify-between p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-left"
            >
              <div className="flex items-center space-x-2">
                <Building2 className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-gray-700">EPS/Entidades</span>
              </div>
              <span className="text-sm text-gray-500">→</span>
            </button>
            <button 
              onClick={() => navigate('/ambitos')}
              className="w-full flex items-center justify-between p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-left"
            >
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">Ámbitos</span>
              </div>
              <span className="text-sm text-gray-500">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* Información del sistema */}
      <div className="card bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
        <div className="flex items-start space-x-4">
          <div className="bg-indigo-500 p-3 rounded-lg">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Panel de Administración</h4>
            <p className="text-sm text-gray-600 mb-3">
              Como administrador, puedes gestionar completamente el sistema: crear usuarios, configurar EPS, 
              definir ámbitos de atención y controlar todos los aspectos del sistema de gestión de archivos.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white rounded-full text-xs font-semibold text-indigo-700">
                Gestión de Usuarios
              </span>
              <span className="px-3 py-1 bg-white rounded-full text-xs font-semibold text-indigo-700">
                Configuración EPS
              </span>
              <span className="px-3 py-1 bg-white rounded-full text-xs font-semibold text-indigo-700">
                Ámbitos de Atención
              </span>
              <span className="px-3 py-1 bg-white rounded-full text-xs font-semibold text-indigo-700">
                Control Total
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




