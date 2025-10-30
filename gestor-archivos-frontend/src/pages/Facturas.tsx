import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { useModal, useFilters } from '../hooks/useUtils';
import { DataTable } from '../components/DataTable';
import { FormModal, AlertModal } from '../components/Modal';
import { useForm } from '../hooks/useUtils';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar,
  DollarSign,
  Building2,
  FileText
} from 'lucide-react';
import { Factura, FacturaForm, FacturaFilters, TableColumn } from '../types';
import { ValidationService, NumberService, DateService } from '../services/utils';

export function Facturas() {
  const { useFacturas, useCreateFactura, useUpdateFactura, useDeleteFactura, useEPS, useAmbitos } = useApi();
  const { openModal, closeModal, isOpen } = useModal();
  const [selectedFactura, setSelectedFactura] = useState<Factura | null>(null);
  const [deleteFactura, setDeleteFactura] = useState<Factura | null>(null);
  
  const { filters, updateFilter, clearFilters } = useFilters<FacturaFilters>({
    search: '',
    fecha_desde: '',
    fecha_hasta: '',
    proveedor: '',
    page: 1,
    per_page: 10,
  });

  const { data: facturasData, isLoading } = useFacturas(filters);
  const { data: eps, isLoading: epsLoading } = useEPS();
  const { data: ambitos, isLoading: ambitosLoading } = useAmbitos();
  const createFacturaMutation = useCreateFactura();
  const updateFacturaMutation = useUpdateFactura();
  const deleteFacturaMutation = useDeleteFactura();

  const facturas = facturasData?.data || [];

  const validationRules = {
    numero_factura: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El número de factura es requerido';
      }
      if (!ValidationService.isValidInvoiceNumber(value)) {
        return 'El número de factura no es válido';
      }
      return null;
    },
    fecha_factura: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'La fecha de factura es requerida';
      }
      return null;
    },
    valor_total: (value: number) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El valor total es requerido';
      }
      if (!NumberService.isPositiveNumber(value)) {
        return 'El valor debe ser mayor a 0';
      }
      return null;
    },
    proveedor: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El proveedor es requerido';
      }
      if (!ValidationService.validateMinLength(value, 2)) {
        return 'El proveedor debe tener al menos 2 caracteres';
      }
      return null;
    },
    concepto: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El concepto es requerido';
      }
      return null;
    },
    entidad_id: (value: number) => {
      if (!ValidationService.validateRequired(value)) {
        return 'La EPS/Entidad es requerida';
      }
      return null;
    },
    ambito_id: (value: number) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El ámbito es requerido';
      }
      return null;
    },
  };

  const { values, errors, setValue, setFieldTouched, validateForm, resetForm } = useForm<FacturaForm>(
    {
      numero_factura: '',
      fecha_factura: '',
      valor_total: 0,
      proveedor: '',
      concepto: '',
      entidad_id: 0,
      ambito_id: 0,
    },
    validationRules
  );

  const columns: TableColumn<Factura>[] = [
    {
      key: 'numero_factura',
      label: 'Número',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-gray-400" />
          <span className="font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: 'fecha_factura',
      label: 'Fecha',
      sortable: true,
      render: (value) => DateService.formatDate(value),
    },
    {
      key: 'proveedor',
      label: 'Proveedor',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Building2 className="w-4 h-4 text-gray-400" />
          <span>{value}</span>
        </div>
      ),
    },
    {
      key: 'valor_total',
      label: 'Valor',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <DollarSign className="w-4 h-4 text-gray-400" />
          <span className="font-medium">{NumberService.formatCurrency(value)}</span>
        </div>
      ),
    },
    {
      key: 'concepto',
      label: 'Concepto',
      render: (value) => (
        <span className="text-gray-600">{value}</span>
      ),
    },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (_, item) => (
        <span className="text-sm text-gray-500">{item.usuario?.nombre || '-'}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_, item) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditFactura(item)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteFactura(item)}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ];

  const handleCreateFactura = () => {
    setSelectedFactura(null);
    resetForm();
    openModal();
  };

  const handleEditFactura = (factura: Factura) => {
    setSelectedFactura(factura);
    setValue('numero_factura', factura.numero_factura);
    setValue('fecha_factura', DateService.formatDateForInput(factura.fecha_factura));
    setValue('valor_total', factura.valor_total);
    setValue('proveedor', factura.proveedor);
    setValue('concepto', factura.concepto);
    openModal();
  };

  const handleDeleteFactura = (factura: Factura) => {
    setDeleteFactura(factura);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (selectedFactura) {
        await updateFacturaMutation.mutateAsync({
          id: selectedFactura.id,
          factura: values,
        });
      } else {
        await createFacturaMutation.mutateAsync(values);
      }
      closeModal();
    } catch (error) {
      // El error ya se maneja en el hook
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteFactura) return;
    
    try {
      await deleteFacturaMutation.mutateAsync(deleteFactura.id);
      setDeleteFactura(null);
    } catch (error) {
      // El error ya se maneja en el hook
    }
  };

  return (
    <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Facturas</h1>
          <p className="text-gray-600">Gestiona las facturas del sistema</p>
        </div>
        <button
          onClick={handleCreateFactura}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Factura</span>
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
                placeholder="Buscar por número, proveedor o concepto..."
                value={filters.search || ''}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <input
                type="date"
                placeholder="Desde"
                value={filters.fecha_desde || ''}
                onChange={(e) => updateFilter('fecha_desde', e.target.value)}
                className="input"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <input
                type="date"
                placeholder="Hasta"
                value={filters.fecha_hasta || ''}
                onChange={(e) => updateFilter('fecha_hasta', e.target.value)}
                className="input"
              />
            </div>
            <button
              onClick={clearFilters}
              className="btn btn-secondary"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de facturas */}
      <DataTable
        data={facturas}
        columns={columns}
        loading={isLoading}
        onRowClick={handleEditFactura}
      />

      {/* Modal de formulario */}
      <FormModal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedFactura ? 'Editar Factura' : 'Nueva Factura'}
        onSubmit={handleSubmitForm}
        loading={createFacturaMutation.isLoading || updateFacturaMutation.isLoading}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Número de Factura *
            </label>
            <input
              type="text"
              value={values.numero_factura}
              onChange={(e) => setValue('numero_factura', e.target.value)}
              onBlur={() => setFieldTouched('numero_factura')}
              className={`input ${errors.numero_factura ? 'border-red-500' : ''}`}
              placeholder="FAC-2024-001"
            />
            {errors.numero_factura && (
              <p className="mt-1 text-sm text-red-600">{errors.numero_factura}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha de Factura *
            </label>
            <input
              type="date"
              value={values.fecha_factura}
              onChange={(e) => setValue('fecha_factura', e.target.value)}
              onBlur={() => setFieldTouched('fecha_factura')}
              className={`input ${errors.fecha_factura ? 'border-red-500' : ''}`}
            />
            {errors.fecha_factura && (
              <p className="mt-1 text-sm text-red-600">{errors.fecha_factura}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor Total *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={values.valor_total}
              onChange={(e) => setValue('valor_total', parseFloat(e.target.value) || 0)}
              onBlur={() => setFieldTouched('valor_total')}
              className={`input ${errors.valor_total ? 'border-red-500' : ''}`}
              placeholder="0.00"
            />
            {errors.valor_total && (
              <p className="mt-1 text-sm text-red-600">{errors.valor_total}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Proveedor *
            </label>
            <input
              type="text"
              value={values.proveedor}
              onChange={(e) => setValue('proveedor', e.target.value)}
              onBlur={() => setFieldTouched('proveedor')}
              className={`input ${errors.proveedor ? 'border-red-500' : ''}`}
              placeholder="Nombre del proveedor"
            />
            {errors.proveedor && (
              <p className="mt-1 text-sm text-red-600">{errors.proveedor}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Concepto *
            </label>
            <textarea
              value={values.concepto}
              onChange={(e) => setValue('concepto', e.target.value)}
              onBlur={() => setFieldTouched('concepto')}
              className={`input ${errors.concepto ? 'border-red-500' : ''}`}
              rows={3}
              placeholder="Descripción del concepto"
            />
            {errors.concepto && (
              <p className="mt-1 text-sm text-red-600">{errors.concepto}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              EPS/Entidad *
            </label>
            <select
              value={values.entidad_id}
              onChange={(e) => setValue('entidad_id', parseInt(e.target.value))}
              onBlur={() => setFieldTouched('entidad_id')}
              className={`input ${errors.entidad_id ? 'border-red-500' : ''}`}
              disabled={epsLoading}
            >
              <option value="">Seleccionar EPS/Entidad</option>
              {Array.isArray(eps) && eps.map((epsItem) => (
                <option key={epsItem.id} value={epsItem.id}>
                  {epsItem.nombre}
                </option>
              ))}
            </select>
            {errors.entidad_id && (
              <p className="mt-1 text-sm text-red-600">{errors.entidad_id}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ámbito *
            </label>
            <select
              value={values.ambito_id}
              onChange={(e) => setValue('ambito_id', parseInt(e.target.value))}
              onBlur={() => setFieldTouched('ambito_id')}
              className={`input ${errors.ambito_id ? 'border-red-500' : ''}`}
              disabled={ambitosLoading}
            >
              <option value="">Seleccionar Ámbito</option>
              {Array.isArray(ambitos) && ambitos.map((ambito) => (
                <option key={ambito.id} value={ambito.id}>
                  {ambito.nombre}
                </option>
              ))}
            </select>
            {errors.ambito_id && (
              <p className="mt-1 text-sm text-red-600">{errors.ambito_id}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Archivo PDF de la Factura
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setValue('archivo_pdf', file);
                }
              }}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Solo archivos PDF. Máximo 10MB.
            </p>
          </div>
        </div>
      </FormModal>

      {/* Modal de confirmación de eliminación */}
      <AlertModal
        isOpen={!!deleteFactura}
        onClose={() => setDeleteFactura(null)}
        title="Eliminar Factura"
        type="error"
        message={`¿Estás seguro de que quieres eliminar la factura ${deleteFactura?.numero_factura}? Esta acción no se puede deshacer.`}
        onConfirm={handleConfirmDelete}
        confirmText="Eliminar"
        cancelText="Cancelar"
      />
    </div>
  );
}
