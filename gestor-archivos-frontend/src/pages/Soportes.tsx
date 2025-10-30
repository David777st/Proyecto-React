import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { useModal, useFilters } from '../hooks/useUtils';
import { DataTable } from '../components/DataTable';
import { FormModal, AlertModal } from '../components/Modal';
import { useForm } from '../hooks/useUtils';
import { 
  Plus, 
  Search, 
  FolderOpen,
  FileText,
  Calendar
} from 'lucide-react';
import { Soporte, SoporteForm, TableColumn } from '../types';
import { ValidationService, DateService } from '../services/utils';

export function Soportes() {
  const { useSoportes, useCreateSoporte, useUpdateSoporte, useDeleteSoporte } = useApi();
  const { openModal, closeModal, isOpen } = useModal();
  const [selectedSoporte, setSelectedSoporte] = useState<Soporte | null>(null);
  const [deleteSoporte, setDeleteSoporte] = useState<Soporte | null>(null);
  
  const { filters, updateFilter, clearFilters } = useFilters({
    search: '',
  });

  const { data: soportes, isLoading } = useSoportes();
  
  const createSoporteMutation = useCreateSoporte();
  const updateSoporteMutation = useUpdateSoporte();
  const deleteSoporteMutation = useDeleteSoporte();

  // Filtrar soportes localmente
  const filteredSoportes = Array.isArray(soportes) ? soportes.filter(soporte =>
    soporte.nombre.toLowerCase().includes((filters.search || '').toLowerCase())
  ) : [];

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
    estado: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El estado es requerido';
      }
      return null;
    },
  };

  const { values, errors, setValue, setFieldTouched, validateForm, resetForm } = useForm<SoporteForm>(
    {
      nombre: '',
      estado: 'PENDIENTE',
    },
    validationRules
  );

  const columns: TableColumn<Soporte>[] = [
    {
      key: 'nombre',
      label: 'Nombre',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <FolderOpen className="w-4 h-4 text-gray-400" />
          <span className="font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (value) => (
        <span className={
          value === 'APROBADO' ? 'text-green-700 font-medium' :
          value === 'RECHAZADO' ? 'text-red-700 font-medium' : 'text-yellow-700 font-medium'
        }>{value}</span>
      ),
    },
    {
      key: 'fecha_subida',
      label: 'Fecha de Subida',
      sortable: true,
      render: (value) => DateService.formatDate(value),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_, item) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditSoporte(item)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteSoporte(item)}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ];

  const handleCreateSoporte = () => {
    setSelectedSoporte(null);
    resetForm();
    openModal();
  };

  const handleEditSoporte = (soporte: Soporte) => {
    setSelectedSoporte(soporte);
    setValue('nombre', soporte.nombre);
    setValue('estado', soporte.estado);
    openModal();
  };

  const handleDeleteSoporte = (soporte: Soporte) => {
    setDeleteSoporte(soporte);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    console.log('DEBUG: Enviando valores:', values);
    

    try {
      if (selectedSoporte) {
        await updateSoporteMutation.mutateAsync({ id: selectedSoporte.id, soporte: values });
      } else {
        await createSoporteMutation.mutateAsync(values);
      }
      closeModal();
    } catch (error) {
      // El error ya se maneja en el hook
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteSoporte) return;
    
    try {
      await deleteSoporteMutation.mutateAsync(deleteSoporte.id);
      setDeleteSoporte(null);
    } catch (error) {
      // El error ya se maneja en el hook
    }
  };

  return (
    <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Soportes</h1>
          <p className="text-gray-600">Gestiona los tipos de soporte documental</p>
        </div>
        <button
          onClick={handleCreateSoporte}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Soporte</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar por nombre..."
                value={filters.search || ''}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
          <button
            onClick={clearFilters}
            className="btn btn-secondary"
          >
            Limpiar
          </button>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FolderOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Soportes</p>
              <p className="text-2xl font-bold text-gray-900">{Array.isArray(soportes) ? soportes.length : 0}</p>
            </div>
          </div>
        </div>

        {/* Tarjeta extra eliminada: solo se usa nombre/estado */}

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Creados Este Mes</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(soportes) ? soportes.filter(s => {
                  const fechaCreacion = new Date(s.fecha_subida);
                  const ahora = new Date();
                  return fechaCreacion.getMonth() === ahora.getMonth() && 
                         fechaCreacion.getFullYear() === ahora.getFullYear();
                }).length : 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de soportes */}
      <DataTable
        data={filteredSoportes}
        columns={columns}
        loading={isLoading}
        onRowClick={handleEditSoporte}
      />

      {/* Modal de formulario */}
      <FormModal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedSoporte ? 'Editar Soporte' : 'Nuevo Soporte'}
        onSubmit={handleSubmitForm}
        loading={createSoporteMutation.isLoading || updateSoporteMutation.isLoading}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre *
            </label>
            <input
              type="text"
              value={values.nombre}
              onChange={(e) => setValue('nombre', e.target.value)}
              onBlur={() => setFieldTouched('nombre')}
              className={`input ${errors.nombre ? 'border-red-500' : ''}`}
              placeholder="Ej: Factura, Recibo, Contrato"
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado *
            </label>
            <select
              value={values.estado}
              onChange={(e) => setValue('estado', e.target.value)}
              onBlur={() => setFieldTouched('estado')}
              className={`input ${errors.estado ? 'border-red-500' : ''}`}
            >
              <option value="PENDIENTE">PENDIENTE</option>
              <option value="APROBADO">APROBADO</option>
              <option value="RECHAZADO">RECHAZADO</option>
            </select>
            {errors.estado && (
              <p className="mt-1 text-sm text-red-600">{errors.estado}</p>
            )}
          </div>
        </div>
      </FormModal>

      {/* Modal de confirmación de eliminación */}
      <AlertModal
        isOpen={!!deleteSoporte}
        onClose={() => setDeleteSoporte(null)}
        title="Eliminar Soporte"
        type="error"
        message={`¿Estás seguro de que quieres eliminar el soporte "${deleteSoporte?.nombre}"? Esta acción no se puede deshacer.`}
        onConfirm={handleConfirmDelete}
        confirmText="Eliminar"
        cancelText="Cancelar"
      />
    </div>
  );
}
