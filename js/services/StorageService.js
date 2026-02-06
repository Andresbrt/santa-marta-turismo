/**
 * ============================================
 * SERVICIO DE ALMACENAMIENTO (localStorage)
 * Gestión centralizada de almacenamiento local
 * ============================================
 */

class StorageService {
    constructor() {
        this.prefix = 'santa_marta_';
    }

    /**
     * Guardar dato en localStorage
     * @param {string} key - Clave
     * @param {any} value - Valor a guardar
     * @returns {boolean} Éxito de la operación
     */
    set(key, value) {
        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(this.prefix + key, serialized);
            return true;
        } catch (error) {
            console.error(`Error al guardar ${key}:`, error);
            return false;
        }
    }

    /**
     * Obtener dato de localStorage
     * @param {string} key - Clave
     * @param {any} defaultValue - Valor por defecto
     * @returns {any} Valor obtenido
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error al leer ${key}:`, error);
            return defaultValue;
        }
    }

    /**
     * Eliminar dato de localStorage
     * @param {string} key - Clave
     */
    remove(key) {
        try {
            localStorage.removeItem(this.prefix + key);
            return true;
        } catch (error) {
            console.error(`Error al eliminar ${key}:`, error);
            return false;
        }
    }

    /**
     * Limpiar todo el storage de la app
     */
    clear() {
        try {
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.error('Error al limpiar storage:', error);
            return false;
        }
    }

    /**
     * Verificar si existe una clave
     * @param {string} key - Clave
     * @returns {boolean}
     */
    has(key) {
        return localStorage.getItem(this.prefix + key) !== null;
    }

    /**
     * Obtener tamaño usado del storage
     * @returns {Object} {used: number, total: number, percentage: number}
     */
    getStorageInfo() {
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
            percentage: parseFloat(percentage),
            nearLimit: percentage > AppConfig.LIMITS.STORAGE_WARNING_THRESHOLD
        };
    }

    /**
     * Limpiar datos antiguos
     * @param {number} maxAge - Edad máxima en milisegundos
     */
    cleanupOldData(maxAge = 30 * 24 * 60 * 60 * 1000) {
        const now = Date.now();
        
        // Limpiar intentos de login antiguos
        Object.keys(localStorage).forEach(key => {
            if (key.includes('login_attempts_') || key.includes('lockout_')) {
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
        });
    }
}

// Instancia global
const storageService = new StorageService();

// Expose globally
window.storageService = storageService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageService;
}
