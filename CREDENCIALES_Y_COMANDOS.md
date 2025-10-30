# 🔐 Credenciales de Todos los Usuarios

## 👥 Usuarios en la Base de Datos

### 👨‍💼 ADMINISTRADORES (Rol: admin)

| ID | Email | Password | Nombre | Estado |
|----|-------|----------|--------|--------|
| 1 | `admin@gestorarchivos.com` | Hash MD5 (desconocido) | Admin Sistema | ✅ Activo |
| 9 | `facturador777@empresa.co` | `facturador777` | Facturador 777 | ✅ Activo |

### 👤 USUARIOS REGULARES (Rol: usuario)

| ID | Email | Password | Nombre | Estado |
|----|-------|----------|--------|--------|
| 3 | `facturador1@empresa.com` | Hash (desconocido) | Facturador Principal | ✅ Activo |
| 4 | `facturador2@empresa.com` | Hash (desconocido) | Facturador Secundario | ✅ Activo |
| 5 | `facturador3@empresa.com` | Hash (desconocido) | Facturador Junior | ✅ Activo |
| 6 | `facturador4@empresa.com` | Hash (desconocido) | Facturador Senior | ✅ Activo |
| 8 | `facturador8@empresa.com` | `facturador8` | facturador 8 | ✅ Activo |

---

## ✅ CREDENCIALES QUE FUNCIONAN CON SEGURIDAD

### Para Administrador:
```
📧 Email: facturador777@empresa.co
🔑 Password: facturador777
👤 Rol: Admin
✅ Dashboard: Panel de Administración
```

### Para Usuario:
```
📧 Email: facturador8@empresa.com
🔑 Password: facturador8
👤 Rol: Usuario
✅ Dashboard: Mi Área de Trabajo
```

---

## ⚠️ NOTA IMPORTANTE

Los usuarios con ID 1, 3, 4, 5, 6 tienen passwords con hash MD5 o hash desconocido.
**Solo funcionan:** Usuario ID 8 y Usuario ID 9

---

# 🚀 COMANDOS PARA EJECUTAR EL SISTEMA

## Opción 1: Script Automático (Windows)

```bash
REINICIAR_SISTEMA.bat
```

Este script:
- ✅ Detiene servidores anteriores
- ✅ Inicia el backend en una ventana
- ✅ Inicia el frontend en otra ventana
- ✅ Espera a que ambos estén listos

---

## Opción 2: Manual - Terminal Separadas

### Terminal 1 - Backend (FastAPI + MySQL)

```bash
cd backend
python main.py
```

**Verás:**
```
============================================================
INICIANDO SERVIDOR FASTAPI - GESTOR DE ARCHIVOS
============================================================
URL Base: http://localhost:8000
Swagger UI: http://localhost:8000/docs
ReDoc: http://localhost:8000/redoc
Health Check: http://localhost:8000/health
============================================================
OBTENIENDO USUARIOS DE LA BASE DE DATOS...

👨‍💼 ADMINISTRADORES:
   - admin@gestorarchivos.com
   - facturador777@empresa.co

👥 USUARIOS REGULARES:
   - facturador1@empresa.com
   - facturador2@empresa.com
   ...

📊 Total usuarios: 7
✅ Conexión a base de datos exitosa
============================================================
```

**Dejar esta terminal ABIERTA** - El servidor debe seguir corriendo

---

### Terminal 2 - Frontend (React)

```bash
cd gestor-archivos-frontend
npm start
```

**Verás:**
```
Compiled successfully!

You can now view gestor-archivos-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000

Note that the development build is not optimized.
```

**Dejar esta terminal ABIERTA** - El frontend debe seguir corriendo

---

## 📍 URLs del Sistema

| Servicio | URL | Descripción |
|----------|-----|-------------|
| **Frontend** | http://localhost:3000 | Interfaz web |
| **Backend** | http://localhost:8000 | API REST |
| **Swagger** | http://localhost:8000/docs | Documentación API |
| **ReDoc** | http://localhost:8000/redoc | Documentación alternativa |
| **Health** | http://localhost:8000/health | Estado del servidor |

---

## 🔄 Orden de Inicio

1. **Primero:** Backend (debe estar corriendo antes que el frontend)
2. **Segundo:** Frontend (conectará con el backend)

---

## ⚡ Comandos Rápidos (PowerShell)

### Iniciar Backend:
```powershell
cd backend; python main.py
```

### Iniciar Frontend:
```powershell
cd gestor-archivos-frontend; npm start
```

### Verificar Backend:
```powershell
curl http://localhost:8000/health
```

---

## 🧪 Prueba de Funcionamiento

### 1. Verificar que el backend esté funcionando:
```
Abre en navegador: http://localhost:8000/health
Deberías ver: {"status":"ok","message":"Servidor funcionando correctamente"}
```

### 2. Verificar que el frontend esté funcionando:
```
Abre en navegador: http://localhost:3000
Deberías ver: Página de login
```

### 3. Iniciar sesión:
```
Email: facturador777@empresa.co
Password: facturador777
```

Si todo funciona, verás el dashboard de administrador 🎉

---

## 🛑 Detener los Servidores

### En las terminales donde están corriendo:
- Presiona `Ctrl + C`
- Confirma con `Y` si pregunta

### O usa el script de reinicio:
```bash
REINICIAR_SISTEMA.bat
# Este script automáticamente detiene y reinicia todo
```

---

## 📝 Resumen de Credenciales

**Usa estas para iniciar sesión:**

### Admin Dashboard
```
Email: facturador777@empresa.co
Password: facturador777
```

### User Dashboard
```
Email: facturador8@empresa.com
Password: facturador8
```

---

## ✅ Checklist de Inicio

- [ ] Backend iniciado en puerto 8000
- [ ] Frontend iniciado en puerto 3000
- [ ] Base de datos conectada (7 usuarios encontrados)
- [ ] Login funcional
- [ ] Dashboard correcto según rol

---

**¡Todo listo para comenzar! 🚀**




