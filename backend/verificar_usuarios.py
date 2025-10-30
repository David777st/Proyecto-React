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

def verificar_usuarios():
    print("=" * 70)
    print("VERIFICANDO USUARIOS EN LA BASE DE DATOS")
    print("=" * 70)
    print()
    
    try:
        connection = mysql.connector.connect(**DATABASE_CONFIG)
        cursor = connection.cursor(dictionary=True)
        
        # Obtener usuarios con passwords en texto plano (facturador8 y facturador777)
        query = """
        SELECT id, email, password_hash, rol, activo 
        FROM usuarios 
        WHERE email IN ('facturador8@empresa.com', 'facturador777@empresa.co')
        ORDER BY id
        """
        
        cursor.execute(query)
        users = cursor.fetchall()
        
        if users:
            print(f"✅ Encontrados {len(users)} usuarios:")
            print()
            for user in users:
                print(f"  ID: {user['id']}")
                print(f"  Email: {user['email']}")
                print(f"  Password: {user['password_hash']}")
                print(f"  Rol: {user['rol']}")
                print(f"  Activo: {'Sí' if user['activo'] else 'No'}")
                print(f"  {'✅ Puede iniciar sesión' if user['activo'] else '❌ No puede iniciar sesión (inactivo)'}")
                print()
        else:
            print("❌ No se encontraron usuarios con esos emails")
            print()
            print("Buscando todos los usuarios...")
            cursor.execute("SELECT id, email, rol, activo FROM usuarios")
            all_users = cursor.fetchall()
            for user in all_users:
                print(f"  - {user['email']} (Rol: {user['rol']}, Activo: {user['activo']})")
        
        connection.close()
        
    except Error as e:
        print(f"❌ Error: {e}")
    
    print("=" * 70)

if __name__ == "__main__":
    verificar_usuarios()




