/**
 * ============================================
 * SERVICIO DE PAGOS
 * Maneja pagos y transacciones
 * ============================================
 */

class PaymentService {
    constructor() {
        this.payments = [];
        this.storageKey = 'santa_marta_payments';
        this.providers = ['stripe', 'paypal', 'wompi'];
        this.providers_config = {
            stripe: { apiKey: 'pk_test_stripe_demo' },
            paypal: { clientId: 'paypal_demo_client' },
            wompi: { apiKey: 'wompi_demo_key', publicKey: 'wompi_public_key' }
        };
    }

    /**
     * Inicializar servicio
     */
    async init() {
        this.loadPaymentsFromStorage();
        console.log('✓ PaymentService inicializado');
        console.log('  Proveedores disponibles:', this.providers);
    }

    /**
     * Procesar pago
     */
    async processPayment(paymentData) {
        const {
            usuarioId,
            monto,
            moneda = 'COP',
            metodo = 'stripe',
            conceptoId,
            concepto = 'booking'
        } = paymentData;

        // Validar proveedor
        if (!this.providers.includes(metodo)) {
            return { success: false, message: 'Proveedor de pago no válido' };
        }

        const transaction = {
            id: this.generateTransactionId(),
            usuarioId,
            monto,
            moneda,
            metodo,
            conceptoId,
            concepto,
            estado: 'procesando',
            createdAt: new Date().toISOString(),
            reference: this.generateReference()
        };

        this.payments.push(transaction);
        this.savePaymentsToStorage();

        // Simular procesamiento según el proveedor
        return await this.simulatePaymentProcessing(transaction);
    }

    /**
     * Simular procesamiento de pago
     */
    async simulatePaymentProcessing(transaction) {
        // Simular éxito el 90% del tiempo
        const success = Math.random() < 0.9;

        if (success) {
            transaction.estado = 'completado';
            transaction.comprobante = {
                numero: this.generateReceiptNumber(),
                fecha: new Date().toISOString()
            };
            this.savePaymentsToStorage();

            return {
                success: true,
                message: 'Pago procesado correctamente',
                transaction
            };
        } else {
            transaction.estado = 'fallido';
            transaction.razonFallo = 'Fondos insuficientes o tarjeta rechazada';
            this.savePaymentsToStorage();

            return {
                success: false,
                message: 'El pago fue rechazado: ' + transaction.razonFallo,
                transaction
            };
        }
    }

    /**
     * Obtener pago
     */
    getPayment(paymentId) {
        return this.payments.find(p => p.id === paymentId);
    }

    /**
     * Obtener pagos del usuario
     */
    getUserPayments(usuarioId) {
        return this.payments.filter(p => p.usuarioId === usuarioId);
    }

    /**
     * Obtener pagos completados
     */
    getCompletedPayments() {
        return this.payments.filter(p => p.estado === 'completado');
    }

    /**
     * Reembolsar pago
     */
    refundPayment(paymentId, cantidad = null) {
        const payment = this.getPayment(paymentId);
        if (!payment) {
            return { success: false, message: 'Pago no encontrado' };
        }

        const refund = {
            id: this.generateTransactionId(),
            paymentId,
            usuarioId: payment.usuarioId,
            monto: cantidad || payment.monto,
            estado: 'completado',
            createdAt: new Date().toISOString()
        };

        payment.estado = 'reembolsado';
        payment.refundId = refund.id;

        this.payments.push(refund);
        this.savePaymentsToStorage();

        return {
            success: true,
            message: 'Reembolso procesado',
            refund
        };
    }

    /**
     * Estadísticas de pagos
     */
    getPaymentStats() {
        const completados = this.getCompletedPayments();
        const fallidos = this.payments.filter(p => p.estado === 'fallido');
        const ingresoTotal = completados.reduce((sum, p) => sum + p.monto, 0);

        return {
            totalTransacciones: this.payments.length,
            pagosCompletados: completados.length,
            pagosFallidos: fallidos.length,
            ingresoTotal,
            promedioTransaccion: completados.length > 0 ? (ingresoTotal / completados.length).toFixed(2) : 0
        };
    }

    /**
     * Generar ID de transacción
     */
    generateTransactionId() {
        return 'TRX-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Generar referencia de pago
     */
    generateReference() {
        return 'REF-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    /**
     * Generar número de comprobante
     */
    generateReceiptNumber() {
        return 'RCP-' + Date.now();
    }

    /**
     * Guardar en localStorage
     */
    savePaymentsToStorage() {
        storageService.setItem(this.storageKey, JSON.stringify(this.payments));
    }

    /**
     * Cargar desde localStorage
     */
    loadPaymentsFromStorage() {
        const data = storageService.getItem(this.storageKey);
        this.payments = data ? JSON.parse(data) : [];
    }
}

// Instancia global
const paymentService = new PaymentService();

// Expose globally
window.paymentService = paymentService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PaymentService;
}
