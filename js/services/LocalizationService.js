/**
 * ============================================
 * SERVICIO DE LOCALIZACIÓN (MULTI-IDIOMA)
 * Maneja traducción y preferencias de idioma
 * ============================================
 */

class LocalizationService {
    constructor() {
        this.currentLanguage = 'es';
        this.supportedLanguages = ['es', 'en', 'pt'];
        this.storageKey = 'santa_marta_language';
        this.translations = this.initializeTranslations();
    }

    /**
     * Inicializar servicio
     */
    async init() {
        this.loadLanguageFromStorage();
        console.log('✓ LocalizationService inicializado');
        console.log('  Idiomas soportados:', this.supportedLanguages);
    }

    /**
     * Cambiar idioma
     */
    changeLanguage(languageCode) {
        if (!this.supportedLanguages.includes(languageCode)) {
            return { success: false, message: 'Idioma no soportado' };
        }

        this.currentLanguage = languageCode;
        this.saveLanguageToStorage();

        // Disponer evento de cambio de idioma
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: languageCode } }));

        return { success: true, message: 'Idioma cambiad' };
    }

    /**
     * Obtener traducción
     */
    translate(key, defaultValue = key) {
        const keys = key.split('.');
        let translation = this.translations[this.currentLanguage];

        for (let k of keys) {
            if (translation[k]) {
                translation = translation[k];
            } else {
                return defaultValue;
            }
        }

        return translation;
    }

    /**
     * Alias para translate
     */
    t(key, defaultValue = key) {
        return this.translate(key, defaultValue);
    }

    /**
     * Obtener idioma actual
     */
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    /**
     * Inicializar traducciones
     */
    initializeTranslations() {
        return {
            es: {
                nav: {
                    inicio: 'Inicio',
                    destinos: 'Destinos',
                    actividades: 'Actividades',
                    galeria: 'Galería',
                    contacto: 'Contacto'
                },
                auth: {
                    login: 'Iniciar Sesión',
                    register: 'Registrarse',
                    logout: 'Cerrar Sesión',
                    myProfile: 'Mi Perfil',
                    adminPanel: 'Panel Admin'
                },
                booking: {
                    reserve: 'Reservar Ahora',
                    selectDates: 'Selecciona fechas',
                    participants: 'Participantes',
                    total: 'Total',
                    confirm: 'Confirmar Reserva'
                },
                cart: {
                    viewCart: 'Ver Carrito',
                    empty: 'Carrito vacío',
                    checkout: 'Proceder al Pago'
                },
                reviews: {
                    writeReview: 'Escribir Reseña',
                    rating: 'Calificación',
                    avgRating: 'Calificación Promedio',
                    noReviews: 'Sin reseñas aún'
                }
            },
            en: {
                nav: {
                    inicio: 'Home',
                    destinos: 'Destinations',
                    actividades: 'Activities',
                    galeria: 'Gallery',
                    contacto: 'Contact'
                },
                auth: {
                    login: 'Sign In',
                    register: 'Sign Up',
                    logout: 'Sign Out',
                    myProfile: 'My Profile',
                    adminPanel: 'Admin Panel'
                },
                booking: {
                    reserve: 'Book Now',
                    selectDates: 'Select dates',
                    participants: 'Participants',
                    total: 'Total',
                    confirm: 'Confirm Booking'
                },
                cart: {
                    viewCart: 'View Cart',
                    empty: 'Empty Cart',
                    checkout: 'Proceed to Checkout'
                },
                reviews: {
                    writeReview: 'Write Review',
                    rating: 'Rating',
                    avgRating: 'Average Rating',
                    noReviews: 'No reviews yet'
                }
            },
            pt: {
                nav: {
                    inicio: 'Início',
                    destinos: 'Destinos',
                    actividades: 'Atividades',
                    galeria: 'Galeria',
                    contacto: 'Contato'
                },
                auth: {
                    login: 'Entrar',
                    register: 'Registrar',
                    logout: 'Sair',
                    myProfile: 'Meu Perfil',
                    adminPanel: 'Painel Admin'
                },
                booking: {
                    reserve: 'Reservar Agora',
                    selectDates: 'Selecione datas',
                    participants: 'Participantes',
                    total: 'Total',
                    confirm: 'Confirmar Reserva'
                },
                cart: {
                    viewCart: 'Ver Carrinho',
                    empty: 'Carrinho Vazio',
                    checkout: 'Ir para o Checkout'
                },
                reviews: {
                    writeReview: 'Escrever Resenha',
                    rating: 'Classificação',
                    avgRating: 'Classificação Média',
                    noReviews: 'Sem resenhas ainda'
                }
            }
        };
    }

    /**
     * Guardar idioma en localStorage
     */
    saveLanguageToStorage() {
        storageService.setItem(this.storageKey, this.currentLanguage);
    }

    /**
     * Cargar idioma desde localStorage
     */
    loadLanguageFromStorage() {
        const saved = storageService.getItem(this.storageKey);
        if (saved && this.supportedLanguages.includes(saved)) {
            this.currentLanguage = saved;
        }
    }
}

// Instancia global
const localizationService = new LocalizationService();

// Expose globally
window.localizationService = localizationService;
window.t = (key, defaultValue) => localizationService.t(key, defaultValue);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = LocalizationService;
}
