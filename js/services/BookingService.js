/**
 * ============================================
 * SERVICIO DE RESERVAS Y BOOKINGS
 * Maneja todas las operaciones de reservas de tours
 * ============================================
 */

class BookingService {
    constructor() {
        this.bookings = [];
        this.storageKey = 'santa_marta_bookings';
    }

    /**
     * Inicializar servicio
     */
    async init() {
        this.loadBookingsFromStorage();
        console.log('✓ BookingService inicializado');
    }

    /**
     * Crear nueva reserva
     */
    async createBooking(bookingData) {
        const {
            destinoId,
            usuarioId,
            fechaInicio,
            fechaFin,
            participantes,
            precioTotal,
            estado = 'pendiente'
        } = bookingData;

        const booking = {
            id: this.generateBookingId(),
            destinoId,
            usuarioId,
            fechaInicio,
            fechaFin,
            participantes,
            precioTotal,
            estado,
            createdAt: new Date().toISOString(),
            confirmacion: {
                numeroConfirmacion: this.generateConfirmationNumber(),
                enviado: false,
                fechaEnvio: null
            }
        };

        this.bookings.push(booking);
        this.saveBookingsToStorage();

        return {
            success: true,
            booking,
            message: 'Reserva creada correctamente'
        };
    }

    /**
     * Obtener reservas de un usuario
     */
    getUserBookings(usuarioId) {
        return this.bookings.filter(b => b.usuarioId === usuarioId);
    }

    /**
     * Obtener una reserva específica
     */
    getBooking(bookingId) {
        return this.bookings.find(b => b.id === bookingId);
    }

    /**
     * Actualizar estado de reserva
     */
    updateBookingStatus(bookingId, newStatus) {
        const booking = this.getBooking(bookingId);
        if (booking) {
            booking.estado = newStatus;
            this.saveBookingsToStorage();
            return { success: true, booking };
        }
        return { success: false, message: 'Reserva no encontrada' };
    }

    /**
     * Cancelar reserva
     */
    cancelBooking(bookingId) {
        const booking = this.getBooking(bookingId);
        if (booking) {
            booking.estado = 'cancelada';
            booking.fechaCancelacion = new Date().toISOString();
            this.saveBookingsToStorage();
            return { success: true, message: 'Reserva cancelada' };
        }
        return { success: false, message: 'No se pudo cancelar' };
    }

    /**
     * Obtener todas las reservas (admin)
     */
    getAllBookings() {
        return this.bookings;
    }

    /**
     * Estadísticas de reservas
     */
    getBookingStats() {
        const total = this.bookings.length;
        const confirmadas = this.bookings.filter(b => b.estado === 'confirmada').length;
        const pendientes = this.bookings.filter(b => b.estado === 'pendiente').length;
        const canceladas = this.bookings.filter(b => b.estado === 'cancelada').length;
        const ingresoTotal = this.bookings
            .filter(b => b.estado === 'confirmada')
            .reduce((sum, b) => sum + b.precioTotal, 0);

        return {
            total,
            confirmadas,
            pendientes,
            canceladas,
            ingresoTotal
        };
    }

    /**
     * Generar ID de reserva
     */
    generateBookingId() {
        return 'BK-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Generar número de confirmación
     */
    generateConfirmationNumber() {
        return 'CONF-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    /**
     * Guardar en localStorage
     */
    saveBookingsToStorage() {
        storageService.setItem(this.storageKey, JSON.stringify(this.bookings));
    }

    /**
     * Cargar desde localStorage
     */
    loadBookingsFromStorage() {
        const data = storageService.getItem(this.storageKey);
        this.bookings = data ? JSON.parse(data) : [];
    }
}

// Instancia global
const bookingService = new BookingService();

// Expose globally
window.bookingService = bookingService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = BookingService;
}
