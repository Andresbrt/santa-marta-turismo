/**
 * ============================================
 * SERVICIO DE CARRITO DE COMPRAS
 * Maneja el carrito de tours
 * ============================================
 */

class CartService {
    constructor() {
        this.cart = [];
        this.storageKey = 'santa_marta_cart';
    }

    /**
     * Inicializar servicio
     */
    async init() {
        this.loadCartFromStorage();
        console.log('✓ CartService inicializado');
    }

    /**
     * Agregar item al carrito
     */
    addItem(destino, cantidad = 1, fechas = {}) {
        const item = {
            id: this.generateItemId(),
            destinoId: destino.id,
            nombre: destino.nombre,
            precio: destino.precio,
            cantidad,
            fechaInicio: fechas.inicio,
            fechaFin: fechas.fin,
            subtotal: destino.precio * cantidad,
            addedAt: new Date().toISOString()
        };

        this.cart.push(item);
        this.saveCartToStorage();

        return {
            success: true,
            item,
            cartSize: this.cart.length
        };
    }

    /**
     * Remover item del carrito
     */
    removeItem(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCartToStorage();
        return { success: true };
    }

    /**
     * Actualizar cantidad de item
     */
    updateItemQuantity(itemId, newQuantity) {
        const item = this.cart.find(i => i.id === itemId);
        if (item) {
            item.cantidad = newQuantity;
            item.subtotal = item.precio * newQuantity;
            this.saveCartToStorage();
            return { success: true, item };
        }
        return { success: false };
    }

    /**
     * Obtener carrito
     */
    getCart() {
        return this.cart;
    }

    /**
     * Obtener total del carrito
     */
    getTotal() {
        return this.cart.reduce((total, item) => total + item.subtotal, 0);
    }

    /**
     * Obtener cantidad de items
     */
    getItemCount() {
        return this.cart.reduce((count, item) => count + item.cantidad, 0);
    }

    /**
     * Vaciar carrito
     */
    clearCart() {
        this.cart = [];
        this.saveCartToStorage();
        return { success: true };
    }

    /**
     * Procesar checkout
     */
    async checkout(usuarioId) {
        if (this.cart.length === 0) {
            return { success: false, message: 'Carrito vacío' };
        }

        const total = this.getTotal();
        const items = [...this.cart];

        return {
            success: true,
            order: {
                id: 'ORD-' + Date.now(),
                usuarioId,
                items,
                total,
                estado: 'pendiente_pago',
                createdAt: new Date().toISOString()
            }
        };
    }

    /**
     * Generar ID de item
     */
    generateItemId() {
        return 'ITEM-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    }

    /**
     * Guardar en localStorage
     */
    saveCartToStorage() {
        storageService.setItem(this.storageKey, JSON.stringify(this.cart));
    }

    /**
     * Cargar desde localStorage
     */
    loadCartFromStorage() {
        const data = storageService.getItem(this.storageKey);
        this.cart = data ? JSON.parse(data) : [];
    }
}

// Instancia global
const cartService = new CartService();

// Expose globally
window.cartService = cartService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CartService;
}
