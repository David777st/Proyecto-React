import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginFormComponent } from '../components/LoginForm';
import { FileText, Users, FolderOpen, TrendingUp } from 'lucide-react';

export function Login() {
  const { login, isLoading, isAuthenticated } = useAuth();

  // Si ya está autenticado, redirigir al dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (credentials: { email: string; password: string }) => {
    try {
      await login(credentials.email, credentials.password);
    } catch (error) {
      // El error ya se maneja en el hook useAuth
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-primary-600 rounded-lg flex items-center justify-center">
            <FileText className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Gestor de Archivos
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Inicia sesión para acceder al sistema
          </p>
        </div>

        {/* Formulario de login */}
        <div className="card">
          <LoginFormComponent onSubmit={handleLogin} loading={isLoading} />
        </div>

        {/* Información adicional */}
        <div className="text-center">
          <div className="grid grid-cols-3 gap-4 text-xs text-gray-500">
            <div className="flex flex-col items-center">
              <Users className="h-6 w-6 mb-1" />
              <span>Gestión de Usuarios</span>
            </div>
            <div className="flex flex-col items-center">
              <FileText className="h-6 w-6 mb-1" />
              <span>Control de Facturas</span>
            </div>
            <div className="flex flex-col items-center">
              <FolderOpen className="h-6 w-6 mb-1" />
              <span>Archivos Digitales</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400">
          <p>Sistema de gestión documental empresarial</p>
          <p className="mt-1">© 2024 Gestor de Archivos</p>
        </div>
      </div>
    </div>
  );
}
