/**
 * ============================================
 * SISTEMA DE NOTIFICACIONES
 * Gestión de mensajes toast y alertas
 * ============================================
 */

const notificationService = {
    /**
     * Contenedor de notificaciones
     */
    container: null,

    /**
     * Inicializar servicio
     */
    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'notificationContainer';
            this.container.setAttribute('role', 'status');
            this.container.setAttribute('aria-live', 'polite');
            this.container.setAttribute('aria-atomic', 'true');
            this.container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
            `;
            document.body.appendChild(this.container);
        }
    },

    /**
     * Mostrar notificación
     * @param {string} type - success, error, warning, info
     * @param {string} message
     * @param {number} duration - milisegundos (0 = no auto-cerrar)
     */
    show(type, message, duration = 5000) {
        this.init();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.setAttribute('role', 'alert');
        
        const icon = this.getIcon(type);
        notification.innerHTML = `
            <div style="display: flex; align-items: flex-start; gap: 12px; padding: 16px; background: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); margin-bottom: 10px; border-left: 4px solid ${this.getColor(type)}; animation: slideIn 0.3s ease-out;">
                <span style="font-size: 20px;">${icon}</span>
                <div style="flex: 1;">
                    <p style="margin: 0; color: #333; font-size: 14px; line-height: 1.5;">${this.escapeHTML(message)}</p>
                </div>
                <button onclick="this.parentElement.remove()" style="background: none; border: none; font-size: 20px; color: #999; cursor: pointer; padding: 0; line-height: 1;" aria-label="Cerrar notificación">×</button>
            </div>
        `;

        this.container.appendChild(notification);

        // Auto-cerrar
        if (duration > 0) {
            setTimeout(() => {
                this.close(notification);
            }, duration);
        }

        return notification;
    },

    /**
     * Cerrar notificación con animación
     * @param {HTMLElement} notification
     */
    close(notification) {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    },

    /**
     * Obtener icono según tipo
     * @param {string} type
     * @returns {string}
     */
    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    },

    /**
     * Obtener color según tipo
     * @param {string} type
     * @returns {string}
     */
    getColor(type) {
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        return colors[type] || colors.info;
    },

    /**
     * Escapar HTML para prevenir XSS
     * @param {string} text
     * @returns {string}
     */
    escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Mostrar notificación de éxito
     * @param {string} message
     * @param {number} duration
     */
    success(message, duration = 5000) {
        return this.show('success', message, duration);
    },

    /**
     * Mostrar notificación de error
     * @param {string} message
     * @param {number} duration
     */
    error(message, duration = 7000) {
        return this.show('error', message, duration);
    },

    /**
     * Mostrar notificación de advertencia
     * @param {string} message
     * @param {number} duration
     */
    warning(message, duration = 6000) {
        return this.show('warning', message, duration);
    },

    /**
     * Mostrar notificación informativa
     * @param {string} message
     * @param {number} duration
     */
    info(message, duration = 5000) {
        return this.show('info', message, duration);
    },

    /**
     * Mostrar diálogo de confirmación
     * @param {string} message
     * @param {Function} onConfirm
     * @param {Function} onCancel
     */
    confirm(message, onConfirm, onCancel) {
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop show';
        backdrop.style.zIndex = '10001';
        
        const dialog = document.createElement('div');
        dialog.innerHTML = `
            <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 24px; border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.2); max-width: 400px; z-index: 10002;">
                <h3 style="margin: 0 0 16px 0; color: #333; font-size: 18px;">Confirmación</h3>
                <p style="margin: 0 0 24px 0; color: #666; line-height: 1.6;">${this.escapeHTML(message)}</p>
                <div style="display: flex; gap: 12px; justify-content: flex-end;">
                    <button id="btnConfirmCancel" style="padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 6px; cursor: pointer; font-size: 14px;">Cancelar</button>
                    <button id="btnConfirmOk" style="padding: 8px 16px; border: none; background: #0D7377; color: white; border-radius: 6px; cursor: pointer; font-size: 14px;">Confirmar</button>
                </div>
            </div>
        `;
        
        backdrop.appendChild(dialog);
        document.body.appendChild(backdrop);

        const btnOk = dialog.querySelector('#btnConfirmOk');
        const btnCancel = dialog.querySelector('#btnConfirmCancel');

        const close = () => {
            backdrop.remove();
        };

        btnOk.addEventListener('click', () => {
            close();
            if (onConfirm) onConfirm();
        });

        btnCancel.addEventListener('click', () => {
            close();
            if (onCancel) onCancel();
        });

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                close();
                if (onCancel) onCancel();
            }
        });
    },

    /**
     * Limpiar todas las notificaciones
     */
    clearAll() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
};

// Funciones globales para compatibilidad
function mostrarNotificacion(type, message, duration) {
    return notificationService.show(type, message, duration);
}

function mostrarExito(message, duration) {
    return notificationService.success(message, duration);
}

function mostrarError(message, duration) {
    return notificationService.error(message, duration);
}

function mostrarAdvertencia(message, duration) {
    return notificationService.warning(message, duration);
}

function mostrarInfo(message, duration) {
    return notificationService.info(message, duration);
}

function confirmarAccion(message, onConfirm, onCancel) {
    return notificationService.confirm(message, onConfirm, onCancel);
}

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }

    .notification {
        animation: slideIn 0.3s ease-out;
    }
`;
document.head.appendChild(style);

// Expose globally
window.notificationService = notificationService;

// Exportar
if (typeof module !== 'undefined' && module.exports) {
    module.exports = notificationService;
}
