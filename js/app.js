/**
 * ============================================
 * APLICACIÓN PRINCIPAL - SANTA MARTA TOURS
 * Bootstrap y orquestación de la aplicación
 * ============================================
 */

class App {
    constructor() {
        this.initialized = false;
        this.services = {};
        this.controllers = {};
    }

    /**
     * Inicializar aplicación completa
     */
    async init() {
        if (this.initialized) {
            console.warn('App ya inicializada');
            return;
        }

        try {
            console.log('🚀 Iniciando Santa Marta Tours...');

            // 0. Limpiar modales residuales
            this.cleanupModals();

            // 1. Inicializar servicios
            await this.initializeServices();

            // 2. Inicializar controladores
            await this.initializeControllers();

            // 3. Configurar eventos globales
            this.setupGlobalEvents();

            // 4. Verificar sesión
            this.checkSession();

            this.initialized = true;
            console.log('✓ Aplicación inicializada correctamente');

        } catch (error) {
            console.error('Error inicializando aplicación:', error);
            this.handleInitError(error);
        }
    }

    /**
     * Limpiar modales residuales
     */
    cleanupModals() {
        // Remover todos los modales con clase 'show'
        document.querySelectorAll('.modal-backdrop.show').forEach(modal => {
            modal.remove();
        });

        // Remover clase modal-open del body
        document.body.classList.remove('modal-open');

        console.log('✓ Modales residuales limpios');
    }
    /**
     * Inicializar servicios
     */
    async initializeServices() {
        console.log('📦 Inicializando servicios...');

        try {
            // StorageService (ya está disponible como singleton)
            this.services.storage = storageService;

            // AuthService
            if (typeof authService !== 'undefined') {
                await authService.init();
                this.services.auth = authService;
                console.log('  ✓ AuthService inicializado');
            }

            // DestinationService
            if (typeof destinationService !== 'undefined') {
                await destinationService.init();
                this.services.destinations = destinationService;
                console.log('  ✓ DestinationService inicializado');
            }

            // BookingService
            if (typeof bookingService !== 'undefined') {
                await bookingService.init();
                this.services.booking = bookingService;
                console.log('  ✓ BookingService inicializado');
            }

            // CartService
            if (typeof cartService !== 'undefined') {
                await cartService.init();
                this.services.cart = cartService;
                console.log('  ✓ CartService inicializado');
            }

            // ReviewService
            if (typeof reviewService !== 'undefined') {
                await reviewService.init();
                this.services.reviews = reviewService;
                console.log('  ✓ ReviewService inicializado');
            }

            // FavoritesService
            if (typeof favoritesService !== 'undefined') {
                await favoritesService.init();
                this.services.favorites = favoritesService;
                console.log('  ✓ FavoritesService inicializado');
            }

            // PaymentService
            if (typeof paymentService !== 'undefined') {
                await paymentService.init();
                this.services.payments = paymentService;
                console.log('  ✓ PaymentService inicializado');
            }

            // LocalizationService
            if (typeof localizationService !== 'undefined') {
                await localizationService.init();
                this.services.localization = localizationService;
                console.log('  ✓ LocalizationService inicializado');
            }

            // ThemeService
            if (typeof themeService !== 'undefined') {
                await themeService.init();
                this.services.theme = themeService;
                console.log('  ✓ ThemeService inicializado');
            }

            // NotificationService
            if (typeof notificationService !== 'undefined') {
                notificationService.init();
                this.services.notifications = notificationService;
                console.log('  ✓ NotificationService inicializado');
            }

            console.log('✓ Servicios inicializados');
        } catch (error) {
            console.error('Error inicializando servicios:', error);
            throw error;
        }
    }

    /**
     * Inicializar controladores
     */
    async initializeControllers() {
        console.log('🎮 Inicializando controladores...');

        try {
            // AuthController
            if (typeof authController !== 'undefined') {
                await authController.init();
                this.controllers.auth = authController;
                console.log('  ✓ AuthController inicializado');
            }

            // DestinationController
            if (typeof destinationController !== 'undefined') {
                await destinationController.init();
                this.controllers.destinations = destinationController;
                console.log('  ✓ DestinationController inicializado');
            }

            console.log('✓ Controladores inicializados');
        } catch (error) {
            console.error('Error inicializando controladores:', error);
            throw error;
        }
    }

    /**
     * Configurar eventos globales
     */
    setupGlobalEvents() {
        console.log('⚡ Configurando eventos globales...');

        // Scroll suave para enlaces internos
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    helpers.scrollTo(target);
                }
            });
        });

        // Lazy loading de imágenes
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                            observer.unobserve(img);
                        }
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }

        // Detectar modo oscuro del sistema
        if (window.matchMedia) {
            const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
            darkModeQuery.addEventListener('change', (e) => {
                console.log('Modo oscuro:', e.matches ? 'activado' : 'desactivado');
                // Aquí se podría agregar lógica para cambiar tema
            });
        }

        // Online/Offline detection
        window.addEventListener('online', () => {
            notificationService.success('Conexión restaurada');
        });

        window.addEventListener('offline', () => {
            notificationService.warning('Sin conexión a internet', 0);
        });

        // Prevenir salida accidental con cambios sin guardar
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = '¿Seguro que quieres salir? Hay cambios sin guardar.';
            }
        });

        // Error global handler
        window.addEventListener('error', (e) => {
            console.error('Error global:', e.error);
            this.handleGlobalError(e.error);
        });

        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Promise rejection no manejado:', e.reason);
            this.handleGlobalError(e.reason);
        });

        console.log('✓ Eventos globales configurados');
    }

    /**
     * Verificar sesión activa
     */
    checkSession() {
        if (authService && authService.isAuthenticated()) {
            const user = authService.getCurrentUser();
            console.log(`👤 Sesión activa: ${user.nombre} (${user.rol})`);
            
            // Mostrar bienvenida si es necesario
            const welcomeShown = sessionStorage.getItem('welcomeShown');
            if (!welcomeShown) {
                setTimeout(() => {
                    notificationService.info(`Bienvenido de vuelta, ${user.nombre}!`);
                    sessionStorage.setItem('welcomeShown', 'true');
                }, 500);
            }
        } else {
            console.log('👤 Sin sesión activa');
        }
    }

    /**
     * Verificar cambios sin guardar
     * @returns {boolean}
     */
    hasUnsavedChanges() {
        // Aquí se verificaría si hay formularios con cambios no guardados
        // Por ahora retorna false
        return false;
    }

    /**
     * Manejar errores de inicialización
     * @param {Error} error
     */
    handleInitError(error) {
        const errorMsg = 'Error al inicializar la aplicación. Por favor recarga la página.';
        console.error(errorMsg, error);

        // Mostrar mensaje de error al usuario
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.2);
            text-align: center;
            z-index: 10000;
        `;
        errorDiv.innerHTML = `
            <div style="font-size: 48px; margin-bottom: 20px;">⚠️</div>
            <h2 style="margin-bottom: 12px; color: #ef4444;">Error de Inicialización</h2>
            <p style="color: #666; margin-bottom: 20px;">${errorMsg}</p>
            <button onclick="location.reload()" style="padding: 12px 24px; background: #0D7377; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
                Recargar Página
            </button>
        `;
        document.body.appendChild(errorDiv);
    }

    /**
     * Manejar errores globales
     * @param {Error} error
     */
    handleGlobalError(error) {
        // Evitar mostrar errores de red comunes
        if (error && error.message && error.message.includes('Failed to fetch')) {
            return;
        }

        // Log detallado en consola
        console.error('Error global capturado:', error);

        // Notificar al usuario solo en desarrollo
        if (AppConfig.FEATURES.DEBUG_MODE) {
            notificationService.error(`Error: ${error.message || 'Error desconocido'}`, 10000);
        }
    }

    /**
     * Limpiar y destruir aplicación
     */
    destroy() {
        console.log('🧹 Limpiando aplicación...');
        
        // Limpiar notificaciones
        if (notificationService) {
            notificationService.clearAll();
        }

        // Cerrar sesión
        if (authService && authService.isAuthenticated()) {
            authService.logout();
        }

        this.initialized = false;
        console.log('✓ Aplicación limpiada');
    }

    /**
     * Obtener información de debug
     * @returns {Object}
     */
    getDebugInfo() {
        return {
            initialized: this.initialized,
            services: Object.keys(this.services),
            controllers: Object.keys(this.controllers),
            authenticated: authService ? authService.isAuthenticated() : false,
            user: authService ? authService.getCurrentUser() : null,
            storageUsage: storageService ? storageService.getStorageInfo() : null,
            destinationsCount: destinationService ? destinationService.destinations.length : 0,
            config: {
                version: AppConfig.VERSION || 'N/A',
                debugMode: AppConfig.FEATURES.DEBUG_MODE,
                features: AppConfig.FEATURES
            }
        };
    }

    /**
     * Reiniciar aplicación
     */
    async restart() {
        console.log('🔄 Reiniciando aplicación...');
        this.destroy();
        await helpers.sleep(100);
        await this.init();
    }
}

// Instancia global de la aplicación
const app = new App();

// Auto-inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('DOM loaded, initializing app...');
        app.init().then(() => {
            console.log('✓ App initialization complete');
        }).catch(err => {
            console.error('✗ App initialization failed:', err);
        });
    });
} else {
    // DOM ya está listo
    console.log('DOM already ready, initializing app...');
    app.init().then(() => {
        console.log('✓ App initialization complete');
    }).catch(err => {
        console.error('✗ App initialization failed:', err);
    });
}

// Expose app globally for debugging
window.app = app;

// Ensure functions are always available globally
window.abrirLoginModal = () => {
    if (window.authController) {
        window.authController.openLoginModal();
    } else {
        console.warn('authController not available');
    }
};

window.abrirRegistroModal = () => {
    if (window.authController) {
        window.authController.openRegistroModal();
    } else {
        console.warn('authController not available');
    }
};

window.cerrarModal = (modalId) => {
    if (window.authController) {
        window.authController.closeModal(modalId);
    } else {
        console.warn('authController not available');
    }
};

// Exponer funciones de debug en consola (solo en desarrollo)
if (AppConfig.FEATURES.DEBUG_MODE) {
    window.appDebug = {
        info: () => app.getDebugInfo(),
        restart: () => app.restart(),
        clearStorage: () => {
            localStorage.clear();
            sessionStorage.clear();
            console.log('✓ Storage limpiado');
        },
        testNotifications: () => {
            notificationService.success('Éxito!');
            setTimeout(() => notificationService.error('Error!'), 1000);
            setTimeout(() => notificationService.warning('Advertencia!'), 2000);
            setTimeout(() => notificationService.info('Información!'), 3000);
        },
        getStats: () => ({
            destinations: destinationController.getStats(),
            storage: storageService.getStorageInfo()
        })
    };
    console.log('🔧 Debug helpers disponibles: window.appDebug');
}

// Exportar
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}
