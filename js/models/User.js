/**
 * ============================================
 * MODELO DE USUARIO
 * Clase que representa la entidad Usuario
 * ============================================
 */

class User {
    /**
     * Constructor de Usuario
     * @param {Object} data - Datos del usuario
     */
    constructor(data = {}) {
        this.id = data.id || Date.now();
        this.nombre = data.nombre || '';
        this.email = data.email || '';
        this.passwordHash = data.passwordHash || '';
        this.rol = data.rol || AppConfig.USER_ROLES.CLIENT;
        this.telefono = data.telefono || '';
        this.avatar = data.avatar || this.generateAvatar(data.nombre);
        this.fechaRegistro = data.fechaRegistro || new Date().toISOString();
        this.ultimoAcceso = data.ultimoAcceso || null;
        this.activo = data.activo !== undefined ? data.activo : true;
        this.metadata = data.metadata || {};
    }

    /**
     * Generar avatar automático
     * @param {string} nombre - Nombre del usuario
     * @returns {string} URL del avatar
     */
    generateAvatar(nombre) {
        if (!nombre) return 'https://ui-avatars.com/api/?name=User&background=random';
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=random`;
    }

    /**
     * Verificar si el usuario es administrador
     * @returns {boolean}
     */
    isAdmin() {
        return this.rol === AppConfig.USER_ROLES.ADMIN;
    }

    /**
     * Verificar si el usuario está activo
     * @returns {boolean}
     */
    isActive() {
        return this.activo === true;
    }

    /**
     * Obtener datos públicos (sin información sensible)
     * @returns {Object}
     */
    toPublic() {
        return {
            id: this.id,
            nombre: this.nombre,
            email: this.email,
            rol: this.rol,
            telefono: this.telefono,
            avatar: this.avatar,
            fechaRegistro: this.fechaRegistro,
            ultimoAcceso: this.ultimoAcceso,
            activo: this.activo
        };
    }

    /**
     * Convertir a JSON para almacenamiento
     * @returns {Object}
     */
    toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            email: this.email,
            passwordHash: this.passwordHash,
            rol: this.rol,
            telefono: this.telefono,
            avatar: this.avatar,
            fechaRegistro: this.fechaRegistro,
            ultimoAcceso: this.ultimoAcceso,
            activo: this.activo,
            metadata: this.metadata
        };
    }

    /**
     * Actualizar datos del usuario
     * @param {Object} data - Datos a actualizar
     */
    update(data) {
        if (data.nombre) this.nombre = data.nombre;
        if (data.telefono !== undefined) this.telefono = data.telefono;
        if (data.avatar) this.avatar = data.avatar;
        if (data.activo !== undefined) this.activo = data.activo;
        if (data.rol && this.rol !== AppConfig.USER_ROLES.ADMIN) {
            // No permitir auto-promoción a admin
            this.rol = data.rol;
        }
    }

    /**
     * Marcar último acceso
     */
    markLastAccess() {
        this.ultimoAcceso = new Date().toISOString();
    }

    /**
     * Crear usuario desde datos sin procesar
     * @param {Object} rawData - Datos sin procesar
     * @returns {User}
     */
    static fromJSON(rawData) {
        return new User(rawData);
    }

    /**
     * Validar datos de usuario
     * @param {Object} data - Datos a validar
     * @returns {Object} {valid: boolean, errors: string[]}
     */
    static validate(data) {
        const errors = [];

        if (!data.nombre || data.nombre.length < AppConfig.VALIDATION.NAME_MIN_LENGTH) {
            errors.push('El nombre es requerido (mínimo 2 caracteres)');
        }

        if (!AppConfig.VALIDATION.EMAIL_REGEX.test(data.email)) {
            errors.push('Email inválido');
        }

        if (data.telefono && !AppConfig.VALIDATION.PHONE_REGEX.test(data.telefono)) {
            errors.push('Teléfono inválido');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }
}

// Exportar
if (typeof module !== 'undefined' && module.exports) {
    module.exports = User;
}
