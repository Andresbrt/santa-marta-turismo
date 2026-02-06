/**
 * ============================================
 * CONFIGURACIÓN Y CONSTANTES GLOBALES
 * Centralización de configuración del sistema
 * ============================================
 */

const AppConfig = {
    // Información de la aplicación
    APP_NAME: 'Santa Marta Tours',
    APP_VERSION: '2.0.0',
    APP_DESCRIPTION: 'Sistema de Gestión Turística Profesional',
    
    // URLs y Endpoints
    BASE_URL: 'https://santamartatours.com',
    API_URL: 'https://api.santamartatours.com', // Para futuro backend
    
    // Configuración de Almacenamiento
    STORAGE_KEYS: {
        USERS: 'santa_marta_usuarios',
        CURRENT_USER: 'santa_marta_usuario_actual',
        SESSION: 'santa_marta_session',
        DESTINATIONS: 'santa_marta_destinos',
        PACKAGES: 'santa_marta_paquetes',
        ACTIVITIES_LOG: 'santa_marta_registro_actividades',
        SITE_CONFIG: 'santa_marta_configuracion'
    },
    
    // Configuración de Seguridad
    SECURITY: {
        SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 horas
        MAX_LOGIN_ATTEMPTS: 5,
        LOCKOUT_TIME: 15 * 60 * 1000, // 15 minutos
        SALT: 'santa_marta_secure_salt_2026',
        PASSWORD_MIN_LENGTH: 8
    },
    
    // Límites del Sistema
    LIMITS: {
        MAX_USERS: 1000,
        MAX_DESTINATIONS: 100,
        MAX_PACKAGES: 200,
        STORAGE_WARNING_THRESHOLD: 80, // Porcentaje
        MAX_FILE_SIZE: 5 * 1024 * 1024 // 5MB
    },
    
    // Roles de Usuario
    USER_ROLES: {
        ADMIN: 'admin',
        CLIENT: 'cliente',
        GUEST: 'invitado'
    },
    
    // Estados de Usuario
    USER_STATUS: {
        ACTIVE: 'activo',
        INACTIVE: 'inactivo',
        SUSPENDED: 'suspendido'
    },
    
    // Configuración de Notificaciones
    NOTIFICATIONS: {
        DURATION: 4000, // 4 segundos
        TYPES: {
            SUCCESS: 'success',
            ERROR: 'error',
            WARNING: 'warning',
            INFO: 'info'
        },
        ICONS: {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        },
        COLORS: {
            success: { bg: '#10B981', border: '#059669' },
            error: { bg: '#EF4444', border: '#DC2626' },
            warning: { bg: '#F59E0B', border: '#D97706' },
            info: { bg: '#3B82F6', border: '#2563EB' }
        }
    },
    
    // Configuración de Validación
    VALIDATION: {
        EMAIL_REGEX: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        PHONE_REGEX: /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
        NAME_REGEX: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        PASSWORD_REGEX: {
            MIN_LENGTH: 8,
            HAS_UPPERCASE: /[A-Z]/,
            HAS_LOWERCASE: /[a-z]/,
            HAS_NUMBER: /[0-9]/,
            HAS_SPECIAL: /[!@#$%^&*]/
        },
        NAME_MIN_LENGTH: 2,
        NAME_MAX_LENGTH: 50
    },
    
    // Configuración de UI
    UI: {
        ANIMATION_DURATION: 300, // ms
        DEBOUNCE_DELAY: 500, // ms
        PAGINATION_SIZE: 10,
        TOAST_MAX_STACK: 5
    },
    
    // Información de Contacto
    CONTACT: {
        EMAIL: 'info@santamartatours.com',
        PHONE: '+57 5 421 1234',
        WHATSAPP: '+57 300 1234567',
        ADDRESS: 'Santa Marta, Magdalena, Colombia',
        SOCIAL: {
            FACEBOOK: 'https://facebook.com/santamartatours',
            INSTAGRAM: 'https://instagram.com/santamartatours',
            TWITTER: 'https://twitter.com/santamartatours',
            YOUTUBE: 'https://youtube.com/santamartatours'
        }
    },
    
    // Geolocalización
    GEO: {
        LATITUDE: 11.2408,
        LONGITUDE: -74.2005,
        REGION: 'CO-MAG',
        CITY: 'Santa Marta',
        COUNTRY: 'Colombia'
    },
    
    // Tipos de Actividad (para logs)
    ACTIVITY_TYPES: {
        USER_CREATED: 'usuario_creado',
        USER_UPDATED: 'usuario_actualizado',
        USER_DELETED: 'usuario_eliminado',
        DESTINATION_CREATED: 'destino_creado',
        DESTINATION_UPDATED: 'destino_actualizado',
        DESTINATION_DELETED: 'destino_eliminado',
        PACKAGE_CREATED: 'paquete_creado',
        PACKAGE_UPDATED: 'paquete_actualizado',
        PACKAGE_DELETED: 'paquete_eliminado',
        LOGIN: 'login',
        LOGOUT: 'logout',
        PASSWORD_CHANGED: 'contraseña_cambiada',
        CONFIG_UPDATED: 'configuracion_actualizada'
    },
    
    // Mensajes del Sistema
    MESSAGES: {
        SUCCESS: {
            LOGIN: '¡Bienvenido de vuelta!',
            LOGOUT: 'Sesión cerrada exitosamente',
            REGISTER: 'Cuenta creada exitosamente',
            UPDATE: 'Actualización exitosa',
            DELETE: 'Eliminado correctamente',
            SAVE: 'Guardado correctamente'
        },
        ERROR: {
            GENERIC: 'Ocurrió un error. Intenta nuevamente.',
            LOGIN_FAILED: 'Credenciales incorrectas',
            SESSION_EXPIRED: 'Sesión expirada. Inicia sesión nuevamente.',
            UNAUTHORIZED: 'No tienes permisos para esta acción',
            NOT_FOUND: 'Recurso no encontrado',
            NETWORK: 'Error de conexión. Verifica tu internet.'
        },
        WARNING: {
            STORAGE_LIMIT: 'Espacio de almacenamiento casi lleno',
            UNSAVED_CHANGES: 'Tienes cambios sin guardar',
            CONFIRM_DELETE: '¿Estás seguro de eliminar este elemento?'
        }
    },
    
    // Configuración de Colores (Theme)
    THEME: {
        PRIMARY: '#0D7377',
        SECONDARY: '#14919B',
        ACCENT: '#F4D35E',
        WARM_ACCENT: '#EE964B',
        LIGHT_BG: '#F9F7F4',
        DARK_BG: '#2C2C2C',
        TEXT_DARK: '#1A1A1A',
        TEXT_LIGHT: '#666666',
        WHITE: '#FFFFFF',
        SUCCESS: '#4CAF50',
        DANGER: '#E74C3C',
        WARNING: '#F39C12'
    },
    
    // Feature Flags (para activar/desactivar funcionalidades)
    FEATURES: {
        ENABLE_REGISTRATION: true,
        ENABLE_SOCIAL_LOGIN: false, // Para futuro
        ENABLE_PAYMENTS: false, // Para futuro
        ENABLE_BLOG: false, // Para futuro
        ENABLE_ANALYTICS: false, // Para futuro
        ENABLE_CHAT: false, // Para futuro
        MAINTENANCE_MODE: false
    },
    
    // Configuración de Desarrollo
    DEBUG: {
        ENABLED: false, // Cambiar a false en producción
        LOG_LEVEL: 'info', // 'debug', 'info', 'warn', 'error'
        SHOW_PERFORMANCE: false
    }
};

// Usuarios por defecto (se crearán con contraseñas hasheadas)
const DEFAULT_USERS = [
    {
        id: 1,
        nombre: 'Admin Santa Marta',
        email: 'admin@santamarta.com',
        plainPassword: 'Admin@2026', // Solo para inicialización
        rol: AppConfig.USER_ROLES.ADMIN,
        telefono: '+57 5 421 1234'
    },
    {
        id: 2,
        nombre: 'Usuario Demo',
        email: 'usuario@example.com',
        plainPassword: 'User@2026', // Solo para inicialización
        rol: AppConfig.USER_ROLES.CLIENT,
        telefono: '+57 300 1234567'
    }
];

// Exportar configuración
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AppConfig, DEFAULT_USERS };
}
