# ✅ INSTRUCCIONES FINALES - Sistema Listo

## 🎉 Usuarios Verificados en Base de Datos

✅ **Usuario Regular:**
```
Email: facturador8@empresa.com
Password: facturador8
Rol: usuario
Dashboard: Mi Área de Trabajo (Facturas y Soportes)
```

✅ **Administrador:**
```
Email: facturador777@empresa.co
Password: facturador777
Rol: admin
Dashboard: Panel de Administración (Usuarios, EPS, Ámbitos)
```

---

## 🚀 CÓMO INICIAR EL SISTEMA

### IMPORTANTE: Necesitas 2 terminales abiertas

### Terminal 1 - Backend (FastAPI)

```bash
cd "C:\Users\oscar\OneDrive\Escritorio\Proyecto React\backend"
python main.py
```

**Espera a ver este mensaje:**
```
============================================================
INICIANDO SERVIDOR FASTAPI - GESTOR DE ARCHIVOS
============================================================
URL Base: http://localhost:8000
...
✅ Conexión a base de datos exitosa
============================================================
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**NO CIERRES ESTA TERMINAL**

---

### Terminal 2 - Frontend (React)

```bash
cd "C:\Users\oscar\OneDrive\Escritorio\Proyecto React\gestor-archivos-frontend"
npm start
```

**Espera a ver:**
```
Compiled successfully!

You can now view gestor-archivos-frontend in the browser.

  Local:            http://localhost:3000
```

**NO CIERRES ESTA TERMINAL**

---

## 🔍 VERIFICACIÓN ANTES DE INICIAR SESIÓN

### 1. Verifica que el backend responde:
Abre en navegador: http://localhost:8000/docs
- Deberías ver la documentación Swagger

### 2. Verifica que el frontend carga:
Abre en navegador: http://localhost:3000
- Deberías ver la página de login

### 3. Verifica la consola del navegador:
- Presiona F12
- Ve a la pestaña "Console"
- NO deberías ver errores 504 o 401 antes de intentar login

---

## 🔐 INICIAR SESIÓN

### Para Dashboard de Usuario (Facturas y Soportes):
```
Email: facturador8@empresa.com
Password: facturador8
```

### Para Dashboard de Administrador (Usuarios, EPS, Ámbitos):
```
Email: facturador777@empresa.co
Password: facturador777
```

---

## ❌ SI APARECE ERROR 504 (Gateway Timeout)

**Significa:** El backend no está corriendo

**Solución:**
1. Ve a la terminal del backend
2. Verifica que diga "Uvicorn running on http://0.0.0.0:8000"
3. Si no lo dice, reinicia el backend:
   - Presiona Ctrl+C
   - Ejecuta: `python main.py`

---

## ❌ SI APARECE ERROR 401 (Unauthorized)

**Significa:** Credenciales incorrectas o backend no valida bien

**Solución:**
1. Verifica que estés usando EXACTAMENTE estas credenciales:
   - `facturador8@empresa.com` con password `facturador8`
   - O `facturador777@empresa.co` con password `facturador777`

2. En la terminal del backend, deberías ver mensajes como:
   ```
   ✅ Usuario encontrado: facturador8@empresa.com
   ✅ Password en texto plano coincidente
   ```

3. Si ves:
   ```
   ❌ Usuario no encontrado
   ```
   Ejecuta en el backend:
   ```bash
   python verificar_usuarios.py
   ```

---

## 📊 QUÉ VERÁS DESPUÉS DEL LOGIN

### Como Usuario (facturador8@empresa.com):
- ✅ Dashboard "Mi Área de Trabajo"
- ✅ Estadísticas de tus facturas
- ✅ Botón para crear facturas
- ✅ Botón para cargar soportes
- ✅ Lista de facturas recientes
- ✅ Estados de facturas

### Como Administrador (facturador777@empresa.co):
- ✅ Dashboard "Panel de Administración"
- ✅ Estadísticas globales del sistema
- ✅ Gestionar usuarios
- ✅ Configurar EPS/Entidades
- ✅ Configurar Ámbitos
- ✅ Vista de todos los usuarios del sistema

---

## 🛠️ SOLUCIÓN RÁPIDA (Script Automático)

Si prefieres, usa el script:

```bash
cd "C:\Users\oscar\OneDrive\Escritorio\Proyecto React"
INICIAR_TODO_FIXED.bat
```

Este script:
- ✅ Detiene procesos anteriores
- ✅ Verifica que las carpetas existan
- ✅ Inicia backend
- ✅ Espera 10 segundos
- ✅ Verifica que backend responde
- ✅ Inicia frontend
- ✅ Muestra credenciales

---

## ✅ CHECKLIST FINAL

Antes de intentar login, verifica:

- [ ] Backend corriendo en puerto 8000
- [ ] Frontend corriendo en puerto 3000
- [ ] http://localhost:8000/docs carga (Swagger)
- [ ] http://localhost:3000 muestra login
- [ ] Consola del navegador sin errores
- [ ] Credenciales copiadas exactamente

---

## 📞 RESUMEN RÁPIDO

```
Backend:  cd backend && python main.py
Frontend: cd gestor-archivos-frontend && npm start

Usuario:  facturador8@empresa.com / facturador8
Admin:    facturador777@empresa.co / facturador777

Verificar: http://localhost:8000/docs
Login:     http://localhost:3000
```

---

**¡El sistema está listo! Solo necesitas tener ambos servidores corriendo.** 🚀




