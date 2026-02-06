// ============================================
// MÓDULO DE SEGURIDAD PROFESIONAL
// Encriptación, Sanitización y Validación
// ============================================

/**
 * Sistema de encriptación de contraseñas usando SHA-256
 * En producción real, usar bcrypt.js con backend
 */
class SecurityManager {
    constructor() {
        this.salt = 'santa_marta_secure_salt_2026';
        this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 horas
        this.maxLoginAttempts = 5;
        this.lockoutTime = 15 * 60 * 1000; // 15 minutos
    }

    /**
     * Hash de contraseña con SHA-256
     * @param {string} password - Contraseña en texto plano
     * @returns {Promise<string>} Hash de la contraseña
     */
    async hashPassword(password) {
        try {
            const encoder = new TextEncoder();
            const data = encoder.encode(password + this.salt);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (error) {
            console.error('Error al hashear contraseña:', error);
            throw new Error('Error en encriptación');
        }
    }

    /**
     * Verificar contraseña hasheada
     * @param {string} password - Contraseña en texto plano
     * @param {string} hash - Hash almacenado
     * @returns {Promise<boolean>}
     */
    async verifyPassword(password, hash) {
        try {
            const newHash = await this.hashPassword(password);
            return newHash === hash;
        } catch (error) {
            console.error('Error al verificar contraseña:', error);
            return false;
        }
    }

    /**
     * Sanitizar HTML para prevenir XSS
     * @param {string} input - Texto a sanitizar
     * @returns {string} Texto sanitizado
     */
    sanitizeHTML(input) {
        if (typeof input !== 'string') return '';
        
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    }

    /**
     * Sanitizar objeto completo
     * @param {Object} obj - Objeto a sanitizar
     * @returns {Object} Objeto sanitizado
     */
    sanitizeObject(obj) {
        const sanitized = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                sanitized[key] = typeof obj[key] === 'string' 
                    ? this.sanitizeHTML(obj[key]) 
                    : obj[key];
            }
        }
        return sanitized;
    }

    /**
     * Validar email
     * @param {string} email
     * @returns {boolean}
     */
    validateEmail(email) {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return regex.test(email);
    }

    /**
     * Validar contraseña fuerte
     * @param {string} password
     * @returns {Object} {valid: boolean, errors: string[]}
     */
    validatePassword(password) {
        const errors = [];
        
        if (password.length < 8) {
            errors.push('Mínimo 8 caracteres');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('Debe contener al menos una mayúscula');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('Debe contener al menos una minúscula');
        }
        if (!/[0-9]/.test(password)) {
            errors.push('Debe contener al menos un número');
        }
        if (!/[!@#$%^&*]/.test(password)) {
            errors.push('Debe contener al menos un carácter especial (!@#$%^&*)');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Validar nombre (solo letras y espacios)
     * @param {string} name
     * @returns {boolean}
     */
    validateName(name) {
        if (!name || name.length < 2 || name.length > 50) return false;
        return /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name);
    }

    /**
     * Validar teléfono
     * @param {string} phone
     * @returns {boolean}
     */
    validatePhone(phone) {
        if (!phone) return true; // Opcional
        return /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/.test(phone);
    }

    /**
     * Generar token de sesión seguro
     * @returns {string}
     */
    generateSessionToken() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    /**
     * Verificar si la sesión ha expirado
     * @param {number} loginTime - Timestamp del login
     * @returns {boolean}
     */
    isSessionExpired(loginTime) {
        const now = Date.now();
        return (now - loginTime) > this.sessionTimeout;
    }

    /**
     * Rate limiting para prevenir ataques de fuerza bruta
     * @param {string} identifier - Email o IP
     * @returns {Object} {allowed: boolean, remainingAttempts: number}
     */
    checkRateLimit(identifier) {
        const key = `login_attempts_${identifier}`;
        const lockoutKey = `lockout_${identifier}`;
        
        // Verificar si está bloqueado
        const lockoutData = localStorage.getItem(lockoutKey);
        if (lockoutData) {
            const lockout = JSON.parse(lockoutData);
            if (Date.now() < lockout.until) {
                const remainingTime = Math.ceil((lockout.until - Date.now()) / 1000 / 60);
                return {
                    allowed: false,
                    remainingAttempts: 0,
                    message: `Cuenta bloqueada. Intenta en ${remainingTime} minutos.`
                };
            } else {
                localStorage.removeItem(lockoutKey);
            }
        }

        // Obtener intentos
        let attempts = JSON.parse(localStorage.getItem(key) || '[]');
        
        // Limpiar intentos antiguos (más de 15 minutos)
        const now = Date.now();
        attempts = attempts.filter(time => (now - time) < this.lockoutTime);
        
        if (attempts.length >= this.maxLoginAttempts) {
            // Bloquear cuenta
            localStorage.setItem(lockoutKey, JSON.stringify({
                until: now + this.lockoutTime
            }));
            localStorage.removeItem(key);
            return {
                allowed: false,
                remainingAttempts: 0,
                message: 'Demasiados intentos. Cuenta bloqueada por 15 minutos.'
            };
        }

        return {
            allowed: true,
            remainingAttempts: this.maxLoginAttempts - attempts.length
        };
    }

    /**
     * Registrar intento de login fallido
     * @param {string} identifier - Email o IP
     */
    recordFailedAttempt(identifier) {
        const key = `login_attempts_${identifier}`;
        let attempts = JSON.parse(localStorage.getItem(key) || '[]');
        attempts.push(Date.now());
        localStorage.setItem(key, JSON.stringify(attempts));
    }

    /**
     * Limpiar intentos de login tras éxito
     * @param {string} identifier - Email o IP
     */
    clearFailedAttempts(identifier) {
        const key = `login_attempts_${identifier}`;
        localStorage.removeItem(key);
    }

    /**
     * Escapar caracteres HTML para prevenir XSS
     * @param {string} text
     * @returns {string}
     */
    escapeHTML(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            "/": '&#x2F;',
        };
        return String(text).replace(/[&<>"'/]/g, char => map[char]);
    }

    /**
     * Validar límite de localStorage
     * @returns {Object} {used: number, total: number, percentage: number}
     */
    checkStorageLimit() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        
        const totalKB = (total / 1024).toFixed(2);
        const limitKB = 5120; // 5MB aproximado
        const percentage = ((total / 1024 / limitKB) * 100).toFixed(2);

        return {
            used: totalKB,
            total: limitKB,
            percentage: percentage,
            nearLimit: percentage > 80
        };
    }

    /**
     * Limpiar datos antiguos del localStorage
     */
    cleanupOldData() {
        const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 días
        const now = Date.now();
        
        // Limpiar intentos de login antiguos
        for (let key in localStorage) {
            if (key.startsWith('login_attempts_') || key.startsWith('lockout_')) {
                try {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (Array.isArray(data)) {
                        const filtered = data.filter(time => (now - time) < maxAge);
                        if (filtered.length === 0) {
                            localStorage.removeItem(key);
                        } else {
                            localStorage.setItem(key, JSON.stringify(filtered));
                        }
                    }
                } catch (e) {
                    // Ignorar errores de parsing
                }
            }
        }
    }
}

// Instancia global
const security = new SecurityManager();

// Limpiar datos antiguos al cargar
security.cleanupOldData();
