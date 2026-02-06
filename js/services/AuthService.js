/**
 * ============================================
 * SERVICIO DE AUTENTICACIÓN
 * Lógica de negocio para autenticación
 * ============================================
 */

class AuthService {
    constructor() {
        this.storage = storageService;
        this.security = security;
        this.currentUser = null;
        this.initialized = false;
    }

    /**
     * Inicializar servicio de autenticación
     */
    async init() {
        try {
            await this.initializeDefaultUsers();
            this.currentUser = await this.getCurrentUser();
            this.verifySession();
            this.initialized = true;
        } catch (error) {
            console.error('Error al inicializar AuthService:', error);
            this.initialized = true;
        }
    }

    /**
     * Inicializar usuarios por defecto
     */
    async initializeDefaultUsers() {
        const users = this.storage.get(AppConfig.STORAGE_KEYS.USERS, []);
        
        if (users.length === 0) {
            const defaultUsers = [];
            
            for (const userData of DEFAULT_USERS) {
                const passwordHash = await this.security.hashPassword(userData.plainPassword);
                const user = new User({
                    ...userData,
                    passwordHash,
                    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.nombre)}&background=random`
                });
                delete user.plainPassword;
                defaultUsers.push(user.toJSON());
            }
            
            this.storage.set(AppConfig.STORAGE_KEYS.USERS, defaultUsers);
            console.info('✅ Usuarios por defecto creados');
        }
    }

    /**
     * Registrar nuevo usuario
     * @param {Object} userData - Datos del usuario
     * @returns {Promise<Object>} {success, message, user}
     */
    async register(userData) {
        try {
            // Sanitizar inputs
            const sanitizedData = {
                nombre: this.security.sanitizeHTML(userData.nombre?.trim()),
                email: this.security.sanitizeHTML(userData.email?.trim().toLowerCase()),
                telefono: this.security.sanitizeHTML(userData.telefono?.trim() || ''),
                password: userData.password
            };

            // Validar datos
            const validation = User.validate(sanitizedData);
            if (!validation.valid) {
                return { success: false, message: validation.errors.join(', ') };
            }

            // Validar contraseña
            const passwordValidation = this.security.validatePassword(sanitizedData.password);
            if (!passwordValidation.valid) {
                return { 
                    success: false, 
                    message: 'Contraseña débil: ' + passwordValidation.errors.join(', ') 
                };
            }

            // Verificar email único
            const users = this.storage.get(AppConfig.STORAGE_KEYS.USERS, []);
            if (users.some(u => u.email === sanitizedData.email)) {
                return { success: false, message: 'El email ya está registrado' };
            }

            // Verificar límite de usuarios
            if (users.length >= AppConfig.LIMITS.MAX_USERS) {
                return { success: false, message: 'Límite de usuarios alcanzado' };
            }

            // Hashear contraseña
            const passwordHash = await this.security.hashPassword(sanitizedData.password);

            // Crear usuario
            const user = new User({
                ...sanitizedData,
                passwordHash,
                rol: AppConfig.USER_ROLES.CLIENT // Siempre cliente por defecto
            });

            users.push(user.toJSON());
            this.storage.set(AppConfig.STORAGE_KEYS.USERS, users);

            return { 
                success: true, 
                message: 'Registro exitoso', 
                user: user.toPublic() 
            };

        } catch (error) {
            console.error('Error en register:', error);
            return { success: false, message: 'Error al registrar usuario' };
        }
    }

    /**
     * Iniciar sesión
     * @param {string} email
     * @param {string} password
     * @returns {Promise<Object>}
     */
    async login(email, password) {
        try {
            email = this.security.sanitizeHTML(email.trim().toLowerCase());

            // Verificar rate limiting
            const rateLimit = this.security.checkRateLimit(email);
            if (!rateLimit.allowed) {
                return { success: false, message: rateLimit.message };
            }

            const users = this.storage.get(AppConfig.STORAGE_KEYS.USERS, []);
            const userData = users.find(u => u.email === email);
            
            if (!userData) {
                this.security.recordFailedAttempt(email);
                return { 
                    success: false, 
                    message: 'Credenciales incorrectas',
                    remainingAttempts: rateLimit.remainingAttempts - 1
                };
            }

            const user = User.fromJSON(userData);

            if (!user.isActive()) {
                return { success: false, message: 'Cuenta desactivada' };
            }

            // Verificar contraseña
            const passwordValid = await this.security.verifyPassword(password, user.passwordHash);
            
            if (!passwordValid) {
                this.security.recordFailedAttempt(email);
                return { 
                    success: false, 
                    message: 'Credenciales incorrectas',
                    remainingAttempts: rateLimit.remainingAttempts - 1
                };
            }

            // Login exitoso
            this.security.clearFailedAttempts(email);

            // Actualizar último acceso
            user.markLastAccess();
            const userIndex = users.findIndex(u => u.id === user.id);
            users[userIndex] = user.toJSON();
            this.storage.set(AppConfig.STORAGE_KEYS.USERS, users);

            // Crear sesión
            const sessionToken = this.security.generateSessionToken();
            const session = {
                token: sessionToken,
                userId: user.id,
                loginTime: Date.now(),
                expiresAt: Date.now() + AppConfig.SECURITY.SESSION_TIMEOUT
            };

            this.storage.set(AppConfig.STORAGE_KEYS.CURRENT_USER, user.toPublic());
            this.storage.set(AppConfig.STORAGE_KEYS.SESSION, session);
            this.currentUser = user.toPublic();

            return { 
                success: true, 
                message: 'Login exitoso', 
                user: user.toPublic() 
            };

        } catch (error) {
            console.error('Error en login:', error);
            return { success: false, message: 'Error al iniciar sesión' };
        }
    }

    /**
     * Cerrar sesión
     * @returns {Object}
     */
    logout() {
        try {
            this.storage.remove(AppConfig.STORAGE_KEYS.CURRENT_USER);
            this.storage.remove(AppConfig.STORAGE_KEYS.SESSION);
            this.currentUser = null;
            return { success: true, message: 'Sesión cerrada' };
        } catch (error) {
            console.error('Error en logout:', error);
            return { success: false, message: 'Error al cerrar sesión' };
        }
    }

    /**
     * Obtener usuario actual
     * @returns {Object|null}
     */
    getCurrentUser() {
        try {
            const session = this.storage.get(AppConfig.STORAGE_KEYS.SESSION);
            const user = this.storage.get(AppConfig.STORAGE_KEYS.CURRENT_USER);
            
            if (!session || !user) {
                return null;
            }

            // Verificar expiración
            if (this.security.isSessionExpired(session.loginTime)) {
                this.logout();
                return null;
            }

            return user;
        } catch (error) {
            console.error('Error al obtener usuario:', error);
            return null;
        }
    }

    /**
     * Verificar sesión
     */
    verifySession() {
        try {
            const session = this.storage.get(AppConfig.STORAGE_KEYS.SESSION);
            if (!session) return false;

            if (this.security.isSessionExpired(session.loginTime)) {
                this.logout();
                return false;
            }

            // Renovar sesión si está cerca de expirar
            const timeRemaining = session.expiresAt - Date.now();
            if (timeRemaining < 2 * 60 * 60 * 1000) {
                session.expiresAt = Date.now() + AppConfig.SECURITY.SESSION_TIMEOUT;
                this.storage.set(AppConfig.STORAGE_KEYS.SESSION, session);
            }

            return true;
        } catch (error) {
            console.error('Error al verificar sesión:', error);
            return false;
        }
    }

    /**
     * Verificar si está autenticado
     * @returns {boolean}
     */
    isAuthenticated() {
        return this.currentUser !== null && this.verifySession();
    }

    /**
     * Verificar si es admin
     * @returns {boolean}
     */
    isAdmin() {
        return this.isAuthenticated() && this.currentUser?.rol === AppConfig.USER_ROLES.ADMIN;
    }

    /**
     * Cambiar contraseña
     * @param {string} currentPassword
     * @param {string} newPassword
     * @returns {Promise<Object>}
     */
    async changePassword(currentPassword, newPassword) {
        try {
            if (!this.isAuthenticated()) {
                return { success: false, message: 'No autenticado' };
            }

            // Validar nueva contraseña
            const validation = this.security.validatePassword(newPassword);
            if (!validation.valid) {
                return { 
                    success: false, 
                    message: 'Contraseña débil: ' + validation.errors.join(', ') 
                };
            }

            const users = this.storage.get(AppConfig.STORAGE_KEYS.USERS, []);
            const userData = users.find(u => u.id === this.currentUser.id);
            
            if (!userData) {
                return { success: false, message: 'Usuario no encontrado' };
            }

            // Verificar contraseña actual
            const passwordValid = await this.security.verifyPassword(currentPassword, userData.passwordHash);
            if (!passwordValid) {
                return { success: false, message: 'Contraseña actual incorrecta' };
            }

            // Verificar que no sea la misma
            const samePassword = await this.security.verifyPassword(newPassword, userData.passwordHash);
            if (samePassword) {
                return { success: false, message: 'La nueva contraseña debe ser diferente' };
            }

            // Actualizar contraseña
            userData.passwordHash = await this.security.hashPassword(newPassword);
            const userIndex = users.findIndex(u => u.id === this.currentUser.id);
            users[userIndex] = userData;
            this.storage.set(AppConfig.STORAGE_KEYS.USERS, users);

            return { success: true, message: 'Contraseña actualizada' };

        } catch (error) {
            console.error('Error al cambiar contraseña:', error);
            return { success: false, message: 'Error al cambiar contraseña' };
        }
    }
}

// Instancia global
const authService = new AuthService();

// Exposer globally
window.authService = authService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthService;
}
