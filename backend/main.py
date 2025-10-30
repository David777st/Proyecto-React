from fastapi import FastAPI, HTTPException, Depends, Header, File, UploadFile, Form
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from datetime import datetime
import re
import mysql.connector
from mysql.connector import Error
import hashlib

# Configuración de la base de datos
DATABASE_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'gestor_archivos',
    'charset': 'utf8mb4'
}

def get_db_connection():
    """Obtener conexión a la base de datos MySQL"""
    try:
        connection = mysql.connector.connect(**DATABASE_CONFIG)
        return connection
    except Error as e:
        print(f"Error conectando a MySQL: {e}")
        return None

def execute_query(query: str, params: tuple = None, fetch_one: bool = False, fetch_all: bool = True):
    """Ejecutar consulta SQL"""
    connection = get_db_connection()
    if not connection:
        return None
    
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(query, params)
        
        if fetch_one:
            result = cursor.fetchone()
        elif fetch_all:
            result = cursor.fetchall()
        else:
            result = cursor.rowcount
            
        connection.commit()
        return result
    except Error as e:
        print(f"Error ejecutando consulta: {e}")
        return None
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

# Crear la aplicación FastAPI
app = FastAPI(
    title="Gestor de Archivos API",
    description="API para el sistema de gestión de archivos empresarial",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configurar CORS
# CORS: especificar orígenes cuando allow_credentials=True
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"] ,
    expose_headers=["*"]
)

# Handler global para preflight CORS (OPTIONS)
@app.options("/{rest_of_path:path}")
async def cors_preflight_handler(rest_of_path: str = ""):
    return Response(status_code=200)

# Middleware adicional para asegurar headers CORS en todas las respuestas (incluyendo errores)
ALLOWED_ORIGINS = {
    "http://localhost:3000",
    "http://127.0.0.1:3000",
}

@app.middleware("http")
async def ensure_cors_headers(request, call_next):
    origin = request.headers.get("origin")
    if request.method == "OPTIONS":
        response = Response(status_code=200)
    else:
        response = await call_next(request)
    if origin and origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,PATCH,DELETE,OPTIONS"
        acrh = request.headers.get("access-control-request-headers")
        response.headers["Access-Control-Allow-Headers"] = acrh if acrh else "Authorization, Content-Type, *"
        response.headers["Access-Control-Expose-Headers"] = "Authorization, *"
    return response

# Funciones de autorización
def get_current_user(authorization: str = Header(None)):
    """Obtener usuario actual desde el token de autorización"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Token de autorización requerido")
    
    # Extraer token del header Authorization: Bearer <token>
    try:
        token = authorization.split(" ")[1] if authorization.startswith("Bearer ") else authorization
    except IndexError:
        raise HTTPException(status_code=401, detail="Formato de token inválido")
    
    # Buscar usuario por token en la base de datos
    # El token tiene formato: mock_token_{id}_{email}
    try:
        token_parts = token.split("_")
        if len(token_parts) >= 3 and token_parts[0] == "mock" and token_parts[1] == "token":
            user_id = int(token_parts[2])
            query = "SELECT id, nombre, apellido, email, telefono, rol, activo, fecha_creacion, fecha_actualizacion FROM usuarios WHERE id = %s"
            user = execute_query(query, (user_id,), fetch_one=True)
            if user:
                return {
                    "id": user["id"],
                    "nombre": f"{user['nombre']} {user['apellido']}",
                    "email": user["email"],
                    "rol": user["rol"],
                    "activo": bool(user["activo"]),
                    "fecha_creacion": user["fecha_creacion"].isoformat() if user["fecha_creacion"] else None,
                    "fecha_actualizacion": user["fecha_actualizacion"].isoformat() if user["fecha_actualizacion"] else None
                }
    except (ValueError, IndexError):
        pass
    
    raise HTTPException(status_code=401, detail="Token inválido")

def require_admin(current_user: dict = Depends(get_current_user)):
    """Requerir rol de administrador"""
    if current_user["rol"] != "admin":
        raise HTTPException(status_code=403, detail="Se requieren permisos de administrador")
    return current_user

def require_user_or_admin(current_user: dict = Depends(get_current_user)):
    """Permitir usuarios normales y administradores"""
    if current_user["rol"] not in ["admin", "usuario"]:
        raise HTTPException(status_code=403, detail="Permisos insuficientes")
    return current_user

# Modelos Pydantic
class LoginRequest(BaseModel):
    email: str
    password: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

class Usuario(BaseModel):
    id: int
    nombre: str
    email: str
    telefono: Optional[str] = None
    rol: str
    activo: bool
    fecha_creacion: str
    fecha_actualizacion: str

class Factura(BaseModel):
    id: int
    numero_factura: str
    fecha_factura: str
    valor_total: float
    proveedor: str
    concepto: str
    usuario_id: int
    usuario: Optional[Usuario] = None
    fecha_creacion: str
    fecha_actualizacion: str

class Soporte(BaseModel):
    id: int
    nombre: str
    descripcion: Optional[str] = None
    fecha_creacion: str
    fecha_actualizacion: str

class SoporteForm(BaseModel):
    nombre: str
    descripcion: Optional[str] = None

class FacturaForm(BaseModel):
    numero_factura: str
    fecha_factura: str
    valor_total: float
    proveedor: str
    concepto: str
    entidad_id: int
    ambito_id: int

class Archivo(BaseModel):
    id: int
    nombre: str
    tipo: str
    tamaño: int
    factura_id: Optional[int] = None
    soporte_id: Optional[int] = None
    usuario_id: int
    fecha_subida: str
    ruta: str

class ArchivoForm(BaseModel):
    nombre: str
    tipo: str
    tamaño: int
    factura_id: Optional[int] = None
    soporte_id: Optional[int] = None
    usuario_id: int

# Base de datos simulada dinámica
eps_db = [
    { 
        "id": 1, 
        "nombre": "EPS Sura", 
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    { 
        "id": 2, 
        "nombre": "Sanitas", 
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    { 
        "id": 3, 
        "nombre": "Compensar", 
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    }
]

ambitos_db = [
    { 
        "id": 1, 
        "nombre": "Medicina General", 
        "estado": 1,
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    { 
        "id": 2, 
        "nombre": "Especialidades", 
        "estado": 1,
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    { 
        "id": 3, 
        "nombre": "Urgencias", 
        "estado": 1,
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    }
]

usuarios_db = [
    {
        "id": 1,
        "nombre": "Admin Principal",
        "email": "admin1@empresa.com",
        "password": "admin123",
        "rol": "admin",
        "activo": True,
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    {
        "id": 2,
        "nombre": "Facturador Principal",
        "email": "facturador1@empresa.com",
        "password": "facturador123",
        "rol": "usuario",
        "activo": True,
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    {
        "id": 3,
        "nombre": "Facturador Secundario",
        "email": "facturador2@empresa.com",
        "password": "facturador456",
        "rol": "usuario",
        "activo": True,
        "fecha_creacion": "2024-01-15T00:00:00",
        "fecha_actualizacion": "2024-01-15T00:00:00"
    },
    {
        "id": 4,
        "nombre": "Facturador Junior",
        "email": "facturador3@empresa.com",
        "password": "facturador789",
        "rol": "usuario",
        "activo": True,
        "fecha_creacion": "2024-02-01T00:00:00",
        "fecha_actualizacion": "2024-02-01T00:00:00"
    },
    {
        "id": 5,
        "nombre": "Facturador Senior",
        "email": "facturador4@empresa.com",
        "password": "facturador2024",
        "rol": "usuario",
        "activo": True,
        "fecha_creacion": "2024-12-19T00:00:00",
        "fecha_actualizacion": "2024-12-19T00:00:00"
    },
    {
        "id": 6,
        "nombre": "Contador Principal",
        "email": "contador1@empresa.com",
        "password": "contador123",
        "rol": "usuario",
        "activo": True,
        "fecha_creacion": "2024-03-01T00:00:00",
        "fecha_actualizacion": "2024-03-01T00:00:00"
    },
    {
        "id": 7,
        "nombre": "Asistente Contable",
        "email": "asistente1@empresa.com",
        "password": "asistente123",
        "rol": "usuario",
        "activo": True,
        "fecha_creacion": "2024-04-01T00:00:00",
        "fecha_actualizacion": "2024-04-01T00:00:00"
    },
    {
        "id": 8,
        "nombre": "Analista Financiero",
        "email": "analista1@empresa.com",
        "password": "analista123",
        "rol": "usuario",
        "activo": True,
        "fecha_creacion": "2024-05-01T00:00:00",
        "fecha_actualizacion": "2024-05-01T00:00:00"
    }
]

facturas_db = [
    {
        "id": 1,
        "numero_factura": "FAC-2024-001",
        "fecha_factura": "2024-12-15",
        "valor_total": 150000.00,
        "proveedor": "Proveedor ABC",
        "concepto": "Servicios de consultoria",
        "usuario_id": 1,
        "usuario": {
            "id": 1,
            "nombre": "Admin Principal",
            "email": "admin1@empresa.com",
            "rol": "admin",
            "activo": True,
            "fecha_creacion": "2024-01-01T00:00:00",
            "fecha_actualizacion": "2024-01-01T00:00:00"
        },
        "fecha_creacion": "2024-12-15T00:00:00",
        "fecha_actualizacion": "2024-12-15T00:00:00"
    },
    {
        "id": 2,
        "numero_factura": "FAC-2024-002",
        "fecha_factura": "2024-12-20",
        "valor_total": 75000.00,
        "proveedor": "Proveedor XYZ",
        "concepto": "Productos varios",
        "usuario_id": 2,
        "usuario": {
            "id": 2,
            "nombre": "Facturador Principal",
            "email": "facturador1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-01-01T00:00:00",
            "fecha_actualizacion": "2024-01-01T00:00:00"
        },
        "fecha_creacion": "2024-12-20T00:00:00",
        "fecha_actualizacion": "2024-12-20T00:00:00"
    },
    {
        "id": 3,
        "numero_factura": "FAC-2024-003",
        "fecha_factura": "2024-12-10",
        "valor_total": 200000.00,
        "proveedor": "Proveedor DEF",
        "concepto": "Servicios técnicos",
        "usuario_id": 3,
        "usuario": {
            "id": 3,
            "nombre": "Facturador Secundario",
            "email": "facturador2@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-01-15T00:00:00",
            "fecha_actualizacion": "2024-01-15T00:00:00"
        },
        "fecha_creacion": "2024-12-10T00:00:00",
        "fecha_actualizacion": "2024-12-10T00:00:00"
    },
    {
        "id": 4,
        "numero_factura": "FAC-2024-004",
        "fecha_factura": "2024-12-05",
        "valor_total": 125000.00,
        "proveedor": "Proveedor GHI",
        "concepto": "Materiales de oficina",
        "usuario_id": 4,
        "usuario": {
            "id": 4,
            "nombre": "Facturador Junior",
            "email": "facturador3@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-02-01T00:00:00",
            "fecha_actualizacion": "2024-02-01T00:00:00"
        },
        "fecha_creacion": "2024-12-05T00:00:00",
        "fecha_actualizacion": "2024-12-05T00:00:00"
    },
    {
        "id": 5,
        "numero_factura": "FAC-2024-005",
        "fecha_factura": "2024-12-18",
        "valor_total": 300000.00,
        "proveedor": "Proveedor JKL",
        "concepto": "Servicios profesionales",
        "usuario_id": 5,
        "usuario": {
            "id": 5,
            "nombre": "Facturador Senior",
            "email": "facturador4@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-12-19T00:00:00",
            "fecha_actualizacion": "2024-12-19T00:00:00"
        },
        "fecha_creacion": "2024-12-18T00:00:00",
        "fecha_actualizacion": "2024-12-18T00:00:00"
    },
    {
        "id": 6,
        "numero_factura": "FAC-2024-006",
        "fecha_factura": "2024-12-12",
        "valor_total": 180000.00,
        "proveedor": "Proveedor MNO",
        "concepto": "Consultoría técnica",
        "usuario_id": 6,
        "usuario": {
            "id": 6,
            "nombre": "Contador Principal",
            "email": "contador1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-03-01T00:00:00",
            "fecha_actualizacion": "2024-03-01T00:00:00"
        },
        "fecha_creacion": "2024-12-12T00:00:00",
        "fecha_actualizacion": "2024-12-12T00:00:00"
    },
    {
        "id": 7,
        "numero_factura": "FAC-2024-007",
        "fecha_factura": "2024-12-08",
        "valor_total": 95000.00,
        "proveedor": "Proveedor PQR",
        "concepto": "Servicios de mantenimiento",
        "usuario_id": 7,
        "usuario": {
            "id": 7,
            "nombre": "Asistente Contable",
            "email": "asistente1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-04-01T00:00:00",
            "fecha_actualizacion": "2024-04-01T00:00:00"
        },
        "fecha_creacion": "2024-12-08T00:00:00",
        "fecha_actualizacion": "2024-12-08T00:00:00"
    },
    {
        "id": 8,
        "numero_factura": "FAC-2024-008",
        "fecha_factura": "2024-12-22",
        "valor_total": 250000.00,
        "proveedor": "Proveedor STU",
        "concepto": "Servicios de desarrollo",
        "usuario_id": 8,
        "usuario": {
            "id": 8,
            "nombre": "Analista Financiero",
            "email": "analista1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-05-01T00:00:00",
            "fecha_actualizacion": "2024-05-01T00:00:00"
        },
        "fecha_creacion": "2024-12-22T00:00:00",
        "fecha_actualizacion": "2024-12-22T00:00:00"
    },
    {
        "id": 9,
        "numero_factura": "FAC-2024-009",
        "fecha_factura": "2024-12-03",
        "valor_total": 120000.00,
        "proveedor": "Proveedor VWX",
        "concepto": "Servicios de auditoría",
        "usuario_id": 1,
        "usuario": {
            "id": 1,
            "nombre": "Admin Principal",
            "email": "admin1@empresa.com",
            "rol": "admin",
            "activo": True,
            "fecha_creacion": "2024-01-01T00:00:00",
            "fecha_actualizacion": "2024-01-01T00:00:00"
        },
        "fecha_creacion": "2024-12-03T00:00:00",
        "fecha_actualizacion": "2024-12-03T00:00:00"
    },
    {
        "id": 10,
        "numero_factura": "FAC-2024-010",
        "fecha_factura": "2024-12-25",
        "valor_total": 400000.00,
        "proveedor": "Proveedor YZA",
        "concepto": "Servicios de implementación",
        "usuario_id": 2,
        "usuario": {
            "id": 2,
            "nombre": "Facturador Principal",
            "email": "facturador1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-01-01T00:00:00",
            "fecha_actualizacion": "2024-01-01T00:00:00"
        },
        "fecha_creacion": "2024-12-25T00:00:00",
        "fecha_actualizacion": "2024-12-25T00:00:00"
    },
    {
        "id": 11,
        "numero_factura": "FAC-2024-011",
        "fecha_factura": "2024-12-01",
        "valor_total": 85000.00,
        "proveedor": "Proveedor BCD",
        "concepto": "Servicios de limpieza",
        "usuario_id": 3,
        "usuario": {
            "id": 3,
            "nombre": "Facturador Secundario",
            "email": "facturador2@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-01-15T00:00:00",
            "fecha_actualizacion": "2024-01-15T00:00:00"
        },
        "fecha_creacion": "2024-12-01T00:00:00",
        "fecha_actualizacion": "2024-12-01T00:00:00"
    },
    {
        "id": 12,
        "numero_factura": "FAC-2024-012",
        "fecha_factura": "2024-12-07",
        "valor_total": 160000.00,
        "proveedor": "Proveedor EFG",
        "concepto": "Servicios de seguridad",
        "usuario_id": 4,
        "usuario": {
            "id": 4,
            "nombre": "Facturador Junior",
            "email": "facturador3@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-02-01T00:00:00",
            "fecha_actualizacion": "2024-02-01T00:00:00"
        },
        "fecha_creacion": "2024-12-07T00:00:00",
        "fecha_actualizacion": "2024-12-07T00:00:00"
    },
    {
        "id": 13,
        "numero_factura": "FAC-2024-013",
        "fecha_factura": "2024-12-14",
        "valor_total": 220000.00,
        "proveedor": "Proveedor HIJ",
        "concepto": "Servicios de transporte",
        "usuario_id": 5,
        "usuario": {
            "id": 5,
            "nombre": "Facturador Senior",
            "email": "facturador4@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-12-19T00:00:00",
            "fecha_actualizacion": "2024-12-19T00:00:00"
        },
        "fecha_creacion": "2024-12-14T00:00:00",
        "fecha_actualizacion": "2024-12-14T00:00:00"
    },
    {
        "id": 14,
        "numero_factura": "FAC-2024-014",
        "fecha_factura": "2024-12-19",
        "valor_total": 110000.00,
        "proveedor": "Proveedor KLM",
        "concepto": "Servicios de comunicación",
        "usuario_id": 6,
        "usuario": {
            "id": 6,
            "nombre": "Contador Principal",
            "email": "contador1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-03-01T00:00:00",
            "fecha_actualizacion": "2024-03-01T00:00:00"
        },
        "fecha_creacion": "2024-12-19T00:00:00",
        "fecha_actualizacion": "2024-12-19T00:00:00"
    },
    {
        "id": 15,
        "numero_factura": "FAC-2024-015",
        "fecha_factura": "2024-12-26",
        "valor_total": 350000.00,
        "proveedor": "Proveedor NOP",
        "concepto": "Servicios de marketing",
        "usuario_id": 7,
        "usuario": {
            "id": 7,
            "nombre": "Asistente Contable",
            "email": "asistente1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-04-01T00:00:00",
            "fecha_actualizacion": "2024-04-01T00:00:00"
        },
        "fecha_creacion": "2024-12-26T00:00:00",
        "fecha_actualizacion": "2024-12-26T00:00:00"
    },
    {
        "id": 16,
        "numero_factura": "FAC-2024-016",
        "fecha_factura": "2024-12-09",
        "valor_total": 140000.00,
        "proveedor": "Proveedor QRS",
        "concepto": "Servicios de capacitación",
        "usuario_id": 8,
        "usuario": {
            "id": 8,
            "nombre": "Analista Financiero",
            "email": "analista1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-05-01T00:00:00",
            "fecha_actualizacion": "2024-05-01T00:00:00"
        },
        "fecha_creacion": "2024-12-09T00:00:00",
        "fecha_actualizacion": "2024-12-09T00:00:00"
    },
    {
        "id": 17,
        "numero_factura": "FAC-2024-017",
        "fecha_factura": "2024-12-11",
        "valor_total": 190000.00,
        "proveedor": "Proveedor TUV",
        "concepto": "Servicios de logística",
        "usuario_id": 1,
        "usuario": {
            "id": 1,
            "nombre": "Admin Principal",
            "email": "admin1@empresa.com",
            "rol": "admin",
            "activo": True,
            "fecha_creacion": "2024-01-01T00:00:00",
            "fecha_actualizacion": "2024-01-01T00:00:00"
        },
        "fecha_creacion": "2024-12-11T00:00:00",
        "fecha_actualizacion": "2024-12-11T00:00:00"
    },
    {
        "id": 18,
        "numero_factura": "FAC-2024-018",
        "fecha_factura": "2024-12-16",
        "valor_total": 270000.00,
        "proveedor": "Proveedor WXY",
        "concepto": "Servicios de IT",
        "usuario_id": 2,
        "usuario": {
            "id": 2,
            "nombre": "Facturador Principal",
            "email": "facturador1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-01-01T00:00:00",
            "fecha_actualizacion": "2024-01-01T00:00:00"
        },
        "fecha_creacion": "2024-12-16T00:00:00",
        "fecha_actualizacion": "2024-12-16T00:00:00"
    },
    {
        "id": 19,
        "numero_factura": "FAC-2024-019",
        "fecha_factura": "2024-12-21",
        "valor_total": 130000.00,
        "proveedor": "Proveedor ZAB",
        "concepto": "Servicios de recursos humanos",
        "usuario_id": 3,
        "usuario": {
            "id": 3,
            "nombre": "Facturador Secundario",
            "email": "facturador2@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-01-15T00:00:00",
            "fecha_actualizacion": "2024-01-15T00:00:00"
        },
        "fecha_creacion": "2024-12-21T00:00:00",
        "fecha_actualizacion": "2024-12-21T00:00:00"
    },
    {
        "id": 20,
        "numero_factura": "FAC-2024-020",
        "fecha_factura": "2024-12-04",
        "valor_total": 170000.00,
        "proveedor": "Proveedor CDE",
        "concepto": "Servicios de calidad",
        "usuario_id": 4,
        "usuario": {
            "id": 4,
            "nombre": "Facturador Junior",
            "email": "facturador3@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-02-01T00:00:00",
            "fecha_actualizacion": "2024-02-01T00:00:00"
        },
        "fecha_creacion": "2024-12-04T00:00:00",
        "fecha_actualizacion": "2024-12-04T00:00:00"
    },
    {
        "id": 21,
        "numero_factura": "FAC-2024-021",
        "fecha_factura": "2024-12-13",
        "valor_total": 210000.00,
        "proveedor": "Proveedor FGH",
        "concepto": "Servicios de producción",
        "usuario_id": 5,
        "usuario": {
            "id": 5,
            "nombre": "Facturador Senior",
            "email": "facturador4@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-12-19T00:00:00",
            "fecha_actualizacion": "2024-12-19T00:00:00"
        },
        "fecha_creacion": "2024-12-13T00:00:00",
        "fecha_actualizacion": "2024-12-13T00:00:00"
    },
    {
        "id": 22,
        "numero_factura": "FAC-2024-022",
        "fecha_factura": "2024-12-17",
        "valor_total": 100000.00,
        "proveedor": "Proveedor IJK",
        "concepto": "Servicios de ventas",
        "usuario_id": 6,
        "usuario": {
            "id": 6,
            "nombre": "Contador Principal",
            "email": "contador1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-03-01T00:00:00",
            "fecha_actualizacion": "2024-03-01T00:00:00"
        },
        "fecha_creacion": "2024-12-17T00:00:00",
        "fecha_actualizacion": "2024-12-17T00:00:00"
    },
    {
        "id": 23,
        "numero_factura": "FAC-2024-023",
        "fecha_factura": "2024-12-23",
        "valor_total": 320000.00,
        "proveedor": "Proveedor LMN",
        "concepto": "Servicios de investigación",
        "usuario_id": 7,
        "usuario": {
            "id": 7,
            "nombre": "Asistente Contable",
            "email": "asistente1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-04-01T00:00:00",
            "fecha_actualizacion": "2024-04-01T00:00:00"
        },
        "fecha_creacion": "2024-12-23T00:00:00",
        "fecha_actualizacion": "2024-12-23T00:00:00"
    },
    {
        "id": 24,
        "numero_factura": "FAC-2024-024",
        "fecha_factura": "2024-12-06",
        "valor_total": 150000.00,
        "proveedor": "Proveedor OPQ",
        "concepto": "Servicios de administración",
        "usuario_id": 8,
        "usuario": {
            "id": 8,
            "nombre": "Analista Financiero",
            "email": "analista1@empresa.com",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "2024-05-01T00:00:00",
            "fecha_actualizacion": "2024-05-01T00:00:00"
        },
        "fecha_creacion": "2024-12-06T00:00:00",
        "fecha_actualizacion": "2024-12-06T00:00:00"
    }
]

soportes_db = [
    {
        "id": 1,
        "nombre": "Factura",
        "descripcion": "Documento de facturacion",
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    {
        "id": 2,
        "nombre": "Recibo",
        "descripcion": "Comprobante de pago",
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    },
    {
        "id": 3,
        "nombre": "Contrato",
        "descripcion": "Documento contractual",
        "fecha_creacion": "2024-01-01T00:00:00",
        "fecha_actualizacion": "2024-01-01T00:00:00"
    }
]

# Endpoints de autenticación
@app.post("/auth/login", response_model=AuthResponse)
async def login(request: LoginRequest):
    """Iniciar sesión con email y password"""
    query = "SELECT id, nombre, apellido, email, telefono, password_hash, rol, activo, fecha_creacion, fecha_actualizacion FROM usuarios WHERE email = %s"
    user = execute_query(query, (request.email,), fetch_one=True)
    
    if not user:
        print(f"❌ Usuario no encontrado: {request.email}")
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    
    # Verificar si el usuario está activo
    if not user.get('activo', True):
        print(f"❌ Usuario inactivo: {request.email}")
        raise HTTPException(status_code=401, detail="Usuario inactivo")
    
    # Verificar password
    # Si el password_hash es igual al password enviado (texto plano), aceptar
    # Si es un hash MD5, verificar con MD5
    # En producción, usar bcrypt u otro método seguro
    password_hash = user.get('password_hash', '')
    
    print(f"✅ Usuario encontrado: {request.email}")
    print(f"   Password hash en BD: {password_hash[:50]}...")
    print(f"   Password ingresado: {request.password}")
    
    # Aceptar si el password_hash es igual al password (texto plano)
    # O si es un hash MD5 del password
    password_valid = False
    
    if password_hash == request.password:
        # Password en texto plano
        password_valid = True
        print("   ✅ Password en texto plano coincidente")
    elif len(password_hash) > 32:
        # Probablemente un hash MD5 - verificar
        md5_hash = hashlib.md5(request.password.encode()).hexdigest()
        if password_hash.startswith(md5_hash[:32]):
            password_valid = True
            print("   ✅ Password hash MD5 coincidente")
    
    if not password_valid:
        print(f"❌ Password incorrecto para: {request.email}")
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")
    
    # Generar token
    token = f"mock_token_{user['id']}_{user['email']}"
    
    return AuthResponse(
        access_token=token,
        token_type="Bearer",
        user={
            "id": user["id"],
            "nombre": f"{user['nombre']} {user['apellido']}",
            "email": user["email"],
            "rol": user["rol"],
            "activo": bool(user["activo"]),
            "fecha_creacion": user["fecha_creacion"].isoformat() if user["fecha_creacion"] else None,
            "fecha_actualizacion": user["fecha_actualizacion"].isoformat() if user["fecha_actualizacion"] else None
        }
    )

@app.post("/auth/logout")
async def logout():
    """Cerrar sesión"""
    return {"message": "Logout exitoso"}

@app.get("/auth/me", response_model=Usuario)
async def get_current_user():
    """Obtener usuario actual"""
    return usuarios_db[0]

# Endpoints de usuarios
@app.get("/usuarios")
async def get_usuarios(current_user: dict = Depends(require_admin)):
    """Listar usuarios con paginación - Solo administradores"""
    query = "SELECT id, CONCAT(nombre, ' ', apellido) as nombre, email, telefono, rol, activo, fecha_creacion, fecha_actualizacion FROM usuarios ORDER BY id"
    result = execute_query(query)
    return {
        "data": result if result else [],
        "total": len(result) if result else 0,
        "page": 1,
        "per_page": 10,
        "total_pages": 1
    }

@app.get("/usuarios/{id}", response_model=Usuario)
async def get_usuario(id: int, current_user: dict = Depends(require_admin)):
    """Obtener usuario por ID - Solo administradores"""
    query = "SELECT id, CONCAT(nombre, ' ', apellido) as nombre, email, rol, activo, fecha_creacion, fecha_actualizacion FROM usuarios WHERE id = %s"
    result = execute_query(query, (id,), fetch_one=True)
    if not result:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return result

@app.post("/usuarios", response_model=Usuario)
async def create_usuario(usuario: dict, current_user: dict = Depends(require_admin)):
    """Crear nuevo usuario - Solo administradores"""
    # Separar nombre y apellido
    nombre_completo = usuario["nombre"].split(" ", 1)
    nombre = nombre_completo[0]
    apellido = nombre_completo[1] if len(nombre_completo) > 1 else ""
    
    query = "INSERT INTO usuarios (nombre, apellido, email, password_hash, telefono, rol, activo, fecha_creacion) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)"
    params = (nombre, apellido, usuario["email"], usuario.get("password", ""), usuario.get("telefono"), usuario["rol"], usuario["activo"], datetime.now())
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        new_id = cursor.lastrowid
        
        # Obtener el registro creado
        query_select = "SELECT id, CONCAT(nombre, ' ', apellido) as nombre, email, telefono, rol, activo, fecha_creacion, fecha_actualizacion FROM usuarios WHERE id = %s"
        result = execute_query(query_select, (new_id,), fetch_one=True)
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error creando usuario: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.put("/usuarios/{id}", response_model=Usuario)
async def update_usuario(id: int, usuario: dict, current_user: dict = Depends(require_admin)):
    """Actualizar usuario - Solo administradores"""
    # Separar nombre y apellido
    nombre_completo = usuario["nombre"].split(" ", 1)
    nombre = nombre_completo[0]
    apellido = nombre_completo[1] if len(nombre_completo) > 1 else ""
    
    query = "UPDATE usuarios SET nombre = %s, apellido = %s, email = %s, telefono = %s, rol = %s, activo = %s WHERE id = %s"
    params = (nombre, apellido, usuario["email"], usuario.get("telefono"), usuario["rol"], usuario["activo"], id)
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        
        # Si se proporciona password, actualizarlo también
        if "password" in usuario and usuario["password"]:
            query_password = "UPDATE usuarios SET password_hash = %s WHERE id = %s"
            cursor.execute(query_password, (usuario["password"], id))
            connection.commit()
        
        # Obtener el registro actualizado
        query_select = "SELECT id, CONCAT(nombre, ' ', apellido) as nombre, email, telefono, rol, activo, fecha_creacion, fecha_actualizacion FROM usuarios WHERE id = %s"
        result = execute_query(query_select, (id,), fetch_one=True)
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error actualizando usuario: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.delete("/usuarios/{id}")
async def delete_usuario(id: int, current_user: dict = Depends(require_admin)):
    """Eliminar usuario - Solo administradores"""
    query = "DELETE FROM usuarios WHERE id = %s"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, (id,))
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        
        return {"message": "Usuario eliminado"}
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error eliminando usuario: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

# Endpoints de facturas
@app.get("/facturas")
async def get_facturas(current_user: dict = Depends(require_user_or_admin)):
    """Listar facturas con paginación - Usuarios y administradores"""
    query = """
    SELECT f.id, f.numero_factura, f.fecha_carga, f.estado, f.usuario_id, f.entidad_id, f.ambito_id, 
           f.fecha_creacion, f.archivo_pdf,
           CONCAT(u.nombre, ' ', u.apellido) as usuario_nombre,
           e.nombre as entidad_nombre,
           a.nombre as ambito_nombre
    FROM facturas f
    LEFT JOIN usuarios u ON f.usuario_id = u.id
    LEFT JOIN entidades e ON f.entidad_id = e.id_entidad
    LEFT JOIN ambitos_atencion a ON f.ambito_id = a.id_ambito
    ORDER BY f.id DESC
    """
    result = execute_query(query)
    
    # Transformar los datos para que coincidan con el formato esperado por el frontend
    facturas_formatted = []
    if result:
        for factura in result:
            facturas_formatted.append({
                "id": factura["id"],
                "numero_factura": factura["numero_factura"],
                "fecha_factura": factura["fecha_carga"].isoformat() if factura["fecha_carga"] else None,
                "valor_total": 0.0,  # No hay campo valor_total en la tabla
                "proveedor": "",  # No hay campo proveedor en la tabla
                "concepto": "",  # No hay campo concepto en la tabla
                "usuario_id": factura["usuario_id"],
                "usuario": {
                    "id": factura["usuario_id"],
                    "nombre": factura["usuario_nombre"] or "Usuario",
                    "email": "",
                    "rol": "usuario",
                    "activo": True,
                    "fecha_creacion": "",
                    "fecha_actualizacion": ""
                },
                "entidad_id": factura["entidad_id"],
                "ambito_id": factura["ambito_id"],
                "estado": factura["estado"],
                "archivo_pdf": factura["archivo_pdf"],
                "fecha_creacion": factura["fecha_creacion"].isoformat() if factura["fecha_creacion"] else None,
                "fecha_actualizacion": factura["fecha_creacion"].isoformat() if factura["fecha_creacion"] else None
            })
    
    return {
        "data": facturas_formatted,
        "total": len(facturas_formatted),
        "page": 1,
        "per_page": 10,
        "total_pages": 1
    }

@app.get("/facturas/{id}", response_model=Factura)
async def get_factura(id: int, current_user: dict = Depends(require_user_or_admin)):
    """Obtener factura por ID - Usuarios y administradores"""
    query = """
    SELECT f.id, f.numero_factura, f.fecha_carga, f.estado, f.usuario_id, f.entidad_id, f.ambito_id, 
           f.fecha_creacion, f.archivo_pdf,
           CONCAT(u.nombre, ' ', u.apellido) as usuario_nombre,
           e.nombre as entidad_nombre,
           a.nombre as ambito_nombre
    FROM facturas f
    LEFT JOIN usuarios u ON f.usuario_id = u.id
    LEFT JOIN entidades e ON f.entidad_id = e.id_entidad
    LEFT JOIN ambitos_atencion a ON f.ambito_id = a.id_ambito
    WHERE f.id = %s
    """
    result = execute_query(query, (id,), fetch_one=True)
    
    if not result:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    
    # Transformar los datos para que coincidan con el formato esperado
    factura_formatted = {
        "id": result["id"],
        "numero_factura": result["numero_factura"],
        "fecha_factura": result["fecha_carga"].isoformat() if result["fecha_carga"] else None,
        "valor_total": 0.0,
        "proveedor": "",
        "concepto": "",
        "usuario_id": result["usuario_id"],
        "usuario": {
            "id": result["usuario_id"],
            "nombre": result["usuario_nombre"] or "Usuario",
            "email": "",
            "rol": "usuario",
            "activo": True,
            "fecha_creacion": "",
            "fecha_actualizacion": ""
        },
        "entidad_id": result["entidad_id"],
        "ambito_id": result["ambito_id"],
        "estado": result["estado"],
        "archivo_pdf": result["archivo_pdf"],
        "fecha_creacion": result["fecha_creacion"].isoformat() if result["fecha_creacion"] else None,
        "fecha_actualizacion": result["fecha_creacion"].isoformat() if result["fecha_creacion"] else None
    }
    
    return factura_formatted

@app.post("/facturas", response_model=Factura)
async def create_factura(
    numero_factura: str = Form(...),
    fecha_factura: str = Form(...),
    valor_total: float = Form(...),
    proveedor: str = Form(...),
    concepto: str = Form(...),
    entidad_id: int = Form(...),
    ambito_id: int = Form(...),
    archivo_pdf: Optional[UploadFile] = File(None),
    current_user: dict = Depends(require_user_or_admin)
):
    """Crear nueva factura con soporte para archivos - Usuarios y administradores"""
    query = """
    INSERT INTO facturas (numero_factura, fecha_carga, estado, usuario_id, entidad_id, ambito_id, fecha_creacion, archivo_pdf) 
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """
    
    # Convertir fecha_factura a datetime
    fecha_carga = datetime.strptime(fecha_factura, "%Y-%m-%d") if fecha_factura else datetime.now()
    
    # Procesar archivo si existe
    archivo_path = None
    if archivo_pdf and archivo_pdf.filename:
        # En un sistema real, guardarías el archivo en el sistema de archivos
        archivo_path = f"archivos/{numero_factura}_{proveedor}.pdf"
    
    params = (
        numero_factura,
        fecha_carga,
        "PENDIENTE",  # Estado por defecto
        current_user["id"],
        entidad_id,
        ambito_id,
        datetime.now(),
        archivo_path
    )
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        new_id = cursor.lastrowid
        
        # Obtener el registro creado con joins
        query_select = """
        SELECT f.id, f.numero_factura, f.fecha_carga, f.estado, f.usuario_id, f.entidad_id, f.ambito_id, 
               f.fecha_creacion, f.archivo_pdf,
               CONCAT(u.nombre, ' ', u.apellido) as usuario_nombre,
               e.nombre as entidad_nombre,
               a.nombre as ambito_nombre
        FROM facturas f
        LEFT JOIN usuarios u ON f.usuario_id = u.id
        LEFT JOIN entidades e ON f.entidad_id = e.id_entidad
        LEFT JOIN ambitos_atencion a ON f.ambito_id = a.id_ambito
        WHERE f.id = %s
        """
        result = execute_query(query_select, (new_id,), fetch_one=True)
        
        if not result:
            raise HTTPException(status_code=500, detail="Error obteniendo factura creada")
        
        # Transformar los datos para que coincidan con el formato esperado
        factura_formatted = {
            "id": result["id"],
            "numero_factura": result["numero_factura"],
            "fecha_factura": result["fecha_carga"].isoformat() if result["fecha_carga"] else None,
            "valor_total": valor_total,  # Usar el valor enviado desde el frontend
            "proveedor": proveedor,  # Usar el proveedor enviado desde el frontend
            "concepto": concepto,  # Usar el concepto enviado desde el frontend
            "usuario_id": result["usuario_id"],
            "usuario": {
                "id": result["usuario_id"],
                "nombre": result["usuario_nombre"] or "Usuario",
                "email": "",
                "rol": "usuario",
                "activo": True,
                "fecha_creacion": "",
                "fecha_actualizacion": ""
            },
            "entidad_id": result["entidad_id"],
            "ambito_id": result["ambito_id"],
            "estado": result["estado"],
            "archivo_pdf": result["archivo_pdf"],
            "fecha_creacion": result["fecha_creacion"].isoformat() if result["fecha_creacion"] else None,
            "fecha_actualizacion": result["fecha_creacion"].isoformat() if result["fecha_creacion"] else None
        }
        
        return factura_formatted
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error creando factura: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.put("/facturas/{id}", response_model=Factura)
async def update_factura(id: int, factura: dict, current_user: dict = Depends(require_admin)):
    """Actualizar factura - Solo administradores"""
    query = """
    UPDATE facturas 
    SET numero_factura = %s, fecha_carga = %s, entidad_id = %s, ambito_id = %s, estado = %s
    WHERE id = %s
    """
    
    # Convertir fecha_factura a datetime
    fecha_carga = datetime.strptime(factura["fecha_factura"], "%Y-%m-%d") if factura.get("fecha_factura") else datetime.now()
    
    params = (
        factura["numero_factura"],
        fecha_carga,
        factura.get("entidad_id"),
        factura.get("ambito_id"),
        factura.get("estado", "PENDIENTE"),
        id
    )
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Factura no encontrada")
        
        # Obtener el registro actualizado con joins
        query_select = """
        SELECT f.id, f.numero_factura, f.fecha_carga, f.estado, f.usuario_id, f.entidad_id, f.ambito_id, 
               f.fecha_creacion, f.archivo_pdf,
               CONCAT(u.nombre, ' ', u.apellido) as usuario_nombre,
               e.nombre as entidad_nombre,
               a.nombre as ambito_nombre
        FROM facturas f
        LEFT JOIN usuarios u ON f.usuario_id = u.id
        LEFT JOIN entidades e ON f.entidad_id = e.id_entidad
        LEFT JOIN ambitos_atencion a ON f.ambito_id = a.id_ambito
        WHERE f.id = %s
        """
        result = execute_query(query_select, (id,), fetch_one=True)
        
        if not result:
            raise HTTPException(status_code=404, detail="Factura no encontrada")
        
        # Transformar los datos para que coincidan con el formato esperado
        factura_formatted = {
            "id": result["id"],
            "numero_factura": result["numero_factura"],
            "fecha_factura": result["fecha_carga"].isoformat() if result["fecha_carga"] else None,
            "valor_total": 0.0,
            "proveedor": "",
            "concepto": "",
            "usuario_id": result["usuario_id"],
            "usuario": {
                "id": result["usuario_id"],
                "nombre": result["usuario_nombre"] or "Usuario",
                "email": "",
                "rol": "usuario",
                "activo": True,
                "fecha_creacion": "",
                "fecha_actualizacion": ""
            },
            "entidad_id": result["entidad_id"],
            "ambito_id": result["ambito_id"],
            "estado": result["estado"],
            "archivo_pdf": result["archivo_pdf"],
            "fecha_creacion": result["fecha_creacion"].isoformat() if result["fecha_creacion"] else None,
            "fecha_actualizacion": result["fecha_creacion"].isoformat() if result["fecha_creacion"] else None
        }
        
        return factura_formatted
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error actualizando factura: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.delete("/facturas/{id}")
async def delete_factura(id: int, current_user: dict = Depends(require_admin)):
    """Eliminar factura - Solo administradores"""
    query = "DELETE FROM facturas WHERE id = %s"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, (id,))
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Factura no encontrada")
        
        return {"message": "Factura eliminada"}
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error eliminando factura: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

# Endpoints de soportes (simplificados)
@app.get("/soportes")
async def get_soportes(current_user: dict = Depends(require_user_or_admin)):
    """Listar soportes devolviendo id, nombre, estado, fecha_subida"""
    query = """
    SELECT s.id, s.nombre_asignado AS nombre, s.estado, s.fecha_subida
    FROM soportes s
    ORDER BY s.id DESC
    """
    result = execute_query(query)
    if not result:
        return []
    return [
        {
            "id": r["id"],
            "nombre": r["nombre"],
            "estado": r["estado"],
            "fecha_subida": r["fecha_subida"].isoformat() if r["fecha_subida"] else None,
        }
        for r in result
    ]

@app.get("/soportes/{id}")
async def get_soporte(id: int, current_user: dict = Depends(require_user_or_admin)):
    """Obtener soporte por ID devolviendo id, nombre, estado, fecha_subida"""
    query = """
    SELECT s.id, s.nombre_asignado AS nombre, s.estado, s.fecha_subida
    FROM soportes s
    WHERE s.id = %s
    """
    result = execute_query(query, (id,), fetch_one=True)
    if not result:
        raise HTTPException(status_code=404, detail="Soporte no encontrado")
    return {
        "id": result["id"],
        "nombre": result["nombre"],
        "estado": result["estado"],
        "fecha_subida": result["fecha_subida"].isoformat() if result["fecha_subida"] else None,
    }

@app.post("/soportes")
async def create_soporte(soporte: dict, current_user: dict = Depends(require_user_or_admin)):
    """Crear soporte recibiendo solo nombre y estado"""
    nombre = soporte.get("nombre")
    estado = soporte.get("estado", "PENDIENTE")
    if not nombre or not isinstance(nombre, str) or not nombre.strip():
        raise HTTPException(status_code=422, detail="El nombre es requerido")
    if not isinstance(estado, str) or estado.strip() == "":
        raise HTTPException(status_code=422, detail="El estado es requerido")
    query = """
    INSERT INTO soportes (nombre_asignado, estado, fecha_subida)
    VALUES (%s, %s, %s)
    """
    params = (nombre.strip(), estado, datetime.now())
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        new_id = cursor.lastrowid
        select_q = "SELECT id, nombre_asignado AS nombre, estado, fecha_subida FROM soportes WHERE id = %s"
        result = execute_query(select_q, (new_id,), fetch_one=True)
        return {
            "id": result["id"],
            "nombre": result["nombre"],
            "estado": result["estado"],
            "fecha_subida": result["fecha_subida"].isoformat() if result["fecha_subida"] else None,
        }
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error creando soporte: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.put("/soportes/{id}")
async def update_soporte(id: int, soporte: dict, current_user: dict = Depends(require_admin)):
    """Actualizar soporte: solo nombre y estado"""
    nombre = soporte.get("nombre")
    estado = soporte.get("estado")
    if not nombre or not isinstance(nombre, str) or not nombre.strip():
        raise HTTPException(status_code=422, detail="El nombre es requerido")
    if not estado or not isinstance(estado, str):
        raise HTTPException(status_code=422, detail="El estado es requerido")
    query = """
    UPDATE soportes 
    SET nombre_asignado = %s, estado = %s
    WHERE id = %s
    """
    params = (nombre.strip(), estado, id)
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Soporte no encontrado")
        
        select_q = """
        SELECT id, nombre_asignado AS nombre, estado, fecha_subida 
        FROM soportes WHERE id = %s
        """
        result = execute_query(select_q, (id,), fetch_one=True)
        return {
            "id": result["id"],
            "nombre": result["nombre"],
            "estado": result["estado"],
            "fecha_subida": result["fecha_subida"].isoformat() if result["fecha_subida"] else None,
        }
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error actualizando soporte: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.delete("/soportes/{id}")
async def delete_soporte(id: int, current_user: dict = Depends(require_admin)):
    """Eliminar soporte - Solo administradores"""
    query = "DELETE FROM soportes WHERE id = %s"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, (id,))
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Soporte no encontrado")
        
        return {"message": "Soporte eliminado"}
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error eliminando soporte: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

# Endpoint de estadísticas del dashboard
@app.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(require_user_or_admin)):
    """Obtener estadísticas principales del dashboard - Usuarios y administradores"""
    from datetime import datetime
    
    # Obtener mes actual
    mes_actual = datetime.now().month
    año_actual = datetime.now().year
    
    # Filtrar facturas del mes actual
    facturas_mes_actual = [
        f for f in facturas_db 
        if datetime.strptime(f["fecha_factura"], "%Y-%m-%d").month == mes_actual and 
           datetime.strptime(f["fecha_factura"], "%Y-%m-%d").year == año_actual
    ]
    
    # Contar usuarios activos
    usuarios_activos = len([u for u in usuarios_db if u["activo"]])
    
    return {
        "total_facturas": len(facturas_db),
        "total_usuarios": usuarios_activos,
        "total_archivos": len(archivos_db),  # Conteo real de archivos
        "facturas_mes_actual": len(facturas_mes_actual),
        "archivos_subidos": len(archivos_db),  # Conteo real de archivos
        "usuarios_activos": usuarios_activos,
        "valor_total_mes": sum(f["valor_total"] for f in facturas_mes_actual)
    }

# Endpoint específico para resumen del sidebar
@app.get("/dashboard/resumen")
async def get_dashboard_resumen():
    """Obtener resumen para el sidebar del dashboard"""
    from datetime import datetime
    
    # Obtener mes actual
    mes_actual = datetime.now().month
    año_actual = datetime.now().year
    
    # Filtrar facturas del mes actual
    facturas_mes_actual = [
        f for f in facturas_db 
        if datetime.strptime(f["fecha_factura"], "%Y-%m-%d").month == mes_actual and 
           datetime.strptime(f["fecha_factura"], "%Y-%m-%d").year == año_actual
    ]
    
    # Contar usuarios activos
    usuarios_activos = len([u for u in usuarios_db if u["activo"]])
    
    return {
        "facturas_este_mes": len(facturas_mes_actual),
        "archivos_subidos": len(archivos_db),  # Conteo real de archivos
        "usuarios_activos": usuarios_activos
    }

# Endpoint para métricas detalladas del dashboard
@app.get("/dashboard/metricas")
async def get_dashboard_metricas():
    """Obtener métricas detalladas para las tarjetas del dashboard"""
    from datetime import datetime
    
    # Obtener mes actual
    mes_actual = datetime.now().month
    año_actual = datetime.now().year
    
    # Filtrar facturas del mes actual
    facturas_mes_actual = [
        f for f in facturas_db 
        if datetime.strptime(f["fecha_factura"], "%Y-%m-%d").month == mes_actual and 
           datetime.strptime(f["fecha_factura"], "%Y-%m-%d").year == año_actual
    ]
    
    # Contar usuarios activos
    usuarios_activos = len([u for u in usuarios_db if u["activo"]])
    
    # Calcular cambios porcentuales (simulados)
    cambio_facturas = "+12%"
    cambio_usuarios = "+3"
    cambio_archivos = "+28"
    cambio_valor = "+15%"
    
    return {
        "total_facturas": {
            "valor": len(facturas_db),
            "cambio": cambio_facturas,
            "tendencia": "positiva"
        },
        "usuarios_activos": {
            "valor": usuarios_activos,
            "cambio": cambio_usuarios,
            "tendencia": "positiva"
        },
        "archivos_subidos": {
            "valor": len(archivos_db),  # Conteo real de archivos
            "cambio": cambio_archivos,
            "tendencia": "positiva"
        },
        "valor_total_mes": {
            "valor": sum(f["valor_total"] for f in facturas_mes_actual),
            "cambio": cambio_valor,
            "tendencia": "positiva"
        }
    }

# Endpoint mejorado para datos completos del dashboard
@app.get("/dashboard/datos-completos")
async def get_dashboard_datos_completos():
    """Obtener datos completos y realistas del dashboard desde datos simulados mejorados"""
    from datetime import datetime
    
    # Obtener mes actual
    mes_actual = datetime.now().month
    año_actual = datetime.now().year
    
    # Filtrar facturas del mes actual
    facturas_mes_actual = [
        f for f in facturas_db 
        if datetime.strptime(f["fecha_factura"], "%Y-%m-%d").month == mes_actual and 
           datetime.strptime(f["fecha_factura"], "%Y-%m-%d").year == año_actual
    ]
    
    # Contar usuarios activos
    usuarios_activos = len([u for u in usuarios_db if u["activo"]])
    
    # Facturas recientes (últimas 5)
    facturas_recientes = sorted(facturas_db, key=lambda x: x["fecha_creacion"], reverse=True)[:5]
    
    # Usuarios activos con detalles
    usuarios_detalle = [u for u in usuarios_db if u["activo"]][:10]
    
    # Estadísticas por mes (últimos 6 meses) - simuladas
    estadisticas_mensuales = []
    for i in range(6):
        mes = mes_actual - i
        año = año_actual
        if mes <= 0:
            mes += 12
            año -= 1
        
        facturas_mes = [
            f for f in facturas_db 
            if datetime.strptime(f["fecha_factura"], "%Y-%m-%d").month == mes and 
               datetime.strptime(f["fecha_factura"], "%Y-%m-%d").year == año
        ]
        
        estadisticas_mensuales.append({
            "mes": mes,
            "año": año,
            "cantidad_facturas": len(facturas_mes)
        })
    
    # Top proveedores (más facturas)
    proveedores_count = {}
    for factura in facturas_db:
        proveedor = factura["proveedor"]
        proveedores_count[proveedor] = proveedores_count.get(proveedor, 0) + 1
    
    top_proveedores = sorted(proveedores_count.items(), key=lambda x: x[1], reverse=True)[:5]
    
    return {
        "estadisticas_principales": {
            "total_facturas": len(facturas_db),
            "usuarios_activos": usuarios_activos,
            "archivos_subidos": len(archivos_db),  # Conteo real de archivos
            "facturas_mes_actual": len(facturas_mes_actual)
        },
        "facturas_recientes": [
            {
                "id": f["id"],
                "numero_factura": f["numero_factura"],
                "fecha_carga": f["fecha_creacion"],
                "proveedor": f["proveedor"],
                "concepto": f["concepto"],
                "usuario": f["usuario"]["nombre"],
                "rol_usuario": f["usuario"]["rol"]
            } for f in facturas_recientes
        ],
        "usuarios_activos": [
            {
                "id": u["id"],
                "nombre": u["nombre"],
                "email": u["email"],
                "rol": u["rol"],
                "fecha_creacion": u["fecha_creacion"]
            } for u in usuarios_detalle
        ],
        "estadisticas_mensuales": estadisticas_mensuales,
        "top_proveedores": [
            {
                "proveedor": p[0],
                "cantidad_facturas": p[1]
            } for p in top_proveedores
        ],
        "ultima_actualizacion": datetime.now().isoformat()
    }

# Base de datos simulada para archivos
archivos_db = [
    {
        "id": 1,
        "nombre": "factura_001.pdf",
        "tipo": "application/pdf",
        "tamaño": 245760,
        "factura_id": 1,
        "soporte_id": 1,
        "usuario_id": 1,
        "fecha_subida": "2024-12-15T10:30:00",
        "ruta": "/uploads/facturas/factura_001.pdf"
    },
    {
        "id": 2,
        "nombre": "recibo_002.pdf",
        "tipo": "application/pdf",
        "tamaño": 189440,
        "factura_id": 2,
        "soporte_id": 2,
        "usuario_id": 2,
        "fecha_subida": "2024-12-20T14:15:00",
        "ruta": "/uploads/recibos/recibo_002.pdf"
    },
    {
        "id": 3,
        "nombre": "contrato_003.pdf",
        "tipo": "application/pdf",
        "tamaño": 512000,
        "factura_id": 3,
        "soporte_id": 3,
        "usuario_id": 3,
        "fecha_subida": "2024-12-10T09:45:00",
        "ruta": "/uploads/contratos/contrato_003.pdf"
    },
    {
        "id": 4,
        "nombre": "documento_dashboard_test.pdf",
        "tipo": "application/pdf",
        "tamaño": 204800,
        "factura_id": 25,
        "soporte_id": 1,
        "usuario_id": 1,
        "fecha_subida": "2024-12-26T14:50:00",
        "ruta": "/uploads/documento_dashboard_test.pdf"
    }
]

# Endpoints de archivos
@app.get("/archivos")
async def get_archivos(current_user: dict = Depends(require_user_or_admin)):
    """Listar archivos - Usuarios y administradores"""
    return archivos_db

@app.post("/archivos/upload", response_model=Archivo)
async def upload_archivo(archivo_data: ArchivoForm, current_user: dict = Depends(require_user_or_admin)):
    """Subir archivo - Usuarios y administradores"""
    # Generar nuevo ID
    new_id = max([a["id"] for a in archivos_db]) + 1 if archivos_db else 1
    
    # Crear nuevo archivo
    nuevo_archivo = {
        "id": new_id,
        "nombre": archivo_data.nombre,
        "tipo": archivo_data.tipo,
        "tamaño": archivo_data.tamaño,
        "factura_id": archivo_data.factura_id,
        "soporte_id": archivo_data.soporte_id,
        "usuario_id": archivo_data.usuario_id,
        "fecha_subida": datetime.now().isoformat(),
        "ruta": f"/uploads/{archivo_data.nombre}"
    }
    
    archivos_db.append(nuevo_archivo)
    return nuevo_archivo

@app.get("/archivos/{id}/download")
async def download_archivo(id: int):
    """Descargar archivo"""
    archivo = next((a for a in archivos_db if a["id"] == id), None)
    if not archivo:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    return archivo

@app.delete("/archivos/{id}")
async def delete_archivo(id: int, current_user: dict = Depends(require_admin)):
    """Eliminar archivo - Solo administradores"""
    archivo_index = next((i for i, a in enumerate(archivos_db) if a["id"] == id), None)
    if archivo_index is None:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    
    archivos_db.pop(archivo_index)
    return {"message": "Archivo eliminado"}

# Endpoints de configuración - EPS
@app.get("/configuracion/eps")
async def get_eps(current_user: dict = Depends(require_user_or_admin)):
    """Listar todas las EPS/Entidades"""
    query = "SELECT id_entidad as id, nombre, fecha_creacion, fecha_creacion as fecha_actualizacion FROM entidades ORDER BY id_entidad"
    result = execute_query(query)
    return result if result else []

@app.post("/configuracion/eps")
async def create_eps(eps: dict, current_user: dict = Depends(require_admin)):
    """Crear nueva EPS/Entidad - Solo administradores"""
    query = "INSERT INTO entidades (nombre, fecha_creacion) VALUES (%s, %s)"
    params = (eps["nombre"], datetime.now())
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        new_id = cursor.lastrowid
        
        # Obtener el registro creado
        query_select = "SELECT id_entidad as id, nombre, fecha_creacion, fecha_creacion as fecha_actualizacion FROM entidades WHERE id_entidad = %s"
        result = execute_query(query_select, (new_id,), fetch_one=True)
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error creando EPS: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.put("/configuracion/eps/{id}")
async def update_eps(id: int, eps: dict, current_user: dict = Depends(require_admin)):
    """Actualizar EPS/Entidad - Solo administradores"""
    query = "UPDATE entidades SET nombre = %s WHERE id_entidad = %s"
    params = (eps["nombre"], id)
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="EPS no encontrada")
        
        # Obtener el registro actualizado
        query_select = "SELECT id_entidad as id, nombre, fecha_creacion, fecha_creacion as fecha_actualizacion FROM entidades WHERE id_entidad = %s"
        result = execute_query(query_select, (id,), fetch_one=True)
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error actualizando EPS: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.delete("/configuracion/eps/{id}")
async def delete_eps(id: int, current_user: dict = Depends(require_admin)):
    """Eliminar EPS/Entidad - Solo administradores"""
    query = "DELETE FROM entidades WHERE id_entidad = %s"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, (id,))
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="EPS no encontrada")
        
        return {"message": "EPS eliminada"}
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error eliminando EPS: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

# Endpoints de configuración - Ámbitos
@app.get("/configuracion/ambitos")
async def get_ambitos(current_user: dict = Depends(require_user_or_admin)):
    """Listar todos los ámbitos"""
    query = "SELECT id_ambito as id, nombre, estado, fecha_creacion, fecha_creacion as fecha_actualizacion FROM ambitos_atencion ORDER BY id_ambito"
    result = execute_query(query)
    return result if result else []

@app.post("/configuracion/ambitos")
async def create_ambito(ambito: dict, current_user: dict = Depends(require_admin)):
    """Crear nuevo ámbito - Solo administradores"""
    query = "INSERT INTO ambitos_atencion (nombre, estado, fecha_creacion) VALUES (%s, %s, %s)"
    params = (ambito["nombre"], ambito.get("estado", 1), datetime.now())
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        new_id = cursor.lastrowid
        
        # Obtener el registro creado
        query_select = "SELECT id_ambito as id, nombre, estado, fecha_creacion, fecha_creacion as fecha_actualizacion FROM ambitos_atencion WHERE id_ambito = %s"
        result = execute_query(query_select, (new_id,), fetch_one=True)
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error creando ámbito: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.put("/configuracion/ambitos/{id}")
async def update_ambito(id: int, ambito: dict, current_user: dict = Depends(require_admin)):
    """Actualizar ámbito - Solo administradores"""
    query = "UPDATE ambitos_atencion SET nombre = %s, estado = %s WHERE id_ambito = %s"
    params = (ambito["nombre"], ambito.get("estado", 1), id)
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, params)
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Ámbito no encontrado")
        
        # Obtener el registro actualizado
        query_select = "SELECT id_ambito as id, nombre, estado, fecha_creacion, fecha_creacion as fecha_actualizacion FROM ambitos_atencion WHERE id_ambito = %s"
        result = execute_query(query_select, (id,), fetch_one=True)
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error actualizando ámbito: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.delete("/configuracion/ambitos/{id}")
async def delete_ambito(id: int, current_user: dict = Depends(require_admin)):
    """Eliminar ámbito - Solo administradores"""
    query = "DELETE FROM ambitos_atencion WHERE id_ambito = %s"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, (id,))
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Ámbito no encontrado")
        
        return {"message": "Ámbito eliminado"}
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error eliminando ámbito: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

# Endpoints de configuración - Tipos de Soporte
@app.get("/configuracion/tipos-soporte")
async def get_tipos_soporte(current_user: dict = Depends(require_user_or_admin)):
    """Listar todos los tipos de soporte"""
    query = "SELECT id_tipo as id, nombre, estado FROM tipos_soporte ORDER BY id_tipo"
    result = execute_query(query)
    return result if result else []

@app.post("/configuracion/tipos-soporte")
async def create_tipo_soporte(tipo: dict, current_user: dict = Depends(require_admin)):
    """Crear nuevo tipo de soporte - Solo administradores"""
    query = "INSERT INTO tipos_soporte (nombre, estado) VALUES (%s, %s)"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        estado = tipo.get('estado', 1)
        cursor.execute(query, (tipo['nombre'], estado))
        connection.commit()
        tipo_id = cursor.lastrowid
        
        query_select = "SELECT id_tipo as id, nombre, estado FROM tipos_soporte WHERE id_tipo = %s"
        cursor.execute(query_select, (tipo_id,))
        result = cursor.fetchone()
        
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error creando tipo de soporte: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.put("/configuracion/tipos-soporte/{id}")
async def update_tipo_soporte(id: int, tipo: dict, current_user: dict = Depends(require_admin)):
    """Actualizar tipo de soporte - Solo administradores"""
    query = "UPDATE tipos_soporte SET nombre = %s, estado = %s WHERE id_tipo = %s"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        estado = tipo.get('estado', 1)
        cursor.execute(query, (tipo['nombre'], estado, id))
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Tipo de soporte no encontrado")
        
        query_select = "SELECT id_tipo as id, nombre, estado FROM tipos_soporte WHERE id_tipo = %s"
        cursor.execute(query_select, (id,))
        result = cursor.fetchone()
        
        return result
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error actualizando tipo de soporte: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

@app.delete("/configuracion/tipos-soporte/{id}")
async def delete_tipo_soporte(id: int, current_user: dict = Depends(require_admin)):
    """Eliminar tipo de soporte - Solo administradores"""
    query = "DELETE FROM tipos_soporte WHERE id_tipo = %s"
    
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    
    try:
        cursor = connection.cursor()
        cursor.execute(query, (id,))
        connection.commit()
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Tipo de soporte no encontrado")
        
        return {"message": "Tipo de soporte eliminado"}
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Error eliminando tipo de soporte: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

# Endpoint de salud
@app.get("/health")
async def health_check():
    """Verificar estado del servidor"""
    return {"status": "ok", "message": "Servidor funcionando correctamente"}

# Endpoint raíz
@app.get("/")
async def root():
    """Endpoint raíz"""
    return {
        "message": "Gestor de Archivos API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc"
    }

if __name__ == "__main__":
    print("=" * 60)
    print("INICIANDO SERVIDOR FASTAPI - GESTOR DE ARCHIVOS")
    print("=" * 60)
    print("URL Base: http://localhost:8000")
    print("Swagger UI: http://localhost:8000/docs")
    print("ReDoc: http://localhost:8000/redoc")
    print("Health Check: http://localhost:8000/health")
    print("=" * 60)
    print("CREDENCIALES CONECTADAS A BASE DE DATOS:")
    print("- Admin: facturador777@empresa.co / facturador777")
    print("- Usuario: facturador8@empresa.com / facturador8")
    print("=" * 60)
    print("OBTENIENDO USUARIOS DE LA BASE DE DATOS...")
    
    # Obtener usuarios reales de la base de datos
    try:
        query = "SELECT email, rol FROM usuarios WHERE activo = 1 ORDER BY rol, id"
        users = execute_query(query)
        if users:
            admin_users = [u for u in users if u.get('rol') == 'admin']
            regular_users = [u for u in users if u.get('rol') == 'usuario']
            
            print("\n👨‍💼 ADMINISTRADORES:")
            for user in admin_users[:3]:  # Mostrar máximo 3
                email = user.get('email', '')
                print(f"   - {email}")
            
            print("\n👥 USUARIOS REGULARES:")
            for user in regular_users[:3]:  # Mostrar máximo 3
                email = user.get('email', '')
                print(f"   - {email}")
            
            print(f"\n📊 Total usuarios: {len(users)}")
            print("✅ Conexión a base de datos exitosa")
    except Exception as e:
        print(f"⚠️  No se pudieron cargar usuarios de la BD: {e}")
    
    print("=" * 60)
    print("Presiona Ctrl+C para detener el servidor")
    print("=" * 60)
    
    uvicorn.run(app, host="0.0.0.0", port=8000)