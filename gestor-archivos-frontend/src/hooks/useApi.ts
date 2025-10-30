import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiService } from '../services/api';
import { 
  Usuario, 
  Factura, 
  Soporte, 
  Archivo, 
  UsuarioForm, 
  FacturaForm, 
  SoporteForm,
  PaginatedResponse,
  FacturaFilters,
  UsuarioFilters,
  DashboardStats,
  EPS,
  Ambito,
  TipoSoporte,
  EPSForm,
  AmbitoForm,
  TipoSoporteForm
} from '../types';
import toast from 'react-hot-toast';

// Hook para manejo de datos con React Query
export function useApi() {
  const queryClient = useQueryClient();

  // Queries para usuarios
  const useUsuarios = (filters?: UsuarioFilters) => {
    return useQuery(
      ['usuarios', filters],
      () => apiService.getUsuarios(filters),
      {
        staleTime: 5 * 60 * 1000, // 5 minutos
        cacheTime: 10 * 60 * 1000, // 10 minutos
      }
    );
  };

  const useUsuario = (id: number) => {
    return useQuery(
      ['usuario', id],
      () => apiService.getUsuario(id),
      {
        enabled: !!id,
      }
    );
  };

  // Queries para facturas
  const useFacturas = (filters?: FacturaFilters) => {
    return useQuery(
      ['facturas', filters],
      () => apiService.getFacturas(filters),
      {
        staleTime: 2 * 60 * 1000, // 2 minutos
        cacheTime: 5 * 60 * 1000, // 5 minutos
      }
    );
  };

  const useFactura = (id: number) => {
    return useQuery(
      ['factura', id],
      () => apiService.getFactura(id),
      {
        enabled: !!id,
      }
    );
  };

  // Queries para soportes
  const useSoportes = () => {
    return useQuery(
      ['soportes'],
      () => apiService.getSoportes(),
      {
        staleTime: 10 * 60 * 1000, // 10 minutos
        cacheTime: 30 * 60 * 1000, // 30 minutos
      }
    );
  };

  const useSoporte = (id: number) => {
    return useQuery(
      ['soporte', id],
      () => apiService.getSoporte(id),
      {
        enabled: !!id,
      }
    );
  };

  // Queries para archivos
  const useArchivos = (facturaId?: number, soporteId?: number) => {
    return useQuery(
      ['archivos', facturaId, soporteId],
      () => apiService.getArchivos(facturaId, soporteId),
      {
        enabled: !!(facturaId || soporteId),
      }
    );
  };

  // Query para estadísticas del dashboard
  const useDashboardStats = () => {
    return useQuery(
      ['dashboard-stats'],
      () => apiService.getDashboardStats(),
      {
        staleTime: 1 * 60 * 1000, // 1 minuto
        cacheTime: 5 * 60 * 1000, // 5 minutos
      }
    );
  };

  // Mutations para usuarios
  const useCreateUsuario = () => {
    return useMutation(
      (usuario: UsuarioForm) => apiService.createUsuario(usuario),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['usuarios']);
          toast.success('Usuario creado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al crear usuario';
          toast.error(message);
        },
      }
    );
  };

  const useUpdateUsuario = () => {
    return useMutation(
      ({ id, usuario }: { id: number; usuario: UsuarioForm }) =>
        apiService.updateUsuario(id, usuario),
      {
        onSuccess: (_, { id }) => {
          queryClient.invalidateQueries(['usuarios']);
          queryClient.invalidateQueries(['usuario', id]);
          toast.success('Usuario actualizado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al actualizar usuario';
          toast.error(message);
        },
      }
    );
  };

  const useDeleteUsuario = () => {
    return useMutation(
      (id: number) => apiService.deleteUsuario(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['usuarios']);
          toast.success('Usuario eliminado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al eliminar usuario';
          toast.error(message);
        },
      }
    );
  };

  // Mutations para facturas
  const useCreateFactura = () => {
    return useMutation(
      (factura: FacturaForm) => apiService.createFactura(factura),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['facturas']);
          toast.success('Factura creada correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al crear factura';
          toast.error(message);
        },
      }
    );
  };

  const useUpdateFactura = () => {
    return useMutation(
      ({ id, factura }: { id: number; factura: FacturaForm }) =>
        apiService.updateFactura(id, factura),
      {
        onSuccess: (_, { id }) => {
          queryClient.invalidateQueries(['facturas']);
          queryClient.invalidateQueries(['factura', id]);
          toast.success('Factura actualizada correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al actualizar factura';
          toast.error(message);
        },
      }
    );
  };

  const useDeleteFactura = () => {
    return useMutation(
      (id: number) => apiService.deleteFactura(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['facturas']);
          toast.success('Factura eliminada correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al eliminar factura';
          toast.error(message);
        },
      }
    );
  };

  // Mutations para soportes
  const useCreateSoporte = () => {
    return useMutation(
      (soporte: SoporteForm) => apiService.createSoporte(soporte),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['soportes']);
          toast.success('Soporte creado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al crear soporte';
          toast.error(message);
        },
      }
    );
  };

  const useUpdateSoporte = () => {
    return useMutation(
      ({ id, soporte }: { id: number; soporte: SoporteForm }) =>
        apiService.updateSoporte(id, soporte),
      {
        onSuccess: (_, { id }) => {
          queryClient.invalidateQueries(['soportes']);
          queryClient.invalidateQueries(['soporte', id]);
          toast.success('Soporte actualizado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al actualizar soporte';
          toast.error(message);
        },
      }
    );
  };

  const useDeleteSoporte = () => {
    return useMutation(
      (id: number) => apiService.deleteSoporte(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['soportes']);
          toast.success('Soporte eliminado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al eliminar soporte';
          toast.error(message);
        },
      }
    );
  };

  // Mutations para archivos
  const useUploadArchivo = () => {
    return useMutation(
      ({ file, facturaId, soporteId }: { file: File; facturaId?: number; soporteId?: number }) =>
        apiService.uploadArchivo(file, facturaId, soporteId),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['archivos']);
          toast.success('Archivo subido correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al subir archivo';
          toast.error(message);
        },
      }
    );
  };

  const useDeleteArchivo = () => {
    return useMutation(
      (id: number) => apiService.deleteArchivo(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['archivos']);
          toast.success('Archivo eliminado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al eliminar archivo';
          toast.error(message);
        },
      }
    );
  };

  // Queries para configuración - EPS
  const useEPS = () => {
    return useQuery(
      ['eps'],
      () => apiService.getEPS(),
      {
        staleTime: 0, // Siempre considerar datos como obsoletos
        cacheTime: 5 * 60 * 1000, // 5 minutos
      }
    );
  };

  // Mutations para EPS
  const useCreateEPS = () => {
    return useMutation(
      (eps: EPSForm) => apiService.createEPS(eps),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['eps']);
          queryClient.refetchQueries(['eps']);
          toast.success('EPS creada correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al crear EPS';
          toast.error(message);
        },
      }
    );
  };

  const useUpdateEPS = () => {
    return useMutation(
      ({ id, eps }: { id: number; eps: EPSForm }) =>
        apiService.updateEPS(id, eps),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['eps']);
          toast.success('EPS actualizada correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al actualizar EPS';
          toast.error(message);
        },
      }
    );
  };

  const useDeleteEPS = () => {
    return useMutation(
      (id: number) => apiService.deleteEPS(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['eps']);
          toast.success('EPS eliminada correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al eliminar EPS';
          toast.error(message);
        },
      }
    );
  };

  // Queries para configuración - Ámbitos
  const useAmbitos = () => {
    return useQuery(
      ['ambitos'],
      () => apiService.getAmbitos(),
      {
        staleTime: 0, // Siempre considerar datos como obsoletos
        cacheTime: 5 * 60 * 1000, // 5 minutos
      }
    );
  };

  // Mutations para Ámbitos
  const useCreateAmbito = () => {
    return useMutation(
      (ambito: AmbitoForm) => apiService.createAmbito(ambito),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['ambitos']);
          queryClient.refetchQueries(['ambitos']);
          toast.success('Ámbito creado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al crear ámbito';
          toast.error(message);
        },
      }
    );
  };

  const useUpdateAmbito = () => {
    return useMutation(
      ({ id, ambito }: { id: number; ambito: AmbitoForm }) =>
        apiService.updateAmbito(id, ambito),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['ambitos']);
          queryClient.refetchQueries(['ambitos']);
          toast.success('Ámbito actualizado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al actualizar ámbito';
          toast.error(message);
        },
      }
    );
  };

  const useDeleteAmbito = () => {
    return useMutation(
      (id: number) => apiService.deleteAmbito(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['ambitos']);
          queryClient.refetchQueries(['ambitos']);
          toast.success('Ámbito eliminado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al eliminar ámbito';
          toast.error(message);
        },
      }
    );
  };

  // Queries para configuración - Tipos de Soporte
  const useTiposSoporte = () => {
    return useQuery(
      ['tipos-soporte'],
      () => apiService.getTiposSoporte(),
      {
        staleTime: 10 * 60 * 1000, // 10 minutos
        cacheTime: 30 * 60 * 1000, // 30 minutos
      }
    );
  };

  // Mutations para Tipos de Soporte
  const useCreateTipoSoporte = () => {
    return useMutation(
      (tipo: TipoSoporteForm) => apiService.createTipoSoporte(tipo),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['tipos-soporte']);
          queryClient.invalidateQueries(['soportes']); // También invalidar soportes
          toast.success('Tipo de soporte creado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al crear tipo de soporte';
          toast.error(message);
        },
      }
    );
  };

  const useUpdateTipoSoporte = () => {
    return useMutation(
      ({ id, tipo }: { id: number; tipo: TipoSoporteForm }) =>
        apiService.updateTipoSoporte(id, tipo),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['tipos-soporte']);
          queryClient.invalidateQueries(['soportes']); // También invalidar soportes
          toast.success('Tipo de soporte actualizado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al actualizar tipo de soporte';
          toast.error(message);
        },
      }
    );
  };

  const useDeleteTipoSoporte = () => {
    return useMutation(
      (id: number) => apiService.deleteTipoSoporte(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['tipos-soporte']);
          queryClient.invalidateQueries(['soportes']); // También invalidar soportes
          toast.success('Tipo de soporte eliminado correctamente');
        },
        onError: (error: any) => {
          const message = error.response?.data?.detail || 'Error al eliminar tipo de soporte';
          toast.error(message);
        },
      }
    );
  };

  return {
    // Queries
    useUsuarios,
    useUsuario,
    useFacturas,
    useFactura,
    useSoportes,
    useSoporte,
    useArchivos,
    useDashboardStats,
    
    // Mutations
    useCreateUsuario,
    useUpdateUsuario,
    useDeleteUsuario,
    useCreateFactura,
    useUpdateFactura,
    useDeleteFactura,
    useCreateSoporte,
    useUpdateSoporte,
    useDeleteSoporte,
    useUploadArchivo,
    useDeleteArchivo,
    
    // Configuración - EPS
    useEPS,
    useCreateEPS,
    useUpdateEPS,
    useDeleteEPS,
    
    // Configuración - Ámbitos
    useAmbitos,
    useCreateAmbito,
    useUpdateAmbito,
    useDeleteAmbito,
    
    // Configuración - Tipos de Soporte
    useTiposSoporte,
    useCreateTipoSoporte,
    useUpdateTipoSoporte,
    useDeleteTipoSoporte,
  };
}
