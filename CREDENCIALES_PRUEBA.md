# 🔐 Credenciales para Pruebas - Gestor de Archivos

## ✅ Credenciales que FUNCIONAN (Verificadas)

### 1. Administrador (Email en Texto Plano)
**Para usar:** Prueba con este primer 😊

- **Email:** `facturador777@empresa.co`
- **Password:** `facturador777`
- **Rol:** Admin
- **ID:** 9
- **Estado:** Activo

### 2. Usuario Regular (Email en Texto Plano)
**Para usar:** Prueba con este también 😊

- **Email:** `facturador8@empresa.com`
- **Password:** `facturador8`
- **Rol:** Usuario
- **ID:** 8
- **Estado:** Activo

---

## ⚠️ Credenciales que NO funcionan actualmente

### ❌ `admin1@empresa.com`
- **Motivo:** Este email NO existe en tu base de datos
- **Estado:** Usuario eliminado o nunca creado

### ❌ `admin@gestorarchivos.com`
- **Motivo:** Tiene password hasheado (MD5 largo)
- **Password hash:** `240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa8b8f60d7e8b6c8`
- **Estado:** Requiere password original (desconocido)

---

## 🎯 Recomendación para el Login

**Usa estas credenciales para iniciar sesión:**

```
Email: facturador777@empresa.co
Password: facturador777
```

O

```
Email: facturador8@empresa.com
Password: facturador8
```

---

## 📋 Resumen de Usuarios en BD

| ID | Email | Password | Rol | Funciona? |
|----|-------|----------|-----|-----------|
| 1 | admin@gestorarchivos.com | Hash MD5 | Admin | ❌ Password desconocido |
| 3 | facturador1@empresa.com | Hash | Usuario | ❓ Necesita verificar |
| 4 | facturador2@empresa.com | Hash | Usuario | ❓ Necesita verificar |
| 5 | facturador3@empresa.com | Hash | Usuario | ❓ Necesita verificar |
| 6 | facturador4@empresa.com | Hash | Usuario | ❓ Necesita verificar |
| 8 | facturador8@empresa.com | facturador8 | Usuario | ✅ **FUNCIONA** |
| 9 | facturador777@empresa.co | facturador777 | Admin | ✅ **FUNCIONA** |

---

## 🔧 Solución Temporal

El sistema ahora acepta passwords en texto plano. Para los usuarios con hash, se recomienda:

1. **Crear un nuevo usuario de prueba** con password en texto plano
2. **O** actualizar el password de los usuarios existentes a texto plano para pruebas
3. **O** implementar verificación de hash MD5 en el código

---

## 💡 Próximos Pasos

1. ✅ Actualizar código de login para verificar passwords correctamente
2. ⚠️ Para producción, implementar bcrypt o similar
3. ✅ Crear usuarios de prueba con passwords conocidos
4. ✅ Documentar todas las credenciales funcionales

---

**Última actualización:** 2024-12-28
**Estado:** Sistema listo para pruebas con usuarios 8 y 9




