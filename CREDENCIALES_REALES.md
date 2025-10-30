# 🔐 Credenciales Reales - Gestor de Archivos

## Credenciales Basadas en la Base de Datos Real

Fecha de actualización: 2024-12-28

---

## 👤 USUARIO ADMINISTRADOR

### Credencial Principal
- **Email:** `admin@gestorarchivos.com`
- **Password Hash:** `240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa8b8f60d7e8b6c8`
- **Nombre:** Admin Sistema
- **ID:** 1
- **Rol:** Admin
- **Estado:** Activo
- **Fecha Creación:** 2025-09-17 16:24:16

> **Nota:** El password_hash parece ser un hash MD5 o similar. Para producción se recomienda verificar la contraseña original o implementar autenticación adecuada.

---

## 👥 USUARIOS (FACTURADORES)

### Facturador Principal
- **Email:** `facturador1@empresa.com`
- **Nombre:** Facturador Principal
- **ID:** 3
- **Rol:** Usuario
- **Estado:** Activo
- **Fecha Creación:** 2025-10-20 15:33:15

### Facturador Secundario
- **Email:** `facturador2@empresa.com`
- **Nombre:** Facturador Secundario
- **ID:** 4
- **Rol:** Usuario
- **Estado:** Activo
- **Fecha Creación:** 2025-10-20 15:33:15

### Facturador Junior
- **Email:** `facturador3@empresa.com`
- **Nombre:** Facturador Junior
- **ID:** 5
- **Rol:** Usuario
- **Estado:** Activo
- **Fecha Creación:** 2025-10-20 15:33:15

### Facturador Senior
- **Email:** `facturador4@empresa.com`
- **Nombre:** Facturador Senior
- **ID:** 6
- **Rol:** Usuario
- **Estado:** Activo
- **Fecha Creación:** 2025-10-20 15:33:15

### Facturador 8
- **Email:** `facturador8@empresa.com`
- **Password:** `facturador8` (TEXTO PLANO)
- **Nombre:** facturador 8
- **ID:** 8
- **Rol:** Usuario
- **Estado:** Activo
- **Fecha Creación:** 2025-10-23 14:21:49

> ⚠️ **Este usuario tiene password en texto plano - Seguridad baja**

---

## 🔐 USUARIO ADMIN 777

### Credencial Administrador
- **Email:** `facturador777@empresa.co`
- **Password:** `facturador777` (TEXTO PLANO)
- **Nombre:** Facturador 777
- **ID:** 9
- **Rol:** Admin
- **Estado:** Activo
- **Fecha Creación:** 2025-10-23 16:38:22

> ⚠️ **Este usuario tiene password en texto plano y es administrador**

---

## 📊 RESUMEN DE USUARIOS

| ID | Email | Rol | Estado | Password Type |
|----|-------|-----|--------|---------------|
| 1 | admin@gestorarchivos.com | Admin | Activo | Hash |
| 3 | facturador1@empresa.com | Usuario | Activo | Hash |
| 4 | facturador2@empresa.com | Usuario | Activo | Hash |
| 5 | facturador3@empresa.com | Usuario | Activo | Hash |
| 6 | facturador4@empresa.com | Usuario | Activo | Hash |
| 8 | facturador8@empresa.com | Usuario | Activo | Texto Plano ⚠️ |
| 9 | facturador777@empresa.co | Admin | Activo | Texto Plano ⚠️ |

**Total: 7 usuarios**

---

## ⚠️ PROBLEMAS DE SEGURIDAD DETECTADOS

### 1. Passwords en Texto Plano
- ❌ **Usuarios 8 y 9** tienen passwords en texto plano
- Esto es un **riesgo de seguridad crítico**
- Recomendación: Hashear inmediatamente todos los passwords

### 2. Inconsistencias en Password Hashing
- Algunos usuarios tienen hash MD5/SHA1
- Otros usuarios tienen texto plano
- Recomendación: Implementar bcrypt o similar para todos

---

## 🔧 RECOMENDACIONES DE SEGURIDAD

### 1. Actualizar Passwords de Administradores
```sql
UPDATE usuarios 
SET password_hash = '[hash_bcrypt_adecuado]' 
WHERE id IN (1, 9);
```

### 2. Hashear Passwords en Texto Plano
```sql
UPDATE usuarios 
SET password_hash = '[hash_bcrypt]' 
WHERE password_hash NOT LIKE '%c8%';  -- Filtrar los que ya tienen hash
```

### 3. Implementar Autenticación Real
- Usar bcrypt para hashear passwords
- Validar password en el endpoint de login
- Eliminar passwords en texto plano

---

## 🎯 USUARIOS PARA PRUEBAS

### Admin (Hash)
- Email: `admin@gestorarchivos.com`
- Password: Desconocida (hash en BD)

### Admin 777 (Texto Plano - Para Pruebas)
- Email: `facturador777@empresa.co`
- Password: `facturador777`

### Usuario 8 (Texto Plano - Para Pruebas)
- Email: `facturador8@empresa.com`
- Password: `facturador8`

---

## 📝 NOTAS

1. **Campo telefono agregado** a la tabla de usuarios
2. **Estructura verificada** con phpMyAdmin
3. **Passwords inconsistentes** - algunos hash, otros texto plano
4. **Credenciales de prueba** disponibles para desarrolladores
5. **CRITICAL:** Es necesario implementar autenticación real

---

**Última verificación:** 2024-12-28
**Estado:** ⚠️ Requiere corrección de seguridad en passwords




