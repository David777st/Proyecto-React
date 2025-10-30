import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './hooks/useAuth';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Facturas } from './pages/Facturas';
import { Soportes } from './pages/Soportes';
import { Configuracion } from './pages/Configuracion';
import { Usuarios } from './pages/Usuarios';
import EPS from './pages/EPS';
import Ambitos from './pages/Ambitos';

// Configuración de React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutos
    },
    mutations: {
      retry: 1,
    },
  },
});

// Componente para rutas protegidas
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

// Componente para rutas públicas (solo accesibles sin autenticación)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  return !token ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <div className="App">
            <Routes>
              {/* Rutas públicas */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />

              {/* Rutas protegidas */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Navigate to="/dashboard" replace />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Dashboard />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/facturas"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Facturas />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/soportes"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Soportes />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/usuarios"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Usuarios />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/configuracion"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Configuracion />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/eps"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <EPS />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/ambitos"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Ambitos />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              {/* Ruta 404 */}
              <Route
                path="*"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <div className="min-h-screen flex items-center justify-center">
                        <div className="text-center">
                          <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                          <p className="text-gray-600 mb-8">Página no encontrada</p>
                          <a href="/dashboard" className="btn btn-primary">
                            Volver al Dashboard
                          </a>
                        </div>
                      </div>
                    </Layout>
                  </ProtectedRoute>
                }
              />
            </Routes>

            {/* Toast notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#10B981',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#EF4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
