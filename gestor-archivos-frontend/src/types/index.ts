// Tipos principales del sistema
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  password?: string; // Solo para creación/actualización
  rol: 'admin' | 'usuario';
  activo: boolean;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface Factura {
  id: number;
  numero_factura: string;
  fecha_factura: string;
  valor_total: number;
  proveedor: string;
  concepto: string;
  usuario_id: number;
  usuario?: Usuario;
  archivo_pdf?: string; // Ruta del archivo PDF
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface Soporte {
  id: number;
  nombre: string;
  estado: string;
  fecha_subida: string;
}

// Tipos para configuración
export interface EPS {
  id: number;
  nombre: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface Ambito {
  id: number;
  nombre: string;
  estado: number;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface TipoSoporte {
  id: number;
  nombre: string;
  estado: number;
}

// Formularios para configuración
export interface EPSForm {
  nombre: string;
  ruta_url?: string;
}

export interface TipoSoporteForm {
  nombre: string;
  estado?: number;
}

export interface Archivo {
  id: number;
  nombre_original: string;
  nombre_archivo: string;
  ruta: string;
  tamaño: number;
  tipo_mime: string;
  factura_id?: number;
  soporte_id?: number;
  usuario_id: number;
  usuario?: Usuario;
  factura?: Factura;
  soporte?: Soporte;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

// Tipos para formularios
export interface LoginForm {
  email: string;
  password: string;
}

export interface UsuarioForm {
  nombre: string;
  email: string;
  password?: string;
  rol: 'admin' | 'usuario';
  activo: boolean;
}

export interface FacturaForm {
  numero_factura: string;
  fecha_factura: string;
  valor_total: number;
  proveedor: string;
  concepto: string;
  entidad_id: number;
  ambito_id: number;
  archivo_pdf?: File;
}

export interface SoporteForm {
  nombre: string;
  estado: string;
}

export interface EPSForm {
  nombre: string;
}

export interface AmbitoForm {
  nombre: string;
  estado: number;
}

// Tipos para respuestas de API
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// Tipos para autenticación
export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: Usuario;
}

export interface AuthContextType {
  user: Usuario | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Tipos para filtros y búsquedas
export interface FilterOptions {
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface FacturaFilters extends FilterOptions {
  fecha_desde?: string;
  fecha_hasta?: string;
  proveedor?: string;
  usuario_id?: number;
}

export interface UsuarioFilters extends FilterOptions {
  rol?: 'admin' | 'usuario';
  activo?: boolean;
}

// Tipos para estadísticas del dashboard
export interface DashboardStats {
  total_facturas: number;
  total_usuarios: number;
  total_archivos: number;
  facturas_mes_actual: number;
  valor_total_mes: number;
}

// Tipos para notificaciones
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

// Tipos para modales
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

// Tipos para componentes de tabla
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: any, item: T) => React.ReactNode;
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  onSort?: (key: keyof T, order: 'asc' | 'desc') => void;
  onRowClick?: (item: T) => void;
}

