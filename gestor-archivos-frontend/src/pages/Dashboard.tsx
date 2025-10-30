import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { DashboardAdmin } from './DashboardAdmin';
import { DashboardUsuario } from './DashboardUsuario';

export function Dashboard() {
  const { user } = useAuth();
  
  // Mostrar dashboard diferente según el rol
  if (user?.rol === 'admin') {
    return <DashboardAdmin />;
  }
  
  // Dashboard para usuarios regulares
  return <DashboardUsuario />;
}
