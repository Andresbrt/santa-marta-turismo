/**
 * ============================================
 * SERVICIO DE FAVORITOS (WISHLIST)
 * Maneja tours favoritos del usuario
 * ============================================
 */

class FavoritesService {
    constructor() {
        this.favorites = {};
        this.storageKey = 'santa_marta_favorites';
    }

    /**
     * Inicializar servicio
     */
    async init() {
        this.loadFavoritesFromStorage();
        console.log('✓ FavoritesService inicializado');
    }

    /**
     * Agregar a favoritos
     */
    addFavorite(usuarioId, destinoId, destino) {
        if (!this.favorites[usuarioId]) {
            this.favorites[usuarioId] = [];
        }

        if (!this.isFavorite(usuarioId, destinoId)) {
            this.favorites[usuarioId].push({
                destinoId,
                nombre: destino.nombre,
                precio: destino.precio,
                imagen: destino.imagen,
                addedAt: new Date().toISOString()
            });
            this.saveFavoritesToStorage();
            return { success: true, message: 'Agregado a favoritos' };
        }

        return { success: false, message: 'Ya está en favoritos' };
    }

    /**
     * Remover de favoritos
     */
    removeFavorite(usuarioId, destinoId) {
        if (this.favorites[usuarioId]) {
            this.favorites[usuarioId] = this.favorites[usuarioId]
                .filter(f => f.destinoId !== destinoId);
            this.saveFavoritesToStorage();
            return { success: true };
        }
        return { success: false };
    }

    /**
     * Verificar si es favorito
     */
    isFavorite(usuarioId, destinoId) {
        return this.favorites[usuarioId]?.some(f => f.destinoId === destinoId) || false;
    }

    /**
     * Obtener favoritos del usuario
     */
    getUserFavorites(usuarioId) {
        return this.favorites[usuarioId] || [];
    }

    /**
     * Obtener cantidad de favoritos
     */
    getFavoriteCount(usuarioId) {
        return this.getUserFavorites(usuarioId).length;
    }

    /**
     * Guardar en localStorage
     */
    saveFavoritesToStorage() {
        storageService.setItem(this.storageKey, JSON.stringify(this.favorites));
    }

    /**
     * Cargar desde localStorage
     */
    loadFavoritesFromStorage() {
        const data = storageService.getItem(this.storageKey);
        this.favorites = data ? JSON.parse(data) : {};
    }
}

// Instancia global
const favoritesService = new FavoritesService();

// Expose globally
window.favoritesService = favoritesService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = FavoritesService;
}
