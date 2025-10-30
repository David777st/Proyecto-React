import { apiService } from './api';

// Servicio para manejo de archivos locales y utilidades
export class FileService {
  // Descargar archivo desde el servidor
  static async downloadFile(archivoId: number, nombreArchivo: string): Promise<void> {
    try {
      const blob = await apiService.downloadArchivo(archivoId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = nombreArchivo;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al descargar archivo:', error);
      throw error;
    }
  }

  // Validar tipo de archivo
  static isValidFileType(file: File, allowedTypes: string[]): boolean {
    return allowedTypes.includes(file.type);
  }

  // Validar tamaño de archivo
  static isValidFileSize(file: File, maxSizeMB: number): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
  }

  // Formatear tamaño de archivo
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Obtener extensión de archivo
  static getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || '';
  }

  // Obtener icono según tipo de archivo
  static getFileIcon(filename: string): string {
    const extension = this.getFileExtension(filename);
    const iconMap: { [key: string]: string } = {
      pdf: '📄',
      doc: '📝',
      docx: '📝',
      xls: '📊',
      xlsx: '📊',
      jpg: '🖼️',
      jpeg: '🖼️',
      png: '🖼️',
      gif: '🖼️',
      txt: '📄',
      zip: '📦',
      rar: '📦',
    };
    return iconMap[extension] || '📄';
  }
}

// Servicio para manejo de fechas
export class DateService {
  // Formatear fecha para mostrar
  static formatDate(date: string | Date): string {
    const d = new Date(date);
    return d.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }

  // Formatear fecha y hora
  static formatDateTime(date: string | Date): string {
    const d = new Date(date);
    return d.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Formatear fecha para input
  static formatDateForInput(date: string | Date): string {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  // Obtener fecha actual
  static getCurrentDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  // Validar rango de fechas
  static isValidDateRange(startDate: string, endDate: string): boolean {
    return new Date(startDate) <= new Date(endDate);
  }
}

// Servicio para manejo de números y moneda
export class NumberService {
  // Formatear número como moneda
  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  }

  // Formatear número con separadores
  static formatNumber(number: number): string {
    return new Intl.NumberFormat('es-ES').format(number);
  }

  // Validar número positivo
  static isPositiveNumber(value: number): boolean {
    return value > 0;
  }

  // Redondear a 2 decimales
  static roundToTwoDecimals(value: number): number {
    return Math.round(value * 100) / 100;
  }
}

// Servicio para validaciones
export class ValidationService {
  // Validar email
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validar contraseña
  static isValidPassword(password: string): boolean {
    return password.length >= 6;
  }

  // Validar número de factura
  static isValidInvoiceNumber(number: string): boolean {
    return number.length >= 3 && /^[A-Z0-9-]+$/.test(number);
  }

  // Validar campos requeridos
  static validateRequired(value: any): boolean {
    return value !== null && value !== undefined && value !== '';
  }

  // Validar longitud mínima
  static validateMinLength(value: string, minLength: number): boolean {
    return value.length >= minLength;
  }

  // Validar longitud máxima
  static validateMaxLength(value: string, maxLength: number): boolean {
    return value.length <= maxLength;
  }
}

