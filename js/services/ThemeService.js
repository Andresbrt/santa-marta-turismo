/**
 * ============================================
 * SERVICIO DE TEMAS (DARK MODE)
 * Maneja temas oscuro/claro
 * ============================================
 */

class ThemeService {
    constructor() {
        this.currentTheme = 'light';
        this.storageKey = 'santa_marta_theme';
        this.themes = ['light', 'dark'];
    }

    /**
     * Inicializar servicio
     */
    async init() {
        this.loadThemeFromStorage();
        this.applyTheme();
        console.log('✓ ThemeService inicializado');
    }

    /**
     * Cambiar tema
     */
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveThemeToStorage();

        window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: this.currentTheme } }));

        return { success: true, theme: this.currentTheme };
    }

    /**
     * Establecer tema específico
     */
    setTheme(theme) {
        if (!this.themes.includes(theme)) {
            return { success: false, message: 'Tema no válido' };
        }

        this.currentTheme = theme;
        this.applyTheme();
        this.saveThemeToStorage();

        return { success: true, theme };
    }

    /**
     * Aplicar tema al documento
     */
    applyTheme() {
        const root = document.documentElement;

        if (this.currentTheme === 'dark') {
            root.setAttribute('data-theme', 'dark');
            document.body.classList.add('dark-mode');
            document.body.classList.remove('light-mode');

            // Aplicar variables CSS para dark mode
            root.style.setProperty('--bg-primary', '#1a1a1a');
            root.style.setProperty('--bg-secondary', '#2d2d2d');
            root.style.setProperty('--text-primary', '#ffffff');
            root.style.setProperty('--text-secondary', '#b0b0b0');
            root.style.setProperty('--border-color', '#404040');
        } else {
            root.setAttribute('data-theme', 'light');
            document.body.classList.add('light-mode');
            document.body.classList.remove('dark-mode');

            // Aplicar variables CSS para light mode
            root.style.setProperty('--bg-primary', '#ffffff');
            root.style.setProperty('--bg-secondary', '#f5f5f5');
            root.style.setProperty('--text-primary', '#000000');
            root.style.setProperty('--text-secondary', '#666666');
            root.style.setProperty('--border-color', '#e0e0e0');
        }
    }

    /**
     * Obtener tema actual
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * Detectar preferencia del sistema
     */
    detectSystemPreference() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    /**
     * Inicializar según preferencia del sistema
     */
    initializeFromSystemPreference() {
        const saved = storageService.getItem(this.storageKey);
        if (saved) {
            this.currentTheme = saved;
        } else {
            this.currentTheme = this.detectSystemPreference();
        }
        this.applyTheme();
    }

    /**
     * Guardar en localStorage
     */
    saveThemeToStorage() {
        storageService.setItem(this.storageKey, this.currentTheme);
    }

    /**
     * Cargar desde localStorage
     */
    loadThemeFromStorage() {
        const saved = storageService.getItem(this.storageKey);
        if (saved && this.themes.includes(saved)) {
            this.currentTheme = saved;
        } else {
            this.initializeFromSystemPreference();
        }
    }
}

// Instancia global
const themeService = new ThemeService();

// Expose globally
window.themeService = themeService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeService;
}
