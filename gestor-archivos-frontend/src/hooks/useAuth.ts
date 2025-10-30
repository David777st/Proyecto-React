import React, { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { Usuario, LoginForm, AuthContextType } from '../types';
import toast from 'react-hot-toast';

// Contexto de autenticación
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider de autenticación
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Verificar token al cargar la aplicación
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      
      // Verificar si el token sigue siendo válido
      apiService.getCurrentUser()
        .then((currentUser) => {
          setUser(currentUser);
          localStorage.setItem('user', JSON.stringify(currentUser));
        })
        .catch(() => {
          // Token inválido, limpiar datos
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      console.log('🔐 useAuth.login - Iniciando proceso de login');
      console.log('📧 Email recibido:', email);
      console.log('🔑 Password recibido:', password ? '***' + password.slice(-3) : 'vacío');
      
      setIsLoading(true);
      const response = await apiService.login({ email, password });
      
      console.log('✅ useAuth.login - Respuesta recibida del API');
      console.log('👤 Usuario:', response.user.nombre);
      console.log('🎫 Token:', response.access_token.substring(0, 20) + '...');
      
      setToken(response.access_token);
      setUser(response.user);
      
      localStorage.setItem('token', response.access_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      toast.success(`Bienvenido, ${response.user.nombre}!`);
      navigate('/dashboard');
    } catch (error: any) {
      console.error('❌ useAuth.login - Error capturado:', error);
      const message = error.message || error.response?.data?.detail || 'Error al iniciar sesión';
      console.error('💬 Mensaje de error:', message);
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
      toast.success('Sesión cerrada correctamente');
    }
  };

  const isAuthenticated = !!token && !!user;

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isAuthenticated,
    isLoading,
  };

  return React.createElement(
    AuthContext.Provider,
    { value },
    children
  );
}

// Hook para usar el contexto de autenticación
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}