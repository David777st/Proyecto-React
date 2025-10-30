import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { useModal, useFilters } from '../hooks/useUtils';
import { DataTable } from '../components/DataTable';
import { Modal, FormModal, AlertModal } from '../components/Modal';
import { useForm } from '../hooks/useUtils';
import { 
  Plus, 
  Search, 
  Users,
  Mail,
  Shield,
  Calendar,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Usuario, UsuarioForm, UsuarioFilters, TableColumn } from '../types';
import { ValidationService, DateService } from '../services/utils';

export function Usuarios() {
  const { useUsuarios, useCreateUsuario, useUpdateUsuario, useDeleteUsuario } = useApi();
  const { openModal, closeModal, isOpen } = useModal();
  const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null);
  const [deleteUsuario, setDeleteUsuario] = useState<Usuario | null>(null);
  
  const { filters, updateFilter, clearFilters } = useFilters<UsuarioFilters>({
    search: '',
    rol: undefined,
    activo: undefined,
    page: 1,
    per_page: 10,
  });

  const { data: usuariosData, isLoading } = useUsuarios(filters);
  const createUsuarioMutation = useCreateUsuario();
  const updateUsuarioMutation = useUpdateUsuario();
  const deleteUsuarioMutation = useDeleteUsuario();

  const usuarios = usuariosData?.data || [];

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
    email: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El email es requerido';
      }
      if (!ValidationService.isValidEmail(value)) {
        return 'El email no es válido';
      }
      return null;
    },
    password: (value: string) => {
      if (!selectedUsuario && !ValidationService.validateRequired(value)) {
        return 'La contraseña es requerida';
      }
      if (value && !ValidationService.isValidPassword(value)) {
        return 'La contraseña debe tener al menos 6 caracteres';
      }
      return null;
    },
    rol: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El rol es requerido';
      }
      return null;
    },
  };

  const { values, errors, setValue, setFieldTouched, validateForm, resetForm } = useForm<UsuarioForm>(
    {
      nombre: '',
      email: '',
      password: '',
      rol: 'usuario',
      activo: true,
    },
    validationRules
  );

  const columns: TableColumn<Usuario>[] = [
    {
      key: 'nombre',
      label: 'Nombre',
      sortable: true,
      render: (value, item) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold text-sm">
              {value.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Mail className="w-4 h-4 text-gray-400" />
          <span>{value}</span>
        </div>
      ),
    },
    {
      key: 'rol',
      label: 'Rol',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Shield className="w-4 h-4 text-gray-400" />
          <span className={`px-2 py-1 text-xs rounded-full ${
            value === 'admin' 
              ? 'bg-purple-100 text-purple-800' 
              : 'bg-blue-100 text-blue-800'
          }`}>
            {value === 'admin' ? 'Administrador' : 'Usuario'}
          </span>
        </div>
      ),
    },
    {
      key: 'activo',
      label: 'Estado',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          {value ? (
            <>
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-green-600 font-medium">Activo</span>
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4 text-red-500" />
              <span className="text-red-600 font-medium">Inactivo</span>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'fecha_creacion',
      label: 'Fecha Creación',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">{DateService.formatDate(value)}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_, item) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditUsuario(item)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteUsuario(item)}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ];

  const handleCreateUsuario = () => {
    setSelectedUsuario(null);
    resetForm();
    openModal();
  };

  const handleEditUsuario = (usuario: Usuario) => {
    setSelectedUsuario(usuario);
    setValue('nombre', usuario.nombre);
    setValue('email', usuario.email);
    setValue('password', ''); // No mostrar contraseña existente
    setValue('rol', usuario.rol);
    setValue('activo', usuario.activo);
    openModal();
  };

  const handleDeleteUsuario = (usuario: Usuario) => {
    setDeleteUsuario(usuario);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const formData = { ...values };
      // Si es edición y no se proporcionó nueva contraseña, no incluirla
      if (selectedUsuario && !formData.password) {
        delete formData.password;
      }

      if (selectedUsuario) {
        await updateUsuarioMutation.mutateAsync({
          id: selectedUsuario.id,
          usuario: formData,
        });
      } else {
        await createUsuarioMutation.mutateAsync(formData);
      }
      closeModal();
    } catch (error) {
      // El error ya se maneja en el hook
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteUsuario) return;
    
    try {
      await deleteUsuarioMutation.mutateAsync(deleteUsuario.id);
      setDeleteUsuario(null);
    } catch (error) {
      // El error ya se maneja en el hook
    }
  };

  return (
    <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
          <p className="text-gray-600">Gestiona los usuarios del sistema</p>
        </div>
        <button
          onClick={handleCreateUsuario}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Usuario</span>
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
                placeholder="Buscar por nombre o email..."
                value={filters.search || ''}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <select
              value={filters.rol || ''}
              onChange={(e) => updateFilter('rol', e.target.value as 'admin' | 'usuario' | undefined || undefined)}
              className="input"
            >
              <option value="">Todos los roles</option>
              <option value="admin">Administrador</option>
              <option value="usuario">Usuario</option>
            </select>
            <select
              value={filters.activo === undefined ? '' : filters.activo.toString()}
              onChange={(e) => updateFilter('activo', e.target.value === '' ? undefined : e.target.value === 'true')}
              className="input"
            >
              <option value="">Todos los estados</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
            <button
              onClick={clearFilters}
              className="btn btn-secondary"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Usuarios</p>
              <p className="text-2xl font-bold text-gray-900">{usuariosData?.total || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Administradores</p>
              <p className="text-2xl font-bold text-gray-900">
                {usuarios.filter(u => u.rol === 'admin').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Usuarios Activos</p>
              <p className="text-2xl font-bold text-gray-900">
                {usuarios.filter(u => u.activo).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Usuarios Inactivos</p>
              <p className="text-2xl font-bold text-gray-900">
                {usuarios.filter(u => !u.activo).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <DataTable
        data={usuarios}
        columns={columns}
        loading={isLoading}
        onRowClick={handleEditUsuario}
      />

      {/* Modal de formulario */}
      <FormModal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedUsuario ? 'Editar Usuario' : 'Nuevo Usuario'}
        onSubmit={handleSubmitForm}
        loading={createUsuarioMutation.isLoading || updateUsuarioMutation.isLoading}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              placeholder="Nombre completo"
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={values.email}
              onChange={(e) => setValue('email', e.target.value)}
              onBlur={() => setFieldTouched('email')}
              className={`input ${errors.email ? 'border-red-500' : ''}`}
              placeholder="usuario@empresa.com"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contraseña {!selectedUsuario && '*'}
            </label>
            <input
              type="password"
              value={values.password}
              onChange={(e) => setValue('password', e.target.value)}
              onBlur={() => setFieldTouched('password')}
              className={`input ${errors.password ? 'border-red-500' : ''}`}
              placeholder={selectedUsuario ? "Dejar vacío para mantener actual" : "••••••••"}
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rol *
            </label>
            <select
              value={values.rol}
              onChange={(e) => setValue('rol', e.target.value as 'admin' | 'usuario')}
              onBlur={() => setFieldTouched('rol')}
              className={`input ${errors.rol ? 'border-red-500' : ''}`}
            >
              <option value="usuario">Usuario</option>
              <option value="admin">Administrador</option>
            </select>
            {errors.rol && (
              <p className="mt-1 text-sm text-red-600">{errors.rol}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={values.activo}
                onChange={(e) => setValue('activo', e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700">Usuario activo</span>
            </label>
          </div>
        </div>
      </FormModal>

      {/* Modal de confirmación de eliminación */}
      <AlertModal
        isOpen={!!deleteUsuario}
        onClose={() => setDeleteUsuario(null)}
        title="Eliminar Usuario"
        type="error"
        message={`¿Estás seguro de que quieres eliminar al usuario "${deleteUsuario?.nombre}"? Esta acción no se puede deshacer.`}
        onConfirm={handleConfirmDelete}
        confirmText="Eliminar"
        cancelText="Cancelar"
      />
    </div>
  );
}
