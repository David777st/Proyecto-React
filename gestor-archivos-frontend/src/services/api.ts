import { 
  Usuario, 
  Factura, 
  Soporte, 
  Archivo, 
  LoginForm, 
  AuthResponse, 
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

// Configuración
const API_BASE_URL = 'http://localhost:8000'; // Conexión directa al backend
const USE_MOCK_DATA = false; // Usar backend real

// Datos mock
const mockUsuarios: Usuario[] = [
  {
    id: 1,
    nombre: "Admin Principal",
    email: "admin1@empresa.com",
    rol: "admin",
    activo: true,
    fecha_creacion: "2024-01-01T00:00:00",
    fecha_actualizacion: "2024-01-01T00:00:00"
  },
  {
    id: 2,
    nombre: "Facturador Principal",
    email: "facturador1@empresa.com",
    rol: "usuario",
    activo: true,
    fecha_creacion: "2024-01-01T00:00:00",
    fecha_actualizacion: "2024-01-01T00:00:00"
  },
  {
    id: 3,
    nombre: "Facturador Secundario",
    email: "facturador2@empresa.com",
    rol: "usuario",
    activo: true,
    fecha_creacion: "2024-01-15T00:00:00",
    fecha_actualizacion: "2024-01-15T00:00:00"
  },
  {
    id: 4,
    nombre: "Facturador Junior",
    email: "facturador3@empresa.com",
    rol: "usuario",
    activo: true,
    fecha_creacion: "2024-02-01T00:00:00",
    fecha_actualizacion: "2024-02-01T00:00:00"
  }
];

const mockFacturas: Factura[] = [
  {
    id: 1,
    numero_factura: "FAC-2024-001",
    fecha_factura: "2024-01-15",
    valor_total: 150000.00,
    proveedor: "Proveedor ABC",
    concepto: "Servicios de consultoria",
    usuario_id: 1,
    usuario: {
      id: 1,
      nombre: "Admin Principal",
      email: "admin1@empresa.com",
      rol: "admin",
      activo: true,
      fecha_creacion: "2024-01-01T00:00:00",
      fecha_actualizacion: "2024-01-01T00:00:00"
    },
    fecha_creacion: "2024-01-15T00:00:00",
    fecha_actualizacion: "2024-01-15T00:00:00"
  },
  {
    id: 2,
    numero_factura: "FAC-2024-002",
    fecha_factura: "2024-01-20",
    valor_total: 75000.00,
    proveedor: "Proveedor XYZ",
    concepto: "Productos varios",
    usuario_id: 2,
    usuario: {
      id: 2,
      nombre: "Facturador Principal",
      email: "facturador1@empresa.com",
      rol: "usuario",
      activo: true,
      fecha_creacion: "2024-01-01T00:00:00",
      fecha_actualizacion: "2024-01-01T00:00:00"
    },
    fecha_creacion: "2024-01-20T00:00:00",
    fecha_actualizacion: "2024-01-20T00:00:00"
  }
];

const mockSoportes: Soporte[] = [
  {
    id: 1,
    nombre: "Factura",
    estado: "PENDIENTE",
    fecha_subida: "2024-01-01T00:00:00",
  },
  {
    id: 2,
    nombre: "Recibo",
    estado: "APROBADO",
    fecha_subida: "2024-01-01T00:00:00",
  },
  {
    id: 3,
    nombre: "Contrato",
    estado: "RECHAZADO",
    fecha_subida: "2024-01-01T00:00:00",
  }
];

// Simular delay de red
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class HybridApiService {
  private usuarios: Usuario[] = [...mockUsuarios];
  private facturas: Factura[] = [...mockFacturas];
  private soportes: Soporte[] = [...mockSoportes];

  // Métodos de autenticación
  async login(credentials: LoginForm): Promise<AuthResponse> {
    if (USE_MOCK_DATA) {
      await delay(500);
      const user = this.usuarios.find(u => 
        u.email === credentials.email && 
        ((credentials.email === 'admin1@empresa.com' && credentials.password === 'admin123') ||
         (credentials.email === 'facturador1@empresa.com' && credentials.password === 'facturador123') ||
         (credentials.email === 'facturador2@empresa.com' && credentials.password === 'facturador456') ||
         (credentials.email === 'facturador3@empresa.com' && credentials.password === 'facturador789'))
      );
      
      if (!user) {
        throw new Error('Credenciales inválidas');
      }
      
      const token = `mock_token_${user.id}_${user.email}`;
      
      return {
        access_token: token,
        token_type: 'Bearer',
        user: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol,
          activo: user.activo,
          fecha_creacion: user.fecha_creacion,
          fecha_actualizacion: user.fecha_actualizacion
        }
      };
    } else {
      // Conexión real con backend
      console.log('🔐 Intentando login:', credentials.email);
      console.log('📡 URL:', `${API_BASE_URL}/auth/login`);
      
      try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(credentials),
        });
        
        console.log('📡 Response status:', response.status);
        
        if (!response.ok) {
          // Intentar obtener el mensaje de error del servidor
          let errorMessage = 'Error en la autenticación';
          try {
            const errorData = await response.json();
            errorMessage = errorData.detail || errorMessage;
            console.error('❌ Error del servidor:', errorData);
          } catch (e) {
            const errorText = await response.text();
            console.error('❌ Error texto:', errorText);
          }
          throw new Error(errorMessage);
        }
        
        const data = await response.json();
        console.log('✅ Login exitoso:', data.user.email);
        return data;
      } catch (error: any) {
        console.error('❌ Error en login:', error);
        throw error;
      }
    }
  }

  async logout(): Promise<void> {
    await delay(200);
    if (!USE_MOCK_DATA) {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
    }
  }

  async getCurrentUser(): Promise<Usuario> {
    await delay(300);
    if (USE_MOCK_DATA) {
      return this.usuarios[0];
    } else {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  // Métodos para usuarios
  async getUsuarios(filters?: UsuarioFilters): Promise<PaginatedResponse<Usuario>> {
    await delay(400);
    
    if (USE_MOCK_DATA) {
      let filteredUsuarios = [...this.usuarios];
      
      if (filters?.search) {
        const search = filters.search.toLowerCase();
        filteredUsuarios = filteredUsuarios.filter(u => 
          u.nombre.toLowerCase().includes(search) || 
          u.email.toLowerCase().includes(search)
        );
      }
      
      if (filters?.rol) {
        filteredUsuarios = filteredUsuarios.filter(u => u.rol === filters.rol);
      }
      
      if (filters?.activo !== undefined) {
        filteredUsuarios = filteredUsuarios.filter(u => u.activo === filters.activo);
      }
      
      return {
        data: filteredUsuarios,
        total: filteredUsuarios.length,
        page: filters?.page || 1,
        per_page: filters?.per_page || 10,
        total_pages: Math.ceil(filteredUsuarios.length / (filters?.per_page || 10))
      };
    } else {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) params.append(key, value.toString());
        });
      }
      
      const response = await fetch(`${API_BASE_URL}/usuarios?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async getUsuario(id: number): Promise<Usuario> {
    await delay(300);
    if (USE_MOCK_DATA) {
      const user = this.usuarios.find(u => u.id === id);
      if (!user) throw new Error('Usuario no encontrado');
      return user;
    } else {
      const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async createUsuario(usuario: UsuarioForm): Promise<Usuario> {
    await delay(500);
    if (USE_MOCK_DATA) {
      const newId = Math.max(...this.usuarios.map(u => u.id)) + 1;
      const newUsuario: Usuario = {
        id: newId,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        activo: usuario.activo,
        fecha_creacion: new Date().toISOString(),
        fecha_actualizacion: new Date().toISOString()
      };
      this.usuarios.push(newUsuario);
      return newUsuario;
    } else {
      const response = await fetch(`${API_BASE_URL}/usuarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(usuario),
      });
      return response.json();
    }
  }

  async updateUsuario(id: number, usuario: UsuarioForm): Promise<Usuario> {
    await delay(500);
    if (USE_MOCK_DATA) {
      const index = this.usuarios.findIndex(u => u.id === id);
      if (index === -1) throw new Error('Usuario no encontrado');
      
      this.usuarios[index] = {
        ...this.usuarios[index],
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        activo: usuario.activo,
        fecha_actualizacion: new Date().toISOString()
      };
      
      return this.usuarios[index];
    } else {
      const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(usuario),
      });
      return response.json();
    }
  }

  async deleteUsuario(id: number): Promise<void> {
    await delay(400);
    if (USE_MOCK_DATA) {
      const index = this.usuarios.findIndex(u => u.id === id);
      if (index === -1) throw new Error('Usuario no encontrado');
      this.usuarios.splice(index, 1);
    } else {
      await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
    }
  }

  // Métodos para facturas
  async getFacturas(filters?: FacturaFilters): Promise<PaginatedResponse<Factura>> {
    await delay(400);
    
    if (USE_MOCK_DATA) {
      let filteredFacturas = [...this.facturas];
      
      if (filters?.search) {
        const search = filters.search.toLowerCase();
        filteredFacturas = filteredFacturas.filter(f => 
          f.numero_factura.toLowerCase().includes(search) || 
          f.proveedor.toLowerCase().includes(search) ||
          f.concepto.toLowerCase().includes(search)
        );
      }
      
      if (filters?.proveedor) {
        filteredFacturas = filteredFacturas.filter(f => 
          f.proveedor.toLowerCase().includes(filters.proveedor!.toLowerCase())
        );
      }
      
      return {
        data: filteredFacturas,
        total: filteredFacturas.length,
        page: filters?.page || 1,
        per_page: filters?.per_page || 10,
        total_pages: Math.ceil(filteredFacturas.length / (filters?.per_page || 10))
      };
    } else {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) params.append(key, value.toString());
        });
      }
      
      const response = await fetch(`${API_BASE_URL}/facturas?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async getFactura(id: number): Promise<Factura> {
    await delay(300);
    if (USE_MOCK_DATA) {
      const factura = this.facturas.find(f => f.id === id);
      if (!factura) throw new Error('Factura no encontrada');
      return factura;
    } else {
      const response = await fetch(`${API_BASE_URL}/facturas/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async createFactura(factura: FacturaForm): Promise<Factura> {
    await delay(500);
    if (USE_MOCK_DATA) {
      const newId = Math.max(...this.facturas.map(f => f.id)) + 1;
      const newFactura: Factura = {
        id: newId,
        numero_factura: factura.numero_factura,
        fecha_factura: factura.fecha_factura,
        valor_total: factura.valor_total,
        proveedor: factura.proveedor,
        concepto: factura.concepto,
        usuario_id: 1,
        archivo_pdf: factura.archivo_pdf ? `archivos/${factura.numero_factura}_${factura.proveedor}.pdf` : undefined,
        usuario: {
          id: 1,
          nombre: "Admin Principal",
          email: "admin1@empresa.com",
          rol: "admin",
          activo: true,
          fecha_creacion: "2024-01-01T00:00:00",
          fecha_actualizacion: "2024-01-01T00:00:00"
        },
        fecha_creacion: new Date().toISOString(),
        fecha_actualizacion: new Date().toISOString()
      };
      this.facturas.push(newFactura);
      return newFactura;
    } else {
      // Crear FormData para enviar archivo
      const formData = new FormData();
      formData.append('numero_factura', factura.numero_factura);
      formData.append('fecha_factura', factura.fecha_factura);
      formData.append('valor_total', factura.valor_total.toString());
      formData.append('proveedor', factura.proveedor);
      formData.append('concepto', factura.concepto);
      formData.append('entidad_id', factura.entidad_id.toString());
      formData.append('ambito_id', factura.ambito_id.toString());
      
      if (factura.archivo_pdf) {
        formData.append('archivo_pdf', factura.archivo_pdf);
      }

      const response = await fetch(`${API_BASE_URL}/facturas`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });
      return response.json();
    }
  }

  async updateFactura(id: number, factura: FacturaForm): Promise<Factura> {
    await delay(500);
    if (USE_MOCK_DATA) {
      const index = this.facturas.findIndex(f => f.id === id);
      if (index === -1) throw new Error('Factura no encontrada');
      
      this.facturas[index] = {
        ...this.facturas[index],
        numero_factura: factura.numero_factura,
        fecha_factura: factura.fecha_factura,
        valor_total: factura.valor_total,
        proveedor: factura.proveedor,
        concepto: factura.concepto,
        fecha_actualizacion: new Date().toISOString()
      };
      
      return this.facturas[index];
    } else {
      const response = await fetch(`${API_BASE_URL}/facturas/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(factura),
      });
      return response.json();
    }
  }

  async deleteFactura(id: number): Promise<void> {
    await delay(400);
    if (USE_MOCK_DATA) {
      const index = this.facturas.findIndex(f => f.id === id);
      if (index === -1) throw new Error('Factura no encontrada');
      this.facturas.splice(index, 1);
    } else {
      await fetch(`${API_BASE_URL}/facturas/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
    }
  }

  // Métodos para soportes
  async getSoportes(): Promise<Soporte[]> {
    await delay(300);
    if (USE_MOCK_DATA) {
      return [...this.soportes];
    } else {
      const response = await fetch(`${API_BASE_URL}/soportes`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async getSoporte(id: number): Promise<Soporte> {
    await delay(300);
    if (USE_MOCK_DATA) {
      const soporte = this.soportes.find(s => s.id === id);
      if (!soporte) throw new Error('Soporte no encontrado');
      return soporte;
    } else {
      const response = await fetch(`${API_BASE_URL}/soportes/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async createSoporte(soporte: SoporteForm): Promise<Soporte> {
    await delay(500);
    if (USE_MOCK_DATA) {
      const newId = Math.max(...this.soportes.map(s => s.id)) + 1;
      const newSoporte: Soporte = {
        id: newId,
        nombre: soporte.nombre,
        estado: soporte.estado,
        fecha_subida: new Date().toISOString(),
      };
      this.soportes.push(newSoporte);
      return newSoporte;
    } else {
      const response = await fetch(`${API_BASE_URL}/soportes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(soporte),
      });
      return response.json();
    }
  }

  async updateSoporte(id: number, soporte: SoporteForm): Promise<Soporte> {
    await delay(500);
    if (USE_MOCK_DATA) {
      const index = this.soportes.findIndex(s => s.id === id);
      if (index === -1) throw new Error('Soporte no encontrado');
      
      this.soportes[index] = {
        ...this.soportes[index],
        nombre: soporte.nombre,
        estado: soporte.estado,
        fecha_subida: new Date().toISOString()
      };
      
      return this.soportes[index];
    } else {
      const response = await fetch(`${API_BASE_URL}/soportes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(soporte),
      });
      return response.json();
    }
  }

  async deleteSoporte(id: number): Promise<void> {
    await delay(400);
    if (USE_MOCK_DATA) {
      const index = this.soportes.findIndex(s => s.id === id);
      if (index === -1) throw new Error('Soporte no encontrado');
      this.soportes.splice(index, 1);
    } else {
      await fetch(`${API_BASE_URL}/soportes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
    }
  }

  // Métodos para archivos
  async getArchivos(facturaId?: number, soporteId?: number): Promise<Archivo[]> {
    await delay(300);
    return [];
  }

  async uploadArchivo(file: File, facturaId?: number, soporteId?: number): Promise<Archivo> {
    await delay(1000);
    throw new Error('Upload no implementado');
  }

  async downloadArchivo(id: number): Promise<Blob> {
    await delay(500);
    throw new Error('Descarga no implementada');
  }

  async deleteArchivo(id: number): Promise<void> {
    await delay(400);
  }

  // Métodos para estadísticas
  async getDashboardStats(): Promise<DashboardStats> {
    await delay(400);
    if (USE_MOCK_DATA) {
      return {
        total_facturas: this.facturas.length,
        total_usuarios: this.usuarios.length,
        total_archivos: 15,
        facturas_mes_actual: this.facturas.length,
        valor_total_mes: this.facturas.reduce((sum, f) => sum + f.valor_total, 0)
      };
    } else {
      const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  // Métodos de configuración - EPS
  async getEPS(): Promise<EPS[]> {
    await delay(300);
    if (USE_MOCK_DATA) {
      return [
        { 
          id: 1, 
          nombre: "EPS Sura", 
          fecha_creacion: new Date().toISOString(),
          fecha_actualizacion: new Date().toISOString()
        },
        { 
          id: 2, 
          nombre: "Sanitas", 
          fecha_creacion: new Date().toISOString(),
          fecha_actualizacion: new Date().toISOString()
        }
      ];
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/eps`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async createEPS(eps: EPSForm): Promise<EPS> {
    await delay(500);
    if (USE_MOCK_DATA) {
      return { 
        id: Date.now(), 
        nombre: eps.nombre,
        fecha_creacion: new Date().toISOString(),
        fecha_actualizacion: new Date().toISOString()
      };
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/eps`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(eps),
      });
      return response.json();
    }
  }

  async updateEPS(id: number, eps: EPSForm): Promise<EPS> {
    await delay(500);
    if (USE_MOCK_DATA) {
      return { 
        id, 
        nombre: eps.nombre,
        fecha_creacion: new Date().toISOString(),
        fecha_actualizacion: new Date().toISOString()
      };
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/eps/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(eps),
      });
      return response.json();
    }
  }

  async deleteEPS(id: number): Promise<void> {
    await delay(500);
    if (!USE_MOCK_DATA) {
      await fetch(`${API_BASE_URL}/configuracion/eps/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
    }
  }

  // Métodos de configuración - Ámbitos
  async getAmbitos(): Promise<Ambito[]> {
    await delay(300);
    if (USE_MOCK_DATA) {
      return [
        { 
          id: 1, 
          nombre: "Medicina General", 
          estado: 1,
          fecha_creacion: new Date().toISOString(),
          fecha_actualizacion: new Date().toISOString()
        },
        { 
          id: 2, 
          nombre: "Especialidades", 
          estado: 1,
          fecha_creacion: new Date().toISOString(),
          fecha_actualizacion: new Date().toISOString()
        }
      ];
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/ambitos`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async createAmbito(ambito: AmbitoForm): Promise<Ambito> {
    await delay(500);
    if (USE_MOCK_DATA) {
      return { 
        id: Date.now(), 
        ...ambito, 
        estado: ambito.estado || 1,
        fecha_creacion: new Date().toISOString(),
        fecha_actualizacion: new Date().toISOString()
      };
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/ambitos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(ambito),
      });
      return response.json();
    }
  }

  async updateAmbito(id: number, ambito: AmbitoForm): Promise<Ambito> {
    await delay(500);
    if (USE_MOCK_DATA) {
      return { 
        id, 
        ...ambito, 
        estado: ambito.estado || 1,
        fecha_creacion: new Date().toISOString(),
        fecha_actualizacion: new Date().toISOString()
      };
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/ambitos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(ambito),
      });
      return response.json();
    }
  }

  async deleteAmbito(id: number): Promise<void> {
    await delay(500);
    if (!USE_MOCK_DATA) {
      await fetch(`${API_BASE_URL}/configuracion/ambitos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
    }
  }

  // Métodos de configuración - Tipos de Soporte
  async getTiposSoporte(): Promise<TipoSoporte[]> {
    await delay(300);
    if (USE_MOCK_DATA) {
      return [
        { id: 1, nombre: "Factura Original", estado: 1 },
        { id: 2, nombre: "Certificado de Calidad", estado: 1 },
        { id: 3, nombre: "Documento Legal", estado: 1 }
      ];
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/tipos-soporte`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    }
  }

  async createTipoSoporte(tipo: TipoSoporteForm): Promise<TipoSoporte> {
    await delay(500);
    if (USE_MOCK_DATA) {
      return { id: Date.now(), ...tipo, estado: tipo.estado || 1 };
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/tipos-soporte`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(tipo),
      });
      return response.json();
    }
  }

  async updateTipoSoporte(id: number, tipo: TipoSoporteForm): Promise<TipoSoporte> {
    await delay(500);
    if (USE_MOCK_DATA) {
      return { id, ...tipo, estado: tipo.estado || 1 };
    } else {
      const response = await fetch(`${API_BASE_URL}/configuracion/tipos-soporte/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(tipo),
      });
      return response.json();
    }
  }

  async deleteTipoSoporte(id: number): Promise<void> {
    await delay(500);
    if (!USE_MOCK_DATA) {
      await fetch(`${API_BASE_URL}/configuracion/tipos-soporte/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
    }
  }

  // Método para obtener la URL base de la API
  getBaseURL(): string {
    return API_BASE_URL;
  }
}

// Instancia singleton del servicio API híbrido
export const apiService = new HybridApiService();
export default apiService;