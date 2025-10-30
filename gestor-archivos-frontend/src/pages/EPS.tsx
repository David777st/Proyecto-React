import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, FileText, Building2, Calendar } from 'lucide-react';
import { DataTable } from '../components/DataTable';
import { FormModal, AlertModal } from '../components/Modal';
import { useApi } from '../hooks/useApi';
import { useForm } from '../hooks/useUtils';
import { ValidationService } from '../services/utils';
import { EPS, EPSForm } from '../types';

export default function EPSPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedEPS, setSelectedEPS] = useState<EPS | null>(null);
  const [deleteEPS, setDeleteEPS] = useState<EPS | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: eps, isLoading, error, refetch } = useApi().useEPS();
  const createEPSMutation = useApi().useCreateEPS();
  const updateEPSMutation = useApi().useUpdateEPS();
  const deleteEPSMutation = useApi().useDeleteEPS();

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

  const { values, errors, setValue, setFieldTouched, validateForm, resetForm } = useForm<EPSForm>(
    {
      nombre: '',
    },
    validationRules
  );

  const filteredEPS = Array.isArray(eps) ? eps.filter(epsItem => 
    epsItem.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  const columns = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'fecha_creacion', label: 'Fecha Creación', render: (value: string) => new Date(value).toLocaleDateString() },
    { 
      key: 'actions', 
      label: 'Acciones', 
      render: (value: any, row: EPS) => (
        <div className="flex space-x-2">
          <button
            onClick={() => openModal(row)}
            className="text-blue-600 hover:text-blue-800"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleteEPS(row)}
            className="text-red-600 hover:text-red-800"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    },
  ];

  const openModal = (eps?: EPS) => {
    if (eps) {
      setSelectedEPS(eps);
      setValue('nombre', eps.nombre);
    } else {
      setSelectedEPS(null);
      resetForm();
    }
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setSelectedEPS(null);
    resetForm();
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const epsData: EPSForm = {
      nombre: values.nombre,
    };

    if (selectedEPS) {
      updateEPSMutation.mutate({ id: selectedEPS.id, eps: epsData }, {
        onSuccess: () => { closeModal(); refetch(); }
      });
    } else {
      createEPSMutation.mutate(epsData, {
        onSuccess: () => { closeModal(); refetch(); }
      });
    }
  };

  const handleConfirmDelete = () => {
    if (deleteEPS) {
      deleteEPSMutation.mutate(deleteEPS.id, {
        onSuccess: () => { setDeleteEPS(null); refetch(); }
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
          <h1 className="text-2xl font-bold text-gray-900">EPS/Entidades</h1>
          <p className="text-gray-600">Gestiona las EPS y entidades del sistema</p>
        </div>
        <button
          onClick={() => openModal()}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva EPS</span>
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
                placeholder="Buscar EPS..."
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
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total EPS</p>
              <p className="text-2xl font-bold text-gray-900">{Array.isArray(eps) ? eps.length : 0}</p>
            </div>
          </div>
        </div>

        {/* Tarjeta de tipos eliminada al remover tipo_eps */}

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Creadas Este Mes</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(eps) ? eps.filter(e => {
                  const fechaCreacion = new Date(e.fecha_creacion);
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
          data={filteredEPS}
          columns={columns}
          loading={isLoading}
        />
      </div>

      {/* Modal de formulario */}
      <FormModal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedEPS ? 'Editar EPS' : 'Nueva EPS'}
        onSubmit={handleSubmitForm}
        loading={createEPSMutation.isLoading || updateEPSMutation.isLoading}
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
              placeholder="Ej: EPS Sura, Sanitas"
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>
            )}
          </div>

          {/* Campo tipo de EPS eliminado */}
        </div>
      </FormModal>

      {/* Modal de confirmación de eliminación */}
      <AlertModal
        isOpen={!!deleteEPS}
        onClose={() => setDeleteEPS(null)}
        title="Eliminar EPS"
        type="error"
        message={`¿Estás seguro de que quieres eliminar la EPS "${deleteEPS?.nombre}"? Esta acción no se puede deshacer.`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
