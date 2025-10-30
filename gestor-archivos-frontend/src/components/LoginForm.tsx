import React from 'react';
import { useForm } from '../hooks/useUtils';
import { ValidationService } from '../services/utils';
import { LoginForm } from '../types';

interface LoginFormProps {
  onSubmit: (data: LoginForm) => void;
  loading?: boolean;
}

export function LoginFormComponent({ onSubmit, loading = false }: LoginFormProps) {
  const validationRules = {
    email: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'El email es requerido';
      }
      if (!ValidationService.isValidEmail(value)) {
        return 'El email no es válido';
      }
      return null;
    },
    password: (value: string) => {
      if (!ValidationService.validateRequired(value)) {
        return 'La contraseña es requerida';
      }
      if (!ValidationService.isValidPassword(value)) {
        return 'La contraseña debe tener al menos 6 caracteres';
      }
      return null;
    },
  };

  const { values, errors, setValue, setFieldTouched, validateForm } = useForm<LoginForm>(
    { email: '', password: '' },
    validationRules
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('📝 LoginForm - Formulario enviado');
    console.log('📧 Email:', values.email);
    console.log('🔑 Password:', values.password ? '***' + values.password.slice(-3) : 'vacío');
    
    if (validateForm()) {
      console.log('✅ Validación pasada, enviando al hook useAuth...');
      onSubmit(values);
    } else {
      console.error('❌ Validación fallida');
      console.error('Errores:', errors);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={values.email}
          onChange={(e) => setValue('email', e.target.value)}
          onBlur={() => setFieldTouched('email')}
          className={`input ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
          placeholder="tu@email.com"
          disabled={loading}
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600">{errors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          value={values.password}
          onChange={(e) => setValue('password', e.target.value)}
          onBlur={() => setFieldTouched('password')}
          className={`input ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
          placeholder="••••••••"
          disabled={loading}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-red-600">{errors.password}</p>
        )}
      </div>

      <button
        type="submit"
        className="w-full btn btn-primary"
        disabled={loading}
      >
        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
      </button>
    </form>
  );
}
