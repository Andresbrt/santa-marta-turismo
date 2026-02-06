/**
 * ============================================
 * UTILIDADES DE VALIDACIÓN
 * Funciones de validación reutilizables
 * ============================================
 */

const validators = {
    /**
     * Validar email
     * @param {string} email
     * @returns {boolean}
     */
    isValidEmail(email) {
        if (!email || typeof email !== 'string') return false;
        return AppConfig.VALIDATION.EMAIL_REGEX.test(email.trim());
    },

    /**
     * Validar contraseña
     * @param {string} password
     * @returns {Object}
     */
    isValidPassword(password) {
        if (!password || typeof password !== 'string') {
            return { valid: false, message: 'La contraseña es requerida' };
        }

        if (password.length < 8) {
            return { valid: false, message: 'La contraseña debe tener al menos 8 caracteres' };
        }

        if (!AppConfig.VALIDATION.PASSWORD_REGEX.test(password)) {
            return { 
                valid: false, 
                message: 'La contraseña debe incluir mayúsculas, minúsculas, números y símbolos (!@#$%^&*)' 
            };
        }

        return { valid: true };
    },

    /**
     * Validar teléfono
     * @param {string} phone
     * @returns {boolean}
     */
    isValidPhone(phone) {
        if (!phone) return true; // Opcional
        if (typeof phone !== 'string') return false;
        return AppConfig.VALIDATION.PHONE_REGEX.test(phone.trim());
    },

    /**
     * Validar nombre
     * @param {string} name
     * @returns {Object}
     */
    isValidName(name) {
        if (!name || typeof name !== 'string') {
            return { valid: false, message: 'El nombre es requerido' };
        }

        const trimmed = name.trim();
        if (trimmed.length < 2) {
            return { valid: false, message: 'El nombre debe tener al menos 2 caracteres' };
        }

        if (trimmed.length > 100) {
            return { valid: false, message: 'El nombre no puede exceder 100 caracteres' };
        }

        return { valid: true };
    },

    /**
     * Validar precio
     * @param {number} price
     * @returns {Object}
     */
    isValidPrice(price) {
        if (price === undefined || price === null) {
            return { valid: false, message: 'El precio es requerido' };
        }

        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        
        if (isNaN(numPrice)) {
            return { valid: false, message: 'El precio debe ser un número válido' };
        }

        if (numPrice < 0) {
            return { valid: false, message: 'El precio no puede ser negativo' };
        }

        if (numPrice > 10000000) {
            return { valid: false, message: 'El precio excede el máximo permitido' };
        }

        return { valid: true, value: numPrice };
    },

    /**
     * Validar URL
     * @param {string} url
     * @returns {boolean}
     */
    isValidURL(url) {
        if (!url || typeof url !== 'string') return false;
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    },

    /**
     * Validar fecha
     * @param {string|Date} date
     * @returns {Object}
     */
    isValidDate(date) {
        if (!date) {
            return { valid: false, message: 'La fecha es requerida' };
        }

        const dateObj = date instanceof Date ? date : new Date(date);
        
        if (isNaN(dateObj.getTime())) {
            return { valid: false, message: 'Fecha inválida' };
        }

        return { valid: true, value: dateObj };
    },

    /**
     * Validar rango de fechas
     * @param {string|Date} startDate
     * @param {string|Date} endDate
     * @returns {Object}
     */
    isValidDateRange(startDate, endDate) {
        const start = this.isValidDate(startDate);
        if (!start.valid) return start;

        const end = this.isValidDate(endDate);
        if (!end.valid) return end;

        if (start.value >= end.value) {
            return { valid: false, message: 'La fecha de inicio debe ser anterior a la fecha de fin' };
        }

        return { valid: true };
    },

    /**
     * Validar número positivo
     * @param {number} num
     * @param {string} fieldName
     * @returns {Object}
     */
    isPositiveNumber(num, fieldName = 'El valor') {
        if (num === undefined || num === null) {
            return { valid: false, message: `${fieldName} es requerido` };
        }

        const numValue = typeof num === 'string' ? parseFloat(num) : num;
        
        if (isNaN(numValue)) {
            return { valid: false, message: `${fieldName} debe ser un número válido` };
        }

        if (numValue <= 0) {
            return { valid: false, message: `${fieldName} debe ser mayor a 0` };
        }

        return { valid: true, value: numValue };
    },

    /**
     * Validar entero en rango
     * @param {number} num
     * @param {number} min
     * @param {number} max
     * @param {string} fieldName
     * @returns {Object}
     */
    isIntegerInRange(num, min, max, fieldName = 'El valor') {
        if (num === undefined || num === null) {
            return { valid: false, message: `${fieldName} es requerido` };
        }

        const numValue = typeof num === 'string' ? parseInt(num) : num;
        
        if (isNaN(numValue) || !Number.isInteger(numValue)) {
            return { valid: false, message: `${fieldName} debe ser un número entero` };
        }

        if (numValue < min || numValue > max) {
            return { valid: false, message: `${fieldName} debe estar entre ${min} y ${max}` };
        }

        return { valid: true, value: numValue };
    },

    /**
     * Validar array no vacío
     * @param {Array} arr
     * @param {string} fieldName
     * @returns {Object}
     */
    isNonEmptyArray(arr, fieldName = 'El array') {
        if (!Array.isArray(arr)) {
            return { valid: false, message: `${fieldName} debe ser un array` };
        }

        if (arr.length === 0) {
            return { valid: false, message: `${fieldName} no puede estar vacío` };
        }

        return { valid: true };
    },

    /**
     * Validar longitud de string
     * @param {string} str
     * @param {number} min
     * @param {number} max
     * @param {string} fieldName
     * @returns {Object}
     */
    isValidLength(str, min, max, fieldName = 'El campo') {
        if (!str || typeof str !== 'string') {
            return { valid: false, message: `${fieldName} es requerido` };
        }

        const trimmed = str.trim();
        
        if (trimmed.length < min) {
            return { valid: false, message: `${fieldName} debe tener al menos ${min} caracteres` };
        }

        if (trimmed.length > max) {
            return { valid: false, message: `${fieldName} no puede exceder ${max} caracteres` };
        }

        return { valid: true, value: trimmed };
    },

    /**
     * Validar enum
     * @param {*} value
     * @param {Array} allowedValues
     * @param {string} fieldName
     * @returns {Object}
     */
    isValidEnum(value, allowedValues, fieldName = 'El valor') {
        if (!allowedValues.includes(value)) {
            return { 
                valid: false, 
                message: `${fieldName} debe ser uno de: ${allowedValues.join(', ')}` 
            };
        }

        return { valid: true };
    },

    /**
     * Sanitizar input para prevenir XSS
     * @param {string} input
     * @returns {string}
     */
    sanitizeInput(input) {
        if (!input || typeof input !== 'string') return '';
        
        return input
            .trim()
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
    },

    /**
     * Validar objeto con schema
     * @param {Object} obj
     * @param {Object} schema
     * @returns {Object}
     */
    validateSchema(obj, schema) {
        const errors = [];
        
        for (const [field, rules] of Object.entries(schema)) {
            const value = obj[field];
            
            // Required
            if (rules.required && (value === undefined || value === null || value === '')) {
                errors.push(`${rules.label || field} es requerido`);
                continue;
            }

            // Skip further validation if not required and empty
            if (!rules.required && (value === undefined || value === null || value === '')) {
                continue;
            }

            // Type validation
            if (rules.type) {
                const typeValid = this.validateType(value, rules.type);
                if (!typeValid.valid) {
                    errors.push(`${rules.label || field}: ${typeValid.message}`);
                    continue;
                }
            }

            // Custom validator
            if (rules.validator && typeof rules.validator === 'function') {
                const result = rules.validator(value);
                if (!result.valid) {
                    errors.push(`${rules.label || field}: ${result.message}`);
                }
            }
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    /**
     * Validar tipo de dato
     * @param {*} value
     * @param {string} type
     * @returns {Object}
     */
    validateType(value, type) {
        switch (type) {
            case 'string':
                return typeof value === 'string' ? 
                    { valid: true } : 
                    { valid: false, message: 'debe ser texto' };
            
            case 'number':
                return typeof value === 'number' && !isNaN(value) ? 
                    { valid: true } : 
                    { valid: false, message: 'debe ser un número' };
            
            case 'email':
                return this.isValidEmail(value) ? 
                    { valid: true } : 
                    { valid: false, message: 'debe ser un email válido' };
            
            case 'url':
                return this.isValidURL(value) ? 
                    { valid: true } : 
                    { valid: false, message: 'debe ser una URL válida' };
            
            case 'phone':
                return this.isValidPhone(value) ? 
                    { valid: true } : 
                    { valid: false, message: 'debe ser un teléfono válido' };
            
            case 'array':
                return Array.isArray(value) ? 
                    { valid: true } : 
                    { valid: false, message: 'debe ser un array' };
            
            case 'boolean':
                return typeof value === 'boolean' ? 
                    { valid: true } : 
                    { valid: false, message: 'debe ser verdadero o falso' };
            
            default:
                return { valid: true };
        }
    }
};

// Exportar
if (typeof module !== 'undefined' && module.exports) {
    module.exports = validators;
}
