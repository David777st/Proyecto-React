import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { useModal, useFilters } from '../hooks/useUtils';
import { DataTable } from '../components/DataTable';
import { Modal, FormModal, AlertModal } from '../components/Modal';
import { useForm } from '../hooks/useUtils';
import { 
  Plus, 
  Search, 
  Building2,
  Target,
  FileText,
  Settings,
  Edit,
  Trash2
} from 'lucide-react';
import { EPS, Ambito, TipoSoporte, EPSForm, AmbitoForm, TipoSoporteForm, TableColumn } from '../types';
import { ValidationService } from '../services/utils';

export function Configuracion() {
  const { 
    useEPS, useCreateEPS, useUpdateEPS, useDeleteEPS,
    useAmbitos, useCreateAmbito, useUpdateAmbito, useDeleteAmbito,
    useTiposSoporte, useCreateTipoSoporte, useUpdateTipoSoporte, useDeleteTipoSoporte
  } = useApi();
  
  const { openModal, closeModal, isOpen } = useModal();
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [deleteItem, setDeleteItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'eps' | 'ambitos' | 'tipos'>('eps');
  
  const { filters, updateFilter, clearFilters } = useFilters({
    search: '',
  });

  // Queries
  const { data: eps, isLoading: epsLoading } = useEPS();
  const { data: ambitos, isLoading: ambitosLoading } = useAmbitos();
  const { data: tiposSoporte, isLoading: tiposLoading } = useTiposSoporte();

  // Mutations
  const createEPSMutation = useCreateEPS();
  const updateEPSMutation = useUpdateEPS();
  const deleteEPSMutation = useDeleteEPS();

  const createAmbitoMutation = useCreateAmbito();
  const updateAmbitoMutation = useUpdateAmbito();
  const deleteAmbitoMutation = useDeleteAmbito();

  const createTipoMutation = useCreateTipoSoporte();
  const updateTipoMutation = useUpdateTipoSoporte();
  const deleteTipoMutation = useDeleteTipoSoporte();

  // Filtrar datos localmente
  const filteredEPS = Array.isArray(eps) ? eps.filter(item =>
    item.nombre.toLowerCase().includes((filters.search || '').toLowerCase())
  ) : [];

  const filteredAmbitos = Array.isArray(ambitos) ? ambitos.filter(item =>
    item.nombre.toLowerCase().includes((filters.search || '').toLowerCase())
  ) : [];

  const filteredTipos = Array.isArray(tiposSoporte) ? tiposSoporte.filter(item =>
    item.nombre.toLowerCase().includes((filters.search || '').toLowerCase())
  ) : [];

  // Validaciones
  const validationRules = {
    nombre: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El nombre es requerido';
      }
      if (!ValidationService.validateMinLength(value, 2)) {
        return 'El nombre debe tener al menos 2 caracteres';
      }
      return null;
    },
  };

  const { values, errors, setValue, setFieldTouched, validateForm, resetForm } = 
    useForm({
      nombre: '',
      ruta_url: '',
      estado: 1
    }, validationRules);

  // Columnas para las tablas
  const epsColumns: TableColumn<EPS>[] = [
    { key: 'nombre', label: 'Nombre', sortable: true },
    { key: 'ruta_url', label: 'URL', sortable: false },
    { 
      key: 'actions' as keyof EPS, 
      label: 'Acciones', 
      sortable: false,
      render: (item: EPS) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleEdit(item)}
            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
            title="Editar"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(item)}
            className="p-1 text-red-600 hover:bg-red-100 rounded"
            title="Eliminar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const ambitosColumns: TableColumn<Ambito>[] = [
    { key: 'nombre', label: 'Nombre', sortable: true },
    { 
      key: 'estado', 
      label: 'Estado', 
      sortable: true,
      render: (item: Ambito) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          item.estado === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {item.estado === 1 ? 'Activo' : 'Inactivo'}
        </span>
      )
    },
    { 
      key: 'actions' as keyof Ambito, 
      label: 'Acciones', 
      sortable: false,
      render: (item: Ambito) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleEdit(item)}
            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
            title="Editar"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(item)}
            className="p-1 text-red-600 hover:bg-red-100 rounded"
            title="Eliminar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const tiposColumns: TableColumn<TipoSoporte>[] = [
    { key: 'nombre', label: 'Nombre', sortable: true },
    { 
      key: 'estado', 
      label: 'Estado', 
      sortable: true,
      render: (item: TipoSoporte) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          item.estado === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {item.estado === 1 ? 'Activo' : 'Inactivo'}
        </span>
      )
    },
    { 
      key: 'actions' as keyof TipoSoporte, 
      label: 'Acciones', 
      sortable: false,
      render: (item: TipoSoporte) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleEdit(item)}
            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
            title="Editar"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(item)}
            className="p-1 text-red-600 hover:bg-red-100 rounded"
            title="Eliminar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  // Handlers
  const handleCreate = () => {
    resetForm();
    setSelectedItem(null);
    openModal();
  };

  const handleEdit = (item: any) => {
    setValue('nombre', item.nombre);
    if (item.ruta_url) setValue('ruta_url', item.ruta_url);
    if (item.estado !== undefined) setValue('estado', item.estado);
    setSelectedItem(item);
    openModal();
  };

  const handleDelete = (item: any) => {
    setDeleteItem(item);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const data = {
        nombre: values.nombre,
        ruta_url: values.ruta_url,
        estado: values.estado
      };

      if (selectedItem) {
        // Actualizar
        if (activeTab === 'eps') {
          await updateEPSMutation.mutateAsync({ id: selectedItem.id, eps: data as EPSForm });
        } else if (activeTab === 'ambitos') {
          await updateAmbitoMutation.mutateAsync({ id: selectedItem.id, ambito: data as AmbitoForm });
        } else if (activeTab === 'tipos') {
          await updateTipoMutation.mutateAsync({ id: selectedItem.id, tipo: data as TipoSoporteForm });
        }
      } else {
        // Crear
        if (activeTab === 'eps') {
          await createEPSMutation.mutateAsync(data as EPSForm);
        } else if (activeTab === 'ambitos') {
          await createAmbitoMutation.mutateAsync(data as AmbitoForm);
        } else if (activeTab === 'tipos') {
          await createTipoMutation.mutateAsync(data as TipoSoporteForm);
        }
      }

      closeModal();
      resetForm();
    } catch (error) {
      console.error('Error al guardar:', error);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteItem) return;

    try {
      if (activeTab === 'eps') {
        await deleteEPSMutation.mutateAsync(deleteItem.id);
      } else if (activeTab === 'ambitos') {
        await deleteAmbitoMutation.mutateAsync(deleteItem.id);
      } else if (activeTab === 'tipos') {
        await deleteTipoMutation.mutateAsync(deleteItem.id);
      }

      setDeleteItem(null);
    } catch (error) {
      console.error('Error al eliminar:', error);
    }
  };

  const getCurrentData = (): any[] => {
    switch (activeTab) {
      case 'eps': return filteredEPS;
      case 'ambitos': return filteredAmbitos;
      case 'tipos': return filteredTipos;
      default: return [];
    }
  };

  const getCurrentColumns = (): TableColumn<any>[] => {
    switch (activeTab) {
      case 'eps': return epsColumns;
      case 'ambitos': return ambitosColumns;
      case 'tipos': return tiposColumns;
      default: return [];
    }
  };

  const isLoading = epsLoading || ambitosLoading || tiposLoading;

  return (
    <div className="p-6 pt-10">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-2">
          <Settings className="w-8 h-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Configuración del Sistema</h1>
        </div>
        <p className="text-gray-600">
          Gestiona las configuraciones básicas del sistema: EPS, Ámbitos y Tipos de Soporte
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('eps')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'eps'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Building2 className="w-4 h-4 inline mr-2" />
              EPS / Entidades
            </button>
            <button
              onClick={() => setActiveTab('ambitos')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'ambitos'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Target className="w-4 h-4 inline mr-2" />
              Ámbitos
            </button>
            <button
              onClick={() => setActiveTab('tipos')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'tipos'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              Tipos de Soporte
            </button>
          </nav>
        </div>
      </div>

      {/* Filtros y acciones */}
      <div className="mb-6 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          {filters.search && (
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        <button
          onClick={handleCreate}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar {activeTab === 'eps' ? 'EPS' : activeTab === 'ambitos' ? 'Ámbito' : 'Tipo'}</span>
        </button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total EPS</p>
              <p className="text-2xl font-bold text-gray-900">{eps?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Ámbitos</p>
              <p className="text-2xl font-bold text-gray-900">{ambitos?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tipos</p>
              <p className="text-2xl font-bold text-gray-900">{tiposSoporte?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <DataTable
        data={getCurrentData()}
        columns={getCurrentColumns()}
        loading={isLoading}
      />

      {/* Modal de formulario */}
      <FormModal
        isOpen={isOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        title={selectedItem ? 'Editar' : 'Crear'}
        submitText={selectedItem ? 'Actualizar' : 'Crear'}
        loading={createEPSMutation.isLoading || updateEPSMutation.isLoading || 
                  createAmbitoMutation.isLoading || updateAmbitoMutation.isLoading ||
                  createTipoMutation.isLoading || updateTipoMutation.isLoading}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              value={values.nombre}
              onChange={(e) => setValue('nombre', e.target.value)}
              onBlur={() => setFieldTouched('nombre')}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.nombre ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ingrese el nombre"
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>
            )}
          </div>

          {/* Campo de Tipo de EPS eliminado */}

          {activeTab === 'eps' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                URL del sitio web
              </label>
              <input
                type="url"
                value={values.ruta_url}
                onChange={(e) => setValue('ruta_url', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://ejemplo.com"
              />
            </div>
          )}

          {(activeTab === 'ambitos' || activeTab === 'tipos') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                value={values.estado}
                onChange={(e) => setValue('estado', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </select>
            </div>
          )}
        </div>
      </FormModal>

      {/* Modal de confirmación de eliminación */}
      <AlertModal
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminación"
        message={`¿Estás seguro de que deseas eliminar "${deleteItem?.nombre}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        type="error"
      />
    </div>
  );
}
