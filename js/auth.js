// ============================================
// SISTEMA DE AUTENTICACIÓN PROFESIONAL CON SEGURIDAD
// Encriptación SHA-256, Rate Limiting, Validación
// ============================================

class SistemaAutenticacion {
    constructor() {
        this.usuariosKey = 'santa_marta_usuarios';
        this.usuarioActualKey = 'santa_marta_usuario_actual';
        this.sessionKey = 'santa_marta_session';
        this.initialized = false;
        this.usuarioActual = null;
        
        // Inicializar de forma asíncrona
        this.inicializar();
    }

    /**
     * Inicializar sistema de autenticación
     */
    async inicializar() {
        try {
            await this.inicializarUsuariosPorDefecto();
            this.usuarioActual = await this.obtenerUsuarioActual();
            this.verificarSesion();
            this.initialized = true;
        } catch (error) {
            console.error('Error al inicializar autenticación:', error);
            this.initialized = true; // Permitir continuar aunque haya error
        }
    }

    /**
     * Inicializar con usuarios de prueba (contraseñas hasheadas)
     */
    async inicializarUsuariosPorDefecto() {
        try {
            const usuarios = this.obtenerTodosUsuarios();
            
            if (usuarios.length === 0) {
                // Hashear contraseñas de usuarios por defecto
                const adminHash = await security.hashPassword('Admin@2026');
                const userHash = await security.hashPassword('User@2026');
                
                const usuariosDefault = [
                    {
                        id: 1,
                        nombre: 'Admin Santa Marta',
                        email: 'admin@santamarta.com',
                        passwordHash: adminHash,
                        rol: 'admin',
                        telefono: '+57 5 421 1234',
                        avatar: 'https://ui-avatars.com/api/?name=Admin+Santa+Marta&background=0D7377&color=fff',
                        fechaRegistro: new Date().toISOString(),
                        ultimoAcceso: null,
                        activo: true
                    },
                    {
                        id: 2,
                        nombre: 'Usuario Demo',
                        email: 'usuario@example.com',
                        passwordHash: userHash,
                        rol: 'cliente',
                        telefono: '+57 300 1234567',
                        avatar: 'https://ui-avatars.com/api/?name=Usuario+Demo&background=14919B&color=fff',
                        fechaRegistro: new Date().toISOString(),
                        ultimoAcceso: null,
                        activo: true
                    }
                ];
                
                localStorage.setItem(this.usuariosKey, JSON.stringify(usuariosDefault));
                console.info('✅ Usuarios por defecto creados.');
                console.info('Admin: admin@santamarta.com / Admin@2026');
                console.info('Usuario: usuario@example.com / User@2026');
            }
        } catch (error) {
            console.error('Error al inicializar usuarios:', error);
            throw error;
        }
    }

    /**
     * Registrar nuevo usuario con validación completa
     */
    async registrar(nombre, email, password, telefono = '', rol = 'cliente') {
        try {
            // Sanitizar inputs
            nombre = security.sanitizeHTML(nombre.trim());
            email = security.sanitizeHTML(email.trim().toLowerCase());
            telefono = security.sanitizeHTML(telefono.trim());

            // Validaciones
            if (!security.validateName(nombre)) {
                return { 
                    exito: false, 
                    mensaje: 'Nombre inválido (2-50 caracteres, solo letras)' 
                };
            }

            if (!security.validateEmail(email)) {
                return { 
                    exito: false, 
                    mensaje: 'Email inválido' 
                };
            }

            if (telefono && !security.validatePhone(telefono)) {
                return { 
                    exito: false, 
                    mensaje: 'Teléfono inválido' 
                };
            }

            const passwordValidation = security.validatePassword(password);
            if (!passwordValidation.valid) {
                return { 
                    exito: false, 
                    mensaje: 'Contraseña débil: ' + passwordValidation.errors.join(', ')
                };
            }

            const usuarios = this.obtenerTodosUsuarios();
            
            // Verificar si el email ya existe
            if (usuarios.some(u => u.email === email)) {
                return { exito: false, mensaje: 'El email ya está registrado' };
            }

            // Limitar cantidad de usuarios (protección básica)
            if (usuarios.length >= 1000) {
                return { exito: false, mensaje: 'Límite de usuarios alcanzado' };
            }

            // Hashear contraseña
            const passwordHash = await security.hashPassword(password);

            const nuevoUsuario = {
                id: Date.now(),
                nombre,
                email,
                passwordHash,
                rol: rol === 'admin' ? 'cliente' : rol, // Prevenir creación directa de admins
                telefono,
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=random`,
                fechaRegistro: new Date().toISOString(),
                ultimoAcceso: null,
                activo: true
            };
            
            usuarios.push(nuevoUsuario);
            localStorage.setItem(this.usuariosKey, JSON.stringify(usuarios));
            
            // Usuario seguro sin hash
            const usuarioSeguro = { ...nuevoUsuario };
            delete usuarioSeguro.passwordHash;
            
            return { exito: true, mensaje: 'Registro exitoso', usuario: usuarioSeguro };
        } catch (error) {
            console.error('Error en registro:', error);
            return { exito: false, mensaje: 'Error al registrar usuario' };
        }
    }

    /**
     * Login con rate limiting y validación
     */
    async login(email, password) {
        try {
            // Sanitizar inputs
            email = security.sanitizeHTML(email.trim().toLowerCase());

            // Validar formato
            if (!security.validateEmail(email)) {
                return { exito: false, mensaje: 'Email inválido' };
            }

            // Verificar rate limiting
            const rateLimit = security.checkRateLimit(email);
            if (!rateLimit.allowed) {
                return { exito: false, mensaje: rateLimit.message };
            }

            const usuarios = this.obtenerTodosUsuarios();
            const usuario = usuarios.find(u => u.email === email);
            
            if (!usuario) {
                security.recordFailedAttempt(email);
                return { 
                    exito: false, 
                    mensaje: 'Credenciales incorrectas',
                    intentosRestantes: rateLimit.remainingAttempts - 1
                };
            }

            // Verificar si el usuario está activo
            if (!usuario.activo) {
                return { exito: false, mensaje: 'Cuenta desactivada. Contacta al administrador.' };
            }

            // Verificar contraseña hasheada
            const passwordValida = await security.verifyPassword(password, usuario.passwordHash);
            
            if (!passwordValida) {
                security.recordFailedAttempt(email);
                return { 
                    exito: false, 
                    mensaje: 'Credenciales incorrectas',
                    intentosRestantes: rateLimit.remainingAttempts - 1
                };
            }

            // Login exitoso - limpiar intentos fallidos
            security.clearFailedAttempts(email);

            // Actualizar último acceso
            usuario.ultimoAcceso = new Date().toISOString();
            const index = usuarios.findIndex(u => u.id === usuario.id);
            usuarios[index] = usuario;
            localStorage.setItem(this.usuariosKey, JSON.stringify(usuarios));

            // Crear sesión segura
            const sessionToken = security.generateSessionToken();
            const sesion = {
                token: sessionToken,
                userId: usuario.id,
                loginTime: Date.now(),
                expiresAt: Date.now() + security.sessionTimeout
            };

            // Guardar usuario actual (sin hash) y sesión
            const usuarioSeguro = { ...usuario };
            delete usuarioSeguro.passwordHash;
            
            localStorage.setItem(this.usuarioActualKey, JSON.stringify(usuarioSeguro));
            localStorage.setItem(this.sessionKey, JSON.stringify(sesion));
            this.usuarioActual = usuarioSeguro;
            
            return { exito: true, mensaje: 'Login exitoso', usuario: usuarioSeguro };
        } catch (error) {
            console.error('Error en login:', error);
            return { exito: false, mensaje: 'Error al iniciar sesión' };
        }
    }

    /**
     * Logout seguro
     */
    logout() {
        try {
            localStorage.removeItem(this.usuarioActualKey);
            localStorage.removeItem(this.sessionKey);
            this.usuarioActual = null;
            return { exito: true, mensaje: 'Sesión cerrada' };
        } catch (error) {
            console.error('Error en logout:', error);
            return { exito: false, mensaje: 'Error al cerrar sesión' };
        }
    }

    /**
     * Obtener usuario actual con verificación de sesión
     */
    obtenerUsuarioActual() {
        try {
            const sessionData = localStorage.getItem(this.sessionKey);
            const userData = localStorage.getItem(this.usuarioActualKey);
            
            if (!sessionData || !userData) {
                return null;
            }

            const session = JSON.parse(sessionData);
            const usuario = JSON.parse(userData);

            // Verificar expiración de sesión
            if (security.isSessionExpired(session.loginTime)) {
                this.logout();
                return null;
            }

            return usuario;
        } catch (error) {
            console.error('Error al obtener usuario:', error);
            return null;
        }
    }

    /**
     * Verificar y renovar sesión
     */
    verificarSesion() {
        try {
            const sessionData = localStorage.getItem(this.sessionKey);
            if (!sessionData) return false;

            const session = JSON.parse(sessionData);
            
            if (security.isSessionExpired(session.loginTime)) {
                this.logout();
                return false;
            }

            // Renovar sesión si está cerca de expirar (últimas 2 horas)
            const timeRemaining = session.expiresAt - Date.now();
            if (timeRemaining < 2 * 60 * 60 * 1000) {
                session.expiresAt = Date.now() + security.sessionTimeout;
                localStorage.setItem(this.sessionKey, JSON.stringify(session));
            }

            return true;
        } catch (error) {
            console.error('Error al verificar sesión:', error);
            return false;
        }
    }

    /**
     * Obtener todos los usuarios (sin contraseñas)
     */
    obtenerTodosUsuarios() {
        try {
            const usuarios = localStorage.getItem(this.usuariosKey);
            return usuarios ? JSON.parse(usuarios) : [];
        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            return [];
        }
    }

    /**
     * Verificar si está autenticado
     */
    estaAutenticado() {
        return this.usuarioActual !== null && this.verificarSesion();
    }

    /**
     * Verificar si es admin
     */
    esAdmin() {
        return this.estaAutenticado() && this.usuarioActual.rol === 'admin';
    }

    /**
     * Actualizar perfil de usuario con validación
     */
    async actualizarPerfil(datos) {
        try {
            if (!this.estaAutenticado()) {
                return { exito: false, mensaje: 'No autenticado' };
            }

            // Sanitizar datos
            const datosSanitizados = security.sanitizeObject(datos);

            // Validar campos
            if (datosSanitizados.nombre && !security.validateName(datosSanitizados.nombre)) {
                return { exito: false, mensaje: 'Nombre inválido' };
            }

            if (datosSanitizados.telefono && !security.validatePhone(datosSanitizados.telefono)) {
                return { exito: false, mensaje: 'Teléfono inválido' };
            }

            const usuarios = this.obtenerTodosUsuarios();
            const index = usuarios.findIndex(u => u.id === this.usuarioActual.id);
            
            if (index === -1) {
                return { exito: false, mensaje: 'Usuario no encontrado' };
            }
            
            // No permitir cambiar email o rol desde aquí
            delete datosSanitizados.email;
            delete datosSanitizados.rol;
            delete datosSanitizados.passwordHash;
            
            usuarios[index] = { ...usuarios[index], ...datosSanitizados };
            localStorage.setItem(this.usuariosKey, JSON.stringify(usuarios));
            
            const usuarioActualizado = { ...usuarios[index] };
            delete usuarioActualizado.passwordHash;
            
            localStorage.setItem(this.usuarioActualKey, JSON.stringify(usuarioActualizado));
            this.usuarioActual = usuarioActualizado;
            
            return { exito: true, usuario: usuarioActualizado, mensaje: 'Perfil actualizado' };
        } catch (error) {
            console.error('Error al actualizar perfil:', error);
            return { exito: false, mensaje: 'Error al actualizar perfil' };
        }
    }

    /**
     * Cambiar contraseña con validación robusta
     */
    async cambiarPassword(passwordActual, passwordNueva) {
        try {
            if (!this.estaAutenticado()) {
                return { exito: false, mensaje: 'No autenticado' };
            }

            // Validar nueva contraseña
            const passwordValidation = security.validatePassword(passwordNueva);
            if (!passwordValidation.valid) {
                return { 
                    exito: false, 
                    mensaje: 'Contraseña débil: ' + passwordValidation.errors.join(', ')
                };
            }

            const usuarios = this.obtenerTodosUsuarios();
            const usuario = usuarios.find(u => u.id === this.usuarioActual.id);
            
            if (!usuario) {
                return { exito: false, mensaje: 'Usuario no encontrado' };
            }

            // Verificar contraseña actual
            const passwordValida = await security.verifyPassword(passwordActual, usuario.passwordHash);
            if (!passwordValida) {
                return { exito: false, mensaje: 'Contraseña actual incorrecta' };
            }

            // No permitir misma contraseña
            const mismPassword = await security.verifyPassword(passwordNueva, usuario.passwordHash);
            if (mismPassword) {
                return { exito: false, mensaje: 'La nueva contraseña debe ser diferente' };
            }

            // Actualizar contraseña
            usuario.passwordHash = await security.hashPassword(passwordNueva);
            const index = usuarios.findIndex(u => u.id === usuario.id);
            usuarios[index] = usuario;
            localStorage.setItem(this.usuariosKey, JSON.stringify(usuarios));
            
            return { exito: true, mensaje: 'Contraseña actualizada correctamente' };
        } catch (error) {
            console.error('Error al cambiar contraseña:', error);
            return { exito: false, mensaje: 'Error al cambiar contraseña' };
        }
    }
}

// Instancia global
const auth = new SistemaAutenticacion();

// Exportar a window para acceso global
if (typeof window !== 'undefined') {
    window.auth = auth;
}

// Actualizar UI cuando cambia el estado de autenticación
function actualizarUIAutenticacion() {
    const btnLogin = document.getElementById('btnLogin');
    const btnRegister = document.getElementById('btnRegister');
    const userMenu = document.getElementById('userMenu');
    const menuAdmin = document.getElementById('menuAdmin');
    const userName = document.getElementById('userName');
    
    if (auth.estaAutenticado()) {
        // Ocultar botones de login/registro
        if (btnLogin) btnLogin.style.display = 'none';
        if (btnRegister) btnRegister.style.display = 'none';
        
        // Mostrar menú de usuario
        if (userMenu) userMenu.classList.add('show');
        
        // Mostrar/Ocultar opción de admin según rol
        if (menuAdmin) {
            menuAdmin.style.display = auth.esAdmin() ? 'block' : 'none';
        }
        
        // Actualizar nombre de usuario
        if (userName) {
            userName.textContent = auth.usuarioActual.nombre;
        }
    } else {
        // Mostrar botones de login/registro
        if (btnLogin) btnLogin.style.display = 'inline-block';
        if (btnRegister) btnRegister.style.display = 'inline-block';
        
        // Ocultar menú de usuario
        if (userMenu) userMenu.classList.remove('show');
    }
    
    // Agregar estilos CSS si no existen
    agregarEstilosAuth();
}

function logout() {
    auth.logout();
    actualizarUIAutenticacion();
    alert('Sesión cerrada');
    window.scrollTo(0, 0);
}

function agregarEstilosAuth() {
    if (document.querySelector('#estilos-auth')) return;
    
    const estilos = document.createElement('style');
    estilos.id = 'estilos-auth';
    estilos.textContent = `
        .usuario-menu {
            position: relative;
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            padding: 5px 10px;
            border-radius: 20px;
            background: rgba(255, 107, 53, 0.1);
            transition: background 0.3s;
        }
        
        .usuario-menu:hover {
            background: rgba(255, 107, 53, 0.2);
        }
        
        .avatar-mini {
            width: 30px;
            height: 30px;
            border-radius: 50%;
            border: 2px solid #FF6B35;
        }
        
        .dropdown-menu {
            display: none;
            position: absolute;
            top: 100%;
            right: 0;
            background: white;
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 10px 0;
            min-width: 200px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            z-index: 1000;
            margin-top: 5px;
        }
        
        .usuario-menu:hover .dropdown-menu {
            display: block;
        }
        
        .dropdown-menu a {
            display: block;
            padding: 10px 20px;
            color: #2D3436;
            text-decoration: none;
            transition: background 0.2s;
        }
        
        .dropdown-menu a:hover {
            background: #F7F9FC;
            color: #FF6B35;
        }
        
        .auth-buttons {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        
        .btn-small {
            padding: 8px 15px;
            font-size: 0.9rem;
        }
        
        /* Modal Styles */
        .modal-backdrop {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: 1000;
            align-items: center;
            justify-content: center;
        }
        
        .modal-backdrop.show {
            display: flex;
        }
        
        .modal-dialog {
            background: white;
            border-radius: 16px;
            padding: 36px;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 20px 60px rgba(13, 115, 119, 0.15);
            animation: slideInDown 0.3s ease;
            border: 1px solid rgba(13, 115, 119, 0.1);
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 28px;
            padding-bottom: 16px;
            border-bottom: 2px solid #F4D35E;
        }
        
        .modal-header h2 {
            margin: 0;
            color: #0D7377;
            font-weight: 800;
            font-size: 1.6rem;
            letter-spacing: -0.5px;
        }
        
        .modal-close {
            background: none;
            border: none;
            font-size: 28px;
            cursor: pointer;
            color: #999;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 6px;
            transition: all 0.3s ease;
        }
        
        .modal-close:hover {
            background: rgba(13, 115, 119, 0.1);
            color: #0D7377;
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        .form-group label {
            display: block;
            margin-bottom: 8px;
            font-weight: 700;
            color: #0D7377;
            font-size: 0.95rem;
            letter-spacing: -0.2px;
        }
        
        .form-group input,
        .form-group textarea,
        .form-group select {
            width: 100%;
            padding: 12px 14px;
            border: 2px solid #e8e8e8;
            border-radius: 8px;
            font-size: 0.95rem;
            color: #2a2a2a;
            font-family: inherit;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            background: white;
        }
        
        .form-group input::placeholder,
        .form-group textarea::placeholder {
            color: #999;
        }
        
        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
            outline: none;
            border-color: #0D7377;
            box-shadow: 0 0 0 3px rgba(13, 115, 119, 0.1);
            background: #fdfbf8;
        }
        
        .modal-footer {
            margin-top: 28px;
        }
        
        .modal-footer button {
            width: 100%;
            margin-bottom: 10px;
            font-weight: 700;
            letter-spacing: -0.2px;
        }
        
        .modal-footer button:last-child {
            margin-bottom: 0;
        }
        
        .enlace-modal {
            text-align: center;
            margin-top: 15px;
            color: #636E72;
        }
        
        .enlace-modal a {
            color: #FF6B35;
            text-decoration: none;
            font-weight: 600;
            cursor: pointer;
        }
        
        .enlace-modal a:hover {
            text-decoration: underline;
        }
        
        .mensaje-error {
            background: #FADBD8;
            color: #78281F;
            padding: 10px;
            border-radius: 6px;
            margin-bottom: 15px;
            border-left: 4px solid #E74C3C;
        }
        
        .mensaje-exito {
            background: #D5F4E6;
            color: #186A3B;
            padding: 10px;
            border-radius: 6px;
            margin-bottom: 15px;
            border-left: 4px solid #27AE60;
        }
    `;
    document.head.appendChild(estilos);
}

// ============================================
// MODALES DE AUTENTICACIÓN
// ============================================

function crearModalLogin() {
    const modal = document.createElement('div');
    modal.id = 'modalLogin';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-header">
                <h2>Iniciar Sesión</h2>
                <button class="modal-close" onclick="cerrarModal('modalLogin')">×</button>
            </div>
            <div class="modal-body">
                <div id="loginError"></div>
                <form id="formLogin" onsubmit="realizarLogin(event)">
                    <div class="form-group">
                        <label for="loginEmail">Email:</label>
                        <input type="email" id="loginEmail" required placeholder="tu@email.com">
                    </div>
                    <div class="form-group">
                        <label for="loginPassword">Contraseña:</label>
                        <input type="password" id="loginPassword" required placeholder="••••••••">
                    </div>
                    <div class="modal-footer">
                        <button type="submit" class="btn btn-primary">Ingresar</button>
                    </div>
                </form>
                <div class="enlace-modal">
                    ¿No tienes cuenta? <a onclick="abrirRegistroModal(); cerrarModal('modalLogin');">Regístrate aquí</a>
                </div>
                <div class="demo-credentials" style="text-align: center; margin-top: 15px; padding: 12px; background: #f8f9fa; border-radius: 8px; font-size: 0.9rem;">
                    <p style="margin: 0 0 8px 0; font-weight: 600; color: #0D7377;">Credenciales de Demostración:</p>
                    <p style="margin: 4px 0;">📧 Admin: <code style="background: white; padding: 2px 6px; border-radius: 4px;">admin@santamarta.com</code> / <code style="background: white; padding: 2px 6px; border-radius: 4px;">Admin@2026</code></p>
                    <p style="margin: 4px 0;">👤 Usuario: <code style="background: white; padding: 2px 6px; border-radius: 4px;">usuario@example.com</code> / <code style="background: white; padding: 2px 6px; border-radius: 4px;">User@2026</code></p>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function crearModalRegistro() {
    const modal = document.createElement('div');
    modal.id = 'modalRegistro';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-header">
                <h2>Registrarse</h2>
                <button class="modal-close" onclick="cerrarModal('modalRegistro')">×</button>
            </div>
            <div class="modal-body">
                <div id="registroError"></div>
                <form id="formRegistro" onsubmit="realizarRegistro(event)">
                    <div class="form-group">
                        <label for="registroNombre">Nombre Completo:</label>
                        <input type="text" id="registroNombre" required placeholder="Tu nombre">
                    </div>
                    <div class="form-group">
                        <label for="registroEmail">Email:</label>
                        <input type="email" id="registroEmail" required placeholder="tu@email.com">
                    </div>
                    <div class="form-group">
                        <label for="registroTelefono">Teléfono (opcional):</label>
                        <input type="tel" id="registroTelefono" placeholder="+57 300 1234567">
                    </div>
                    <div class="form-group">
                        <label for="registroPassword">Contraseña:</label>
                        <input type="password" id="registroPassword" required placeholder="••••••••" 
                               minlength="8" title="Mínimo 8 caracteres con mayúsculas, minúsculas, números y símbolos">
                        <small style="color: #666; font-size: 0.85rem;">Mínimo 8 caracteres: mayúsculas, minúsculas, números y símbolos (!@#$%^&*)</small>
                    </div>
                    <div class="form-group">
                        <label for="registroPasswordConfirm">Confirmar Contraseña:</label>
                        <input type="password" id="registroPasswordConfirm" required placeholder="••••••••">
                    </div>
                    <div class="modal-footer">
                        <button type="submit" class="btn btn-primary">Crear Cuenta</button>
                    </div>
                </form>
                <div class="enlace-modal">
                    ¿Ya tienes cuenta? <a onclick="abrirLoginModal(); cerrarModal('modalRegistro');">Inicia sesión aquí</a>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function abrirLoginModal() {
    let modal = document.getElementById('modalLogin');
    if (!modal) {
        crearModalLogin();
        modal = document.getElementById('modalLogin');
    }
    modal.classList.add('show');
}

function abrirRegistroModal() {
    let modal = document.getElementById('modalRegistro');
    if (!modal) {
        crearModalRegistro();
        modal = document.getElementById('modalRegistro');
    }
    modal.classList.add('show');
}

function cerrarModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
    }
}

async function realizarLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    const submitBtn = event.target.querySelector('button[type="submit"]');
    
    try {
        // Deshabilitar botón y mostrar loading
        submitBtn.disabled = true;
        submitBtn.textContent = 'Iniciando...';
        
        const resultado = await auth.login(email, password);
        
        if (resultado.exito) {
            cerrarModal('modalLogin');
            actualizarUIAutenticacion();
            
            // Notificación profesional
            mostrarNotificacion('success', `¡Bienvenido ${security.escapeHTML(resultado.usuario.nombre)}!`);
        } else {
            errorDiv.innerHTML = `<div class="mensaje-error">${security.escapeHTML(resultado.mensaje)}</div>`;
            if (resultado.intentosRestantes !== undefined) {
                errorDiv.innerHTML += `<div class="mensaje-warning">Intentos restantes: ${resultado.intentosRestantes}</div>`;
            }
        }
    } catch (error) {
        console.error('Error en login:', error);
        errorDiv.innerHTML = '<div class="mensaje-error">Error al iniciar sesión. Intenta nuevamente.</div>';
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Ingresar';
    }
}

async function realizarRegistro(event) {
    event.preventDefault();
    
    const nombre = document.getElementById('registroNombre').value;
    const email = document.getElementById('registroEmail').value;
    const password = document.getElementById('registroPassword').value;
    const passwordConfirm = document.getElementById('registroPasswordConfirm').value;
    const telefono = document.getElementById('registroTelefono').value;
    const errorDiv = document.getElementById('registroError');
    const submitBtn = event.target.querySelector('button[type="submit"]');
    
    try {
        // Limpiar mensajes anteriores
        errorDiv.innerHTML = '';
        
        // Validar contraseñas coinciden
        if (password !== passwordConfirm) {
            errorDiv.innerHTML = '<div class="mensaje-error">Las contraseñas no coinciden</div>';
            return;
        }
        
        // Deshabilitar botón y mostrar loading
        submitBtn.disabled = true;
        submitBtn.textContent = 'Registrando...';
        
        const resultado = await auth.registrar(nombre, email, password, telefono);
        
        if (resultado.exito) {
            errorDiv.innerHTML = `<div class="mensaje-exito">${security.escapeHTML(resultado.mensaje)}. Redirigiendo al login...</div>`;
            document.getElementById('formRegistro').reset();
            setTimeout(() => {
                cerrarModal('modalRegistro');
                abrirLoginModal();
            }, 2000);
        } else {
            errorDiv.innerHTML = `<div class="mensaje-error">${security.escapeHTML(resultado.mensaje)}</div>`;
        }
    } catch (error) {
        console.error('Error en registro:', error);
        errorDiv.innerHTML = '<div class="mensaje-error">Error al registrar. Intenta nuevamente.</div>';
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Crear Cuenta';
    }
}

// Cerrar modales
function cerrarModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

// Cerrar modales al hacer click fuera
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal-backdrop')) {
        event.target.classList.remove('show');
    }
});

/**
 * Sistema de notificaciones profesional tipo toast
 * @param {string} type - 'success', 'error', 'warning', 'info'
 * @param {string} message - Mensaje a mostrar
 * @param {number} duration - Duración en ms (default: 4000)
 */
function mostrarNotificacion(type = 'info', message = '', duration = 4000) {
    // Crear contenedor si no existe
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 400px;
        `;
        document.body.appendChild(container);
    }

    // Crear toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };

    const colors = {
        success: {bg: '#10B981', border: '#059669'},
        error: {bg: '#EF4444', border: '#DC2626'},
        warning: {bg: '#F59E0B', border: '#D97706'},
        info: {bg: '#3B82F6', border: '#2563EB'}
    };

    const color = colors[type] || colors.info;
    
    toast.style.cssText = `
        background: ${color.bg};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        border-left: 4px solid ${color.border};
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideInRight 0.3s ease, fadeOut 0.3s ease ${duration - 300}ms forwards;
        font-weight: 500;
        min-width: 300px;
    `;

    toast.innerHTML = `
        <span style="font-size: 20px; font-weight: bold;">${icons[type]}</span>
        <span style="flex: 1;">${message}</span>
        <button onclick="this.parentElement.remove()" style="
            background: none;
            border: none;
            color: white;
            font-size: 20px;
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0.8;
            transition: opacity 0.2s;
        " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.8'">×</button>
    `;

    container.appendChild(toast);

    // Auto remover
    setTimeout(() => {
        toast.remove();
    }, duration);
}

// Agregar animaciones CSS si no existen
if (!document.getElementById('toast-animations')) {
    const style = document.createElement('style');
    style.id = 'toast-animations';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes fadeOut {
            to {
                opacity: 0;
                transform: translateX(400px);
            }
        }
    `;
    document.head.appendChild(style);
}

// Actualizar credenciales demo en modal
function actualizarCredencialesDemo() {
    const demoInfo = document.querySelector('.demo-credentials');
    if (demoInfo) {
        demoInfo.innerHTML = `
            <p><strong>Credenciales de Demostración:</strong></p>
            <p>📧 Admin: admin@santamarta.com / Admin@2026</p>
            <p>👤 Usuario: usuario@example.com / User@2026</p>
            <p style="font-size: 0.85rem; color: #999; margin-top: 8px;">
                ℹ️ Las contraseñas ahora requieren: 8+ caracteres, mayúsculas, minúsculas, números y símbolos
            </p>
        `;
    }
}
