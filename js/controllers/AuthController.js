/**
 * ============================================
 * CONTROLADOR DE AUTENTICACIÓN
 * Maneja las interacciones de UI con AuthService
 * ============================================
 */

class AuthController {
    constructor() {
        this.authService = null;
        this.notificationService = null; // Se inicializará después
    }

    /**
     * Obtener AuthService
     */
    getAuthService() {
        if (!this.authService) {
            this.authService = window.authService || authService;
        }
        return this.authService;
    }

    /**
     * Inicializar controlador
     */
    async init() {
        this.authService = this.getAuthService();
        await this.authService.init();
        this.updateUI();
        this.setupEventListeners();
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Botones de autenticación
        const btnLogin = document.getElementById('btnLogin');
        if (btnLogin) {
            btnLogin.addEventListener('click', () => this.openLoginModal());
        }

        const btnRegister = document.getElementById('btnRegister');
        if (btnRegister) {
            btnRegister.addEventListener('click', () => this.openRegistroModal());
        }

        // Botón de Carrito
        const btnCart = document.getElementById('btnCart');
        if (btnCart) {
            btnCart.addEventListener('click', () => this.openCartModal());
        }

        // Selector de Idioma
        const languageSelector = document.getElementById('languageSelector');
        if (languageSelector) {
            languageSelector.addEventListener('change', (e) => {
                localizationService.changeLanguage(e.target.value);
                this.updateUILanguage();
            });
        }

        // Botón de Tema
        const btnTheme = document.getElementById('btnTheme');
        if (btnTheme) {
            btnTheme.addEventListener('click', () => {
                themeService.toggleTheme();
                this.updateThemeIcon();
            });
        }

        // Listeners para links del dropdown
        this.setupDropdownListeners();
            btnRegister.addEventListener('click', () => this.openRegistroModal());
        }

        // Listeners para links del dropdown
        this.setupDropdownListeners();

        // Listener para botón de usuario
        const btnUserToggle = document.getElementById('btnUserToggle');
        if (btnUserToggle) {
            btnUserToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const dropdown = btnUserToggle.parentElement.querySelector('.user-dropdown');
                if (dropdown) {
                    dropdown.classList.toggle('active');
                }
            });
        }

        // Cerrar dropdown al hacer click fuera
        document.addEventListener('click', (e) => {
            const userMenus = document.querySelectorAll('.user-dropdown');
            userMenus.forEach(menu => {
                if (!menu.parentElement.contains(e.target)) {
                    menu.classList.remove('active');
                }
            });
        });

        // Cerrar dropdown cuando se hace click en un link
        const dropdownLinks = document.querySelectorAll('.user-dropdown a');
        dropdownLinks.forEach(link => {
            link.addEventListener('click', () => {
                const dropdown = link.closest('.user-dropdown');
                if (dropdown) {
                    dropdown.classList.remove('active');
                }
            });
        });

        // Cerrar modales al hacer click en backdrop
        document.addEventListener('click', (event) => {
            if (event.target.classList.contains('modal-backdrop')) {
                event.target.classList.remove('show');
            }
        });
    }

    /**
     * Configurar listeners para los links del dropdown de usuario
     */
    setupDropdownListeners() {
        const linkMiPerfil = document.getElementById('linkMiPerfil');
        const linkPanelAdmin = document.getElementById('linkPanelAdmin');
        const linkCerrarSesion = document.getElementById('linkCerrarSesion');

        if (linkMiPerfil) {
            linkMiPerfil.addEventListener('click', (e) => {
                e.preventDefault();
                // Llamar con retry si no está disponible
                this.executeWhenReady('abrirPerfilUsuario', () => {
                    const dropdown = linkMiPerfil.closest('.user-dropdown');
                    if (dropdown) dropdown.classList.remove('active');
                });
            });
        }

        if (linkPanelAdmin) {
            linkPanelAdmin.addEventListener('click', (e) => {
                e.preventDefault();
                this.executeWhenReady('abrirPanelAdmin', () => {
                    const dropdown = linkPanelAdmin.closest('.user-dropdown');
                    if (dropdown) dropdown.classList.remove('active');
                });
            });
        }

        if (linkCerrarSesion) {
            linkCerrarSesion.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.auth && typeof window.auth.logout === 'function') {
                    window.auth.logout();
                    location.reload();
                }
            });
        }
    }

    /**
     * Ejecutar función cuando esté disponible
     */
    executeWhenReady(functionName, callback) {
        if (window[functionName] && typeof window[functionName] === 'function') {
            window[functionName]();
            if (callback) callback();
        } else {
            // Reintentar después de 500ms si no está disponible
            setTimeout(() => {
                if (window[functionName] && typeof window[functionName] === 'function') {
                    window[functionName]();
                    if (callback) callback();
                } else {
                    console.error(`Función ${functionName} no disponible después de esperar`);
                }
            }, 500);
        }
    }

    /**
     * Actualizar UI según estado de autenticación
     */
    updateUI() {
        const btnLogin = document.getElementById('btnLogin');
        const btnRegister = document.getElementById('btnRegister');
        const userMenu = document.getElementById('userMenu');
        const menuAdmin = document.getElementById('menuAdmin');
        const userName = document.getElementById('userName');
        
        const authService = this.getAuthService();
        if (authService.isAuthenticated()) {
            if (btnLogin) btnLogin.style.display = 'none';
            if (btnRegister) btnRegister.style.display = 'none';
            if (userMenu) {
                userMenu.classList.add('show');
            }
            
            if (menuAdmin) {
                menuAdmin.style.display = authService.isAdmin() ? 'block' : 'none';
            }
            
            if (userName && authService.currentUser) {
                userName.textContent = authService.currentUser.nombre;
            }
        } else {
            if (btnLogin) btnLogin.style.display = 'inline-block';
            if (btnRegister) btnRegister.style.display = 'inline-block';
            if (userMenu) {
                userMenu.classList.remove('show');
            }
        }
    }

    /**
     * Manejar login
     * @param {Event} event
     */
    async handleLogin(event) {
        event.preventDefault();
        
        const email = document.getElementById('loginEmail')?.value;
        const password = document.getElementById('loginPassword')?.value;
        const errorDiv = document.getElementById('loginError');
        const submitBtn = event.target.querySelector('button[type="submit"]');
        
        if (!email || !password) {
            if (errorDiv) {
                errorDiv.innerHTML = '<div class="mensaje-error">Por favor completa todos los campos</div>';
            }
            return;
        }

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Iniciando...';
            
            const authService = this.getAuthService();
            const result = await authService.login(email, password);
            
            if (result.success) {
                this.closeModal('modalLogin');
                this.updateUI();
                
                if (typeof mostrarNotificacion === 'function') {
                    mostrarNotificacion('success', `¡Bienvenido ${security.escapeHTML(result.user.nombre)}!`);
                }
            } else {
                if (errorDiv) {
                    errorDiv.innerHTML = `<div class="mensaje-error">${security.escapeHTML(result.message)}</div>`;
                    if (result.remainingAttempts !== undefined) {
                        errorDiv.innerHTML += `<div class="mensaje-warning">Intentos restantes: ${result.remainingAttempts}</div>`;
                    }
                }
            }
        } catch (error) {
            console.error('Error en login:', error);
            if (errorDiv) {
                errorDiv.innerHTML = '<div class="mensaje-error">Error al iniciar sesión. Intenta nuevamente.</div>';
            }
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Ingresar';
        }
    }

    /**
     * Manejar registro
     * @param {Event} event
     */
    async handleRegister(event) {
        event.preventDefault();
        
        const nombre = document.getElementById('registroNombre')?.value;
        const email = document.getElementById('registroEmail')?.value;
        const password = document.getElementById('registroPassword')?.value;
        const passwordConfirm = document.getElementById('registroPasswordConfirm')?.value;
        const telefono = document.getElementById('registroTelefono')?.value;
        const errorDiv = document.getElementById('registroError');
        const submitBtn = event.target.querySelector('button[type="submit"]');
        
        if (errorDiv) errorDiv.innerHTML = '';
        
        if (password !== passwordConfirm) {
            if (errorDiv) {
                errorDiv.innerHTML = '<div class="mensaje-error">Las contraseñas no coinciden</div>';
            }
            return;
        }
        
        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Registrando...';
            
            const authService = this.getAuthService();
            const result = await authService.register({ nombre, email, password, telefono });
            
            if (result.success) {
                if (errorDiv) {
                    errorDiv.innerHTML = `<div class="mensaje-exito">${security.escapeHTML(result.message)}. Redirigiendo al login...</div>`;
                }
                document.getElementById('formRegistro')?.reset();
                setTimeout(() => {
                    this.closeModal('modalRegistro');
                    this.openLoginModal();
                }, 2000);
            } else {
                if (errorDiv) {
                    errorDiv.innerHTML = `<div class="mensaje-error">${security.escapeHTML(result.message)}</div>`;
                }
            }
        } catch (error) {
            console.error('Error en registro:', error);
            if (errorDiv) {
                errorDiv.innerHTML = '<div class="mensaje-error">Error al registrar. Intenta nuevamente.</div>';
            }
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Crear Cuenta';
        }
    }

    /**
     * Manejar logout
     */
    handleLogout() {
        const authService = this.getAuthService();
        const result = authService.logout();
        this.updateUI();
        
        if (typeof mostrarNotificacion === 'function') {
            mostrarNotificacion('success', 'Sesión cerrada correctamente');
        }
        
        // Scroll al inicio
        window.scrollTo(0, 0);
    }

    /**
     * Abrir modal de login
     */
    openLoginModal() {
        let modal = document.getElementById('modalLogin');
        if (!modal) {
            modal = this.createLoginModal();
        }
        modal.classList.add('show');
    }

    /**
     * Abrir modal de registro
     */
    openRegistroModal() {
        let modal = document.getElementById('modalRegistro');
        if (!modal) {
            modal = this.createRegistroModal();
        }
        modal.classList.add('show');
    }

    /**
     * Cerrar modal
     * @param {string} modalId
     */
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
        }
    }

    /**
     * Crear modal de login
     */
    createLoginModal() {
        const modal = document.createElement('div');
        modal.id = 'modalLogin';
        modal.className = 'modal-backdrop';
        modal.innerHTML = `
            <div class="modal-dialog" role="dialog" aria-labelledby="loginTitle" aria-modal="true">
                <div class="modal-header">
                    <h2 id="loginTitle">Iniciar Sesión</h2>
                    <button class="modal-close" onclick="authController.closeModal('modalLogin')" aria-label="Cerrar modal">×</button>
                </div>
                <div class="modal-body">
                    <div id="loginError" role="alert"></div>
                    <form id="formLogin" onsubmit="authController.handleLogin(event)">
                        <div class="form-group">
                            <label for="loginEmail">Email:</label>
                            <input type="email" id="loginEmail" required placeholder="tu@email.com" autocomplete="email">
                        </div>
                        <div class="form-group">
                            <label for="loginPassword">Contraseña:</label>
                            <input type="password" id="loginPassword" required placeholder="••••••••" autocomplete="current-password">
                        </div>
                        <div class="modal-footer">
                            <button type="submit" class="btn btn-primary">Ingresar</button>
                        </div>
                    </form>
                    <div class="enlace-modal">
                        ¿No tienes cuenta? <a href="#" onclick="authController.openRegistroModal(); authController.closeModal('modalLogin'); return false;">Regístrate aquí</a>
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
        return modal;
    }

    /**
     * Crear modal de registro
     */
    createRegistroModal() {
        const modal = document.createElement('div');
        modal.id = 'modalRegistro';
        modal.className = 'modal-backdrop';
        modal.innerHTML = `
            <div class="modal-dialog" role="dialog" aria-labelledby="registroTitle" aria-modal="true">
                <div class="modal-header">
                    <h2 id="registroTitle">Registrarse</h2>
                    <button class="modal-close" onclick="authController.closeModal('modalRegistro')" aria-label="Cerrar modal">×</button>
                </div>
                <div class="modal-body">
                    <div id="registroError" role="alert"></div>
                    <form id="formRegistro" onsubmit="authController.handleRegister(event)">
                        <div class="form-group">
                            <label for="registroNombre">Nombre Completo:</label>
                            <input type="text" id="registroNombre" required placeholder="Tu nombre" autocomplete="name">
                        </div>
                        <div class="form-group">
                            <label for="registroEmail">Email:</label>
                            <input type="email" id="registroEmail" required placeholder="tu@email.com" autocomplete="email">
                        </div>
                        <div class="form-group">
                            <label for="registroTelefono">Teléfono (opcional):</label>
                            <input type="tel" id="registroTelefono" placeholder="+57 300 1234567" autocomplete="tel">
                        </div>
                        <div class="form-group">
                            <label for="registroPassword">Contraseña:</label>
                            <input type="password" id="registroPassword" required placeholder="••••••••" 
                                   minlength="8" title="Mínimo 8 caracteres con mayúsculas, minúsculas, números y símbolos" autocomplete="new-password">
                            <small style="color: #666; font-size: 0.85rem;">Mínimo 8 caracteres: mayúsculas, minúsculas, números y símbolos (!@#$%^&*)</small>
                        </div>
                        <div class="form-group">
                            <label for="registroPasswordConfirm">Confirmar Contraseña:</label>
                            <input type="password" id="registroPasswordConfirm" required placeholder="••••••••" autocomplete="new-password">
                        </div>
                        <div class="modal-footer">
                            <button type="submit" class="btn btn-primary">Crear Cuenta</button>
                        </div>
                    </form>
                    <div class="enlace-modal">
                        ¿Ya tienes cuenta? <a href="#" onclick="authController.openLoginModal(); authController.closeModal('modalRegistro'); return false;">Inicia sesión aquí</a>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        return modal;
    }

    /**
     * Abrir modal de carrito
     */
    openCartModal() {
        const cartItems = cartService.getCart();
        const total = cartService.getTotal();

        const modal = document.createElement('div');
        modal.id = 'modalCarrito';
        modal.className = 'modal-backdrop show';
        modal.innerHTML = `
            <div class="modal-dialog modal-lg">
                <div class="modal-header">
                    <h2>🛒 Carrito de Compras</h2>
                    <button class="modal-close" onclick="cerrarModal('modalCarrito')">×</button>
                </div>
                <div class="modal-body">
                    ${cartItems.length === 0 ? '<p>Tu carrito está vacío</p>' : `
                        <div class="cart-items">
                            ${cartItems.map(item => `
                                <div class="cart-item">
                                    <h3>${item.nombre}</h3>
                                    <p>Precio: $${item.precio.toLocaleString()}</p>
                                    <p>Cantidad: ${item.cantidad}</p>
                                    <p><strong>Subtotal: $${item.subtotal.toLocaleString()}</strong></p>
                                </div>
                            `).join('')}
                        </div>
                        <div class="cart-total">
                            <h3>Total: $${total.toLocaleString()}</h3>
                        </div>
                    `}
                </div>
                <div class="modal-footer">
                    ${cartItems.length > 0 ? `
                        <button class="btn btn-danger" onclick="cartService.clearCart(); location.reload();">Vaciar Carrito</button>
                        <button class="btn btn-primary" onclick="alert('Procesar pago - próxima versión');">Proceder al Pago</button>
                    ` : ''}
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        return modal;
    }

    /**
     * Actualizar UI de idioma
     */
    updateUILanguage() {
        // Aquí se actualizarían los textos de la página
        console.log('Idioma actualizado a:', localizationService.getCurrentLanguage());
    }

    /**
     * Actualizar icono de tema
     */
    updateThemeIcon() {
        const btnTheme = document.getElementById('btnTheme');
        if (btnTheme) {
            const theme = themeService.getCurrentTheme();
            btnTheme.innerHTML = theme === 'dark' ? '<i class="fas fa-sun" aria-hidden="true"></i>' : '<i class="fas fa-moon" aria-hidden="true"></i>';
        }
    }

    /**
     * Actualizar contador del carrito
     */
    updateCartCount() {
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            const count = cartService.getItemCount();
            cartCount.textContent = count;
            cartCount.style.display = count > 0 ? 'flex' : 'none';
        }
    }
}

// Instancia global
const authController = new AuthController();

// Exposer authController globally
window.authController = authController;

// Funciones globales para compatibilidad
function abrirLoginModal() {
    authController.openLoginModal();
}

function abrirRegistroModal() {
    authController.openRegistroModal();
}

function cerrarModal(modalId) {
    authController.closeModal(modalId);
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthController;
}
