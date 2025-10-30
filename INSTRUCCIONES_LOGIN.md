# 🚀 Instrucciones de Login - Gestor de Archivos

## ✅ USAR ESTAS CREDENCIALES

### Opción 1: Administrador (RECOMENDADO)
```
Email: facturador777@empresa.co
Password: facturador777
```

### Opción 2: Usuario Regular
```
Email: facturador8@empresa.com
Password: facturador8
```

---

## ❌ NO USAR ESTAS (No funcionan)

- ❌ `admin1@empresa.com` - Este email NO existe
- ❌ `admin@gestorarchivos.com` - Password desconocido (hash MD5)

---

## 🔧 Cómo Probar el Login

### 1. Verifica que el servidor esté corriendo:
```bash
cd backend
python main.py
```

Deberías ver:
```
============================================================
INICIANDO SERVIDOR FASTAPI - GESTOR DE ARCHIVOS
============================================================
URL Base: http://localhost:8000
Swagger UI: http://localhost:8000/docs
...
```

### 2. Inicia sesión con estas credenciales:

**Email:** `facturador777@empresa.co`
**Password:** `facturador777`

### 3. Verifica en la consola del servidor:

Si el login es exitoso, verás:
```
✅ Usuario encontrado: facturador777@empresa.co
   Password hash en BD: facturador777
   Password ingresado: facturador777
   ✅ Password en texto plano coincidente
```

---

## 🐛 Solución de Problemas

### Error 401 - Unauthorized

Si sigues obteniendo error 401:

1. **Verifica que el servidor esté corriendo:**
   - Visita: http://localhost:8000/docs
   - Debería cargar la documentación de Swagger

2. **Verifica en la consola:**
   - En la terminal donde corre el servidor, busca los mensajes de debug
   - Verás mensajes como "❌ Usuario no encontrado" o "✅ Usuario encontrado"

3. **Verifica que el email sea correcto:**
   - Usa exactamente: `facturador777@empresa.co`
   - O: `facturador8@empresa.com`

4. **Reinicia el servidor:**
   ```bash
   # Detén el servidor (Ctrl+C)
   # Inícialo de nuevo
   python main.py
   ```

---

## 📊 Credenciales Disponibles

### Usuarios con Password Verificado:

| Email | Password | Rol | Estado |
|-------|----------|-----|--------|
| `facturador777@empresa.co` | `facturador777` | Admin | ✅ Funciona |
| `facturador8@empresa.com` | `facturador8` | Usuario | ✅ Funciona |

### Usuarios con Hash (Password Desconocido):

| Email | Password | Rol | Estado |
|-------|----------|-----|--------|
| `admin@gestorarchivos.com` | Hash MD5 | Admin | ❓ Requiere password original |
| `facturador1-6@empresa.com` | Hash | Usuario | ❓ Requiere password original |

---

## 🎯 Próximos Pasos

Una vez que puedas iniciar sesión:

1. ✅ Verifica que veas el dashboard
2. ✅ Explora las funcionalidades disponibles
3. ✅ Prueba crear una factura
4. ✅ Prueba crear un soporte
5. ✅ Prueba la configuración (si eres admin)

---

**Si todavía tienes problemas, revisa los logs del servidor en la consola donde ejecutaste `python main.py`**




