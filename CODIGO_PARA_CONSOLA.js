// ============================================================
// CÓDIGO PARA PEGAR EN LA CONSOLA DEL NAVEGADOR (F12)
// ============================================================

// Este código hace login manualmente y guarda el token
// Cópialo y pégalo en la consola del navegador (F12)

console.log('🔐 Intentando login manual...');

fetch('http://localhost:8000/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'facturador8@empresa.com',
    password: 'facturador8'
  })
})
.then(response => {
  console.log('📡 Status Code:', response.status);
  
  if (!response.ok) {
    console.error('❌ Error HTTP:', response.status, response.statusText);
    return response.text().then(text => {
      console.error('❌ Respuesta del servidor:', text);
      throw new Error(`HTTP ${response.status}: ${text}`);
    });
  }
  
  return response.json();
})
.then(data => {
  console.log('✅ LOGIN EXITOSO:', data);
  
  // Guardar token y usuario
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('user', JSON.stringify(data.user));
  
  console.log('💾 Token guardado:', data.access_token.substring(0, 30) + '...');
  console.log('👤 Usuario guardado:', data.user);
  
  // Mostrar mensaje de éxito
  alert('✅ Login exitoso! Redirigiendo al dashboard...');
  
  // Redirigir al dashboard
  window.location.href = '/dashboard';
})
.catch(error => {
  console.error('❌ ERROR EN EL LOGIN:', error);
  alert('❌ Error: ' + error.message);
});

// ============================================================
// INSTRUCCIONES:
// 1. Abre http://localhost:3000
// 2. Presiona F12 para abrir la consola
// 3. Copia y pega TODO este código
// 4. Presiona Enter
// 5. Deberías ver "✅ LOGIN EXITOSO" y ser redirigido
// ============================================================




