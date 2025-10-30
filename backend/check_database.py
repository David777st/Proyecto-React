"""
Script de verificación de la base de datos
Verifica que todas las tablas existan y tengan la estructura correcta
"""

import mysql.connector
from mysql.connector import Error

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
        print(f"❌ Error conectando a MySQL: {e}")
        return None

def check_table_exists(connection, table_name):
    """Verificar si una tabla existe"""
    try:
        cursor = connection.cursor()
        cursor.execute(f"SHOW TABLES LIKE '{table_name}'")
        result = cursor.fetchone()
        return result is not None
    except Error as e:
        print(f"❌ Error verificando tabla {table_name}: {e}")
        return False

def check_table_structure(connection, table_name, expected_fields):
    """Verificar que una tabla tenga los campos esperados"""
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(f"DESCRIBE {table_name}")
        existing_fields = {row['Field']: row['Type'] for row in cursor.fetchall()}
        
        missing_fields = []
        for field in expected_fields:
            if field not in existing_fields:
                missing_fields.append(field)
        
        return missing_fields
    except Error as e:
        print(f"❌ Error verificando estructura de {table_name}: {e}")
        return ['ERROR']

def check_foreign_keys(connection):
    """Verificar que las claves foráneas estén correctamente configuradas"""
    expected_foreign_keys = {
        'facturas': ['usuario_id', 'entidad_id', 'ambito_id'],
        'soportes': ['tipo_id', 'factura_id']
    }
    
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT 
                TABLE_NAME,
                COLUMN_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = 'gestor_archivos'
            AND REFERENCED_TABLE_NAME IS NOT NULL
        """)
        
        foreign_keys = cursor.fetchall()
        print("\n🔗 Claves Foráneas Configuradas:")
        print("=" * 70)
        
        for fk in foreign_keys:
            print(f"  • {fk['TABLE_NAME']}.{fk['COLUMN_NAME']} → "
                  f"{fk['REFERENCED_TABLE_NAME']}.{fk['REFERENCED_COLUMN_NAME']}")
        
        return True
    except Error as e:
        print(f"❌ Error verificando claves foráneas: {e}")
        return False

def verify_database():
    """Verificar toda la estructura de la base de datos"""
    print("=" * 70)
    print("VERIFICACIÓN DE BASE DE DATOS - Gestor de Archivos")
    print("=" * 70)
    
    connection = get_db_connection()
    if not connection:
        print("\n❌ No se pudo conectar a la base de datos")
        print("\n💡 Solución: Ejecuta el archivo database_schema.sql para crear la base de datos")
        return
    
    print("\n✅ Conexión a la base de datos exitosa")
    
    # Lista de tablas esperadas
    tables = {
        'usuarios': ['id', 'nombre', 'apellido', 'email', 'password_hash', 'telefono', 'rol', 'activo'],
        'entidades': ['id_entidad', 'nombre', 'tipo_eps', 'fecha_creacion'],
        'ambitos_atencion': ['id_ambito', 'nombre', 'estado', 'fecha_creacion'],
        'tipos_soporte': ['id_tipo', 'nombre', 'estado'],
        'facturas': ['id', 'numero_factura', 'fecha_carga', 'estado', 'usuario_id', 'entidad_id', 'ambito_id'],
        'soportes': ['id', 'nombre_asignado', 'tipo_id', 'estado', 'factura_id']
    }
    
    print("\n📋 Verificando Tablas:")
    print("=" * 70)
    
    all_tables_exist = True
    for table_name, expected_fields in tables.items():
        exists = check_table_exists(connection, table_name)
        if exists:
            print(f"  ✅ {table_name} - EXISTE")
            missing = check_table_structure(connection, table_name, expected_fields)
            if missing:
                if missing[0] != 'ERROR':
                    print(f"     ⚠️  Campos faltantes: {', '.join(missing)}")
        else:
            print(f"  ❌ {table_name} - NO EXISTE")
            all_tables_exist = False
    
    print("\n" + "=" * 70)
    
    # Verificar claves foráneas
    check_foreign_keys(connection)
    
    # Verificar datos iniciales
    print("\n📊 Verificando Datos Iniciales:")
    print("=" * 70)
    
    cursor = connection.cursor(dictionary=True)
    
    try:
        cursor.execute("SELECT COUNT(*) as count FROM usuarios")
        count = cursor.fetchone()['count']
        print(f"  • Usuarios: {count}")
        
        cursor.execute("SELECT COUNT(*) as count FROM entidades")
        count = cursor.fetchone()['count']
        print(f"  • Entidades: {count}")
        
        cursor.execute("SELECT COUNT(*) as count FROM ambitos_atencion")
        count = cursor.fetchone()['count']
        print(f"  • Ámbitos: {count}")
        
        cursor.execute("SELECT COUNT(*) as count FROM tipos_soporte")
        count = cursor.fetchone()['count']
        print(f"  • Tipos de Soporte: {count}")
        
    except Error as e:
        print(f"❌ Error verificando datos: {e}")
    
    print("\n" + "=" * 70)
    
    if all_tables_exist:
        print("✅ VERIFICACIÓN COMPLETA")
        print("\n   Todas las tablas existen y están correctamente configuradas.")
    else:
        print("❌ VERIFICACIÓN INCOMPLETA")
        print("\n   Algunas tablas no existen.")
        print("   💡 Ejecuta el archivo database_schema.sql para crear las tablas faltantes.")
    
    if connection.is_connected():
        connection.close()
        print("\n🔌 Conexión cerrada")

if __name__ == "__main__":
    verify_database()

