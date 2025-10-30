import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, FileText, Target, Calendar } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import { FormModal, AlertModal } from '../components/Modal';
import { useApi } from '../hooks/useApi';
import { useForm } from '../hooks/useUtils';
import { ValidationService } from '../services/utils';
import { Ambito, AmbitoForm } from '../types';

export default function AmbitosPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedAmbito, setSelectedAmbito] = useState<Ambito | null>(null);
  const [deleteAmbito, setDeleteAmbito] = useState<Ambito | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: ambitos, isLoading, error, refetch } = useApi().useAmbitos();
  const createAmbitoMutation = useApi().useCreateAmbito();
  const updateAmbitoMutation = useApi().useUpdateAmbito();
  const deleteAmbitoMutation = useApi().useDeleteAmbito();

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
    estado: (value: number) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El estado es requerido';
      }
      return null;
    },
  };

  const { values, errors, setValue, setFieldTouched, validateForm, resetForm } = useForm<AmbitoForm>(
    {
      nombre: '',
      estado: 1,
    },
    validationRules
  );

  const filteredAmbitos = Array.isArray(ambitos) ? ambitos.filter(ambito => 
    ambito.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  const columns = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'estado', label: 'Estado', render: (value: number) => value === 1 ? 'Activo' : 'Inactivo' },
    { key: 'fecha_creacion', label: 'Fecha Creación', render: (value: string) => new Date(value).toLocaleDateString() },
    { 
      key: 'actions', 
      label: 'Acciones', 
      render: (value: any, row: Ambito) => (
        <div className="flex space-x-2">
          <button
            onClick={() => openModal(row)}
            className="text-blue-600 hover:text-blue-800"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleteAmbito(row)}
            className="text-red-600 hover:text-red-800"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    },
  ];

  const openModal = (ambito?: Ambito) => {
    if (ambito) {
      setSelectedAmbito(ambito);
      setValue('nombre', ambito.nombre);
      setValue('estado', ambito.estado);
    } else {
      setSelectedAmbito(null);
      resetForm();
    }
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setSelectedAmbito(null);
    resetForm();
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const ambitoData: AmbitoForm = {
      nombre: values.nombre,
      estado: values.estado,
    };

    if (selectedAmbito) {
      updateAmbitoMutation.mutate({ id: selectedAmbito.id, ambito: ambitoData }, {
        onSuccess: () => { closeModal(); refetch(); }
      });
    } else {
      createAmbitoMutation.mutate(ambitoData, {
        onSuccess: () => { closeModal(); refetch(); }
      });
    }
  };

  const handleConfirmDelete = () => {
    if (deleteAmbito) {
      deleteAmbitoMutation.mutate(deleteAmbito.id, {
        onSuccess: () => { setDeleteAmbito(null); refetch(); }
      });
    }
  };

  if (isLoading) return <div className="flex justify-center items-center h-64">Cargando...</div>;
  if (error) return <div className="text-red-600 text-center">Error al cargar los datos</div>;

  return (
    <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ámbitos de Atención</h1>
          <p className="text-gray-600">Gestiona los ámbitos de atención del sistema</p>
        </div>
        <button
          onClick={() => openModal()}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Ámbito</span>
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
                placeholder="Buscar ámbitos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Ámbitos</p>
              <p className="text-2xl font-bold text-gray-900">{Array.isArray(ambitos) ? ambitos.length : 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Activos</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(ambitos) ? ambitos.filter(a => a.estado === 1).length : 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Creados Este Mes</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(ambitos) ? ambitos.filter(a => {
                  const fechaCreacion = new Date(a.fecha_creacion);
                  const ahora = new Date();
                  return fechaCreacion.getMonth() === ahora.getMonth() && 
                         fechaCreacion.getFullYear() === ahora.getFullYear();
                }).length : 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="card">
        <DataTable
          data={filteredAmbitos}
          columns={columns}
          loading={isLoading}
        />
      </div>

      {/* Modal de formulario */}
      <FormModal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedAmbito ? 'Editar Ámbito' : 'Nuevo Ámbito'}
        onSubmit={handleSubmitForm}
        loading={createAmbitoMutation.isLoading || updateAmbitoMutation.isLoading}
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
              placeholder="Ej: Medicina General, Especialidades"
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
              onChange={(e) => setValue('estado', parseInt(e.target.value))}
              onBlur={() => setFieldTouched('estado')}
              className={`input ${errors.estado ? 'border-red-500' : ''}`}
            >
              <option value={1}>Activo</option>
              <option value={0}>Inactivo</option>
            </select>
            {errors.estado && (
              <p className="mt-1 text-sm text-red-600">{errors.estado}</p>
            )}
          </div>
        </div>
      </FormModal>

      {/* Modal de confirmación de eliminación */}
      <AlertModal
        isOpen={!!deleteAmbito}
        onClose={() => setDeleteAmbito(null)}
        title="Eliminar Ámbito"
        type="error"
        message={`¿Estás seguro de que quieres eliminar el ámbito "${deleteAmbito?.nombre}"? Esta acción no se puede deshacer.`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
