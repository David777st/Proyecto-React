import requests
import json

# Test de login directo al backend
API_URL = "http://localhost:8000"

def test_login(email, password):
    print(f"\n{'='*70}")
    print(f"Probando login con: {email}")
    print(f"{'='*70}")
    
    try:
        response = requests.post(
            f"{API_URL}/auth/login",
            json={"email": email, "password": password},
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\nStatus Code: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ LOGIN EXITOSO")
            data = response.json()
            print(f"\nToken: {data['access_token'][:50]}...")
            print(f"Usuario: {data['user']['nombre']}")
            print(f"Rol: {data['user']['rol']}")
        else:
            print("❌ LOGIN FALLIDO")
            print(f"Error: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: No se puede conectar al backend")
        print("   Verifica que el backend esté corriendo en http://localhost:8000")
    except Exception as e:
        print(f"❌ ERROR: {e}")

# Probar ambos usuarios
print("\n" + "="*70)
print("TEST DE LOGIN - Gestor de Archivos")
print("="*70)

test_login("facturador8@empresa.com", "facturador8")
test_login("facturador777@empresa.co", "facturador777")

print("\n" + "="*70)
print("FIN DE LAS PRUEBAS")
print("="*70 + "\n")




