import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { 
  FileText, 
  Upload,
  Plus,
  DollarSign,
  Calendar,
  CheckCircle,
  Clock
} from 'lucide-react';
import { NumberService, DateService } from '../services/utils';

export function DashboardUsuario() {
  const navigate = useNavigate();
  const { useDashboardStats, useFacturas } = useApi();
  
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: facturasData, isLoading: facturasLoading } = useFacturas({ per_page: 5 });

  const recentFacturas = facturasData?.data || [];

  const statCards = [
    {
      title: 'Mis Facturas',
      value: stats?.total_facturas || 0,
      icon: FileText,
      color: 'bg-blue-500',
      subtitle: 'Total registradas',
    },
    {
      title: 'Este Mes',
      value: stats?.facturas_mes_actual || 0,
      icon: Calendar,
      color: 'bg-green-500',
      subtitle: 'Facturas del mes',
    },
    {
      title: 'Valor Total',
      value: NumberService.formatCurrency(stats?.valor_total_mes || 0),
      icon: DollarSign,
      color: 'bg-purple-500',
      subtitle: 'Acumulado mensual',
    },
  ];

  const quickActions = [
    {
      title: 'Crear Factura',
      description: 'Registrar una nueva factura',
      icon: Plus,
      onClick: () => navigate('/facturas'),
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      title: 'Cargar Soportes',
      description: 'Subir documentos de soporte',
      icon: Upload,
      onClick: () => navigate('/soportes'),
      color: 'bg-green-500 hover:bg-green-600',
    },
  ];

  const estadosFactura = [
    { estado: 'Pendiente', count: 2, color: 'bg-yellow-100 text-yellow-800' },
    { estado: 'Aprobada', count: 5, color: 'bg-green-100 text-green-800' },
    { estado: 'Rechazada', count: 1, color: 'bg-red-100 text-red-800' },
  ];

  return (
    <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mi Área de Trabajo</h1>
          <p className="text-gray-600">Gestiona tus facturas y documentos</p>
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={action.onClick}
                className={`${action.color} p-6 rounded-lg text-white transition-all transform hover:scale-105 text-left`}
              >
                <div className="flex items-center space-x-4">
                  <Icon className="h-8 w-8" />
                  <div>
                    <h4 className="font-semibold text-lg">{action.title}</h4>
                    <p className="text-sm text-white/80">{action.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Facturas recientes */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Mis Facturas Recientes</h3>
            <button 
              onClick={() => navigate('/facturas')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Ver todas →
            </button>
          </div>
          
          {facturasLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : recentFacturas.length > 0 ? (
            <div className="space-y-3">
              {recentFacturas.map((factura) => (
                <div 
                  key={factura.id} 
                  className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer"
                  onClick={() => navigate(`/facturas`)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <p className="font-semibold text-gray-900">{factura.numero_factura}</p>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{factura.proveedor}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {DateService.formatDate(factura.fecha_factura)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-lg">
                        {NumberService.formatCurrency(factura.valor_total)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">No has creado ninguna factura aún</p>
              <button 
                onClick={() => navigate('/facturas')}
                className="btn btn-primary"
              >
                Crear mi Primera Factura
              </button>
            </div>
          )}
        </div>

        {/* Estado de facturas */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Estados</h3>
          <div className="space-y-3">
            {estadosFactura.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">{item.estado}</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${item.color}`}>
                  {item.count}
                </span>
              </div>
            ))}
          </div>
          
          {/* Botón crear factura */}
          <button
            onClick={() => navigate('/facturas')}
            className="mt-6 w-full btn btn-primary flex items-center justify-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Nueva Factura</span>
          </button>
        </div>
      </div>

      {/* Guía rápida */}
      <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
        <div className="flex items-start space-x-4">
          <div className="bg-blue-500 p-3 rounded-lg">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">¿Cómo crear una factura?</h4>
            <ol className="text-sm text-gray-600 space-y-1 ml-4 list-decimal">
              <li>Haz clic en "Crear Factura" o ve a la sección de Facturas</li>
              <li>Completa los datos requeridos (número, proveedor, concepto, etc.)</li>
              <li>Asocia la factura a una Entidad (EPS) y un Ámbito de atención</li>
              <li>Adjunta el archivo PDF de la factura (opcional)</li>
              <li>Guarda y verifica que quede registrada</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}




