/**
 * ============================================
 * SERVICIO DE RESEÑAS Y CALIFICACIONES
 * Maneja reseñas de tours
 * ============================================
 */

class ReviewService {
    constructor() {
        this.reviews = [];
        this.storageKey = 'santa_marta_reviews';
    }

    /**
     * Inicializar servicio
     */
    async init() {
        this.loadReviewsFromStorage();
        console.log('✓ ReviewService inicializado');
    }

    /**
     * Crear reseña
     */
    async createReview(reviewData) {
        const {
            destinoId,
            usuarioId,
            usuarioNombre,
            calificacion,
            comentario,
            fotos = []
        } = reviewData;

        // Validar calificación entre 1-5
        if (calificacion < 1 || calificacion > 5) {
            return { success: false, message: 'Calificación debe estar entre 1 y 5' };
        }

        const review = {
            id: this.generateReviewId(),
            destinoId,
            usuarioId,
            usuarioNombre,
            calificacion,
            comentario,
            fotos,
            createdAt: new Date().toISOString(),
            likes: 0,
            approved: false // Para moderación
        };

        this.reviews.push(review);
        this.saveReviewsToStorage();

        return {
            success: true,
            review,
            message: 'Reseña enviada para moderación'
        };
    }

    /**
     * Obtener reseñas de un destino
     */
    getDestinationReviews(destinoId) {
        return this.reviews
            .filter(r => r.destinoId === destinoId && r.approved)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    /**
     * Obtener calificación promedio de destino
     */
    getAverageRating(destinoId) {
        const destReviews = this.reviews.filter(r => r.destinoId === destinoId && r.approved);
        if (destReviews.length === 0) return 0;

        const suma = destReviews.reduce((sum, r) => sum + r.calificacion, 0);
        return (suma / destReviews.length).toFixed(1);
    }

    /**
     * Obtener conteo de reseñas por calificación
     */
    getRatingDistribution(destinoId) {
        const destReviews = this.reviews.filter(r => r.destinoId === destinoId && r.approved);
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

        destReviews.forEach(r => {
            distribution[r.calificacion]++;
        });

        return distribution;
    }

    /**
     * Dar like a reseña
     */
    likeReview(reviewId) {
        const review = this.reviews.find(r => r.id === reviewId);
        if (review) {
            review.likes++;
            this.saveReviewsToStorage();
            return { success: true };
        }
        return { success: false };
    }

    /**
     * Aprobar reseña (admin)
     */
    approveReview(reviewId) {
        const review = this.reviews.find(r => r.id === reviewId);
        if (review) {
            review.approved = true;
            this.saveReviewsToStorage();
            return { success: true };
        }
        return { success: false };
    }

    /**
     * Obtener reseñas pendientes (admin)
     */
    getPendingReviews() {
        return this.reviews.filter(r => !r.approved);
    }

    /**
     * Eliminar reseña
     */
    deleteReview(reviewId) {
        this.reviews = this.reviews.filter(r => r.id !== reviewId);
        this.saveReviewsToStorage();
        return { success: true };
    }

    /**
     * Generar ID de reseña
     */
    generateReviewId() {
        return 'REV-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Guardar en localStorage
     */
    saveReviewsToStorage() {
        storageService.setItem(this.storageKey, JSON.stringify(this.reviews));
    }

    /**
     * Cargar desde localStorage
     */
    loadReviewsFromStorage() {
        const data = storageService.getItem(this.storageKey);
        this.reviews = data ? JSON.parse(data) : [];
    }
}

// Instancia global
const reviewService = new ReviewService();

// Expose globally
window.reviewService = reviewService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReviewService;
}
