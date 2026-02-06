/**
 * ============================================
 * CONTROLADOR DE DESTINOS
 * Maneja la lógica de UI para destinos turísticos
 * ============================================
 */

class DestinationController {
    constructor() {
        this.destinationService = destinationService;
        this.currentFilters = {
            categoria: 'todos',
            search: '',
            sortBy: 'destacados'
        };
    }

    /**
     * Inicializar controlador
     */
    async init() {
        await this.destinationService.init();
        this.setupEventListeners();
        this.renderDestinations();
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Filtros de categoría
        const categoryButtons = document.querySelectorAll('[data-filter]');
        categoryButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleCategoryFilter(e.target.dataset.filter);
            });
        });

        // Búsqueda
        const searchInput = document.getElementById('searchDestinations');
        if (searchInput) {
            searchInput.addEventListener('input', helpers.debounce((e) => {
                this.handleSearch(e.target.value);
            }, 300));
        }

        // Ordenamiento
        const sortSelect = document.getElementById('sortDestinations');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.handleSort(e.target.value);
            });
        }
    }

    /**
     * Manejar filtro por categoría
     * @param {string} category
     */
    handleCategoryFilter(category) {
        this.currentFilters.categoria = category;
        
        // Actualizar botones activos
        document.querySelectorAll('[data-filter]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === category);
        });
        
        this.renderDestinations();
    }

    /**
     * Manejar búsqueda
     * @param {string} searchTerm
     */
    handleSearch(searchTerm) {
        this.currentFilters.search = searchTerm;
        this.renderDestinations();
    }

    /**
     * Manejar ordenamiento
     * @param {string} sortBy
     */
    handleSort(sortBy) {
        this.currentFilters.sortBy = sortBy;
        this.renderDestinations();
    }

    /**
     * Renderizar destinos
     */
    renderDestinations() {
        const container = document.getElementById('destinosGrid') || 
                         document.getElementById('destinosContainer');
        
        if (!container) {
            console.warn('Contenedor de destinos no encontrado');
            return;
        }

        // Obtener destinos filtrados
        const filters = {
            activeOnly: true,
            search: this.currentFilters.search,
            sortBy: this.currentFilters.sortBy
        };

        if (this.currentFilters.categoria !== 'todos') {
            filters.categoria = this.currentFilters.categoria;
        }

        const destinations = this.destinationService.getAllDestinations(filters);

        // Renderizar
        if (destinations.length === 0) {
            container.innerHTML = this.renderEmptyState();
            return;
        }

        container.innerHTML = destinations.map(dest => this.renderDestinationCard(dest)).join('');

        // Agregar event listeners a las tarjetas
        this.attachCardListeners();
    }

    /**
     * Renderizar tarjeta de destino
     * @param {Destination} destination
     * @returns {string}
     */
    renderDestinationCard(destination) {
        const truncatedDesc = helpers.truncate(destination.descripcion, 100);
        const categoryBadge = this.getCategoryBadge(destination.categoria);
        const destacadoBadge = destination.destacado ? 
            '<span class="badge badge-destacado" style="position: absolute; top: 12px; left: 12px; background: #0D7377; color: white; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">⭐ Destacado</span>' : '';

        return `
            <article class="destino-card" data-destination-id="${destination.id}">
                <div class="destino-media" style="position: relative;">
                    ${this.renderDestinationCarousel(destination)}
                    ${destacadoBadge}
                </div>
                <div class="destino-contenido">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                        <h3 class="destino-titulo">${security.escapeHTML(destination.nombre)}</h3>
                        ${categoryBadge}
                    </div>
                    <p class="destino-ubicacion" style="color: #666; font-size: 0.9rem; margin-bottom: 12px;">
                        📍 ${security.escapeHTML(destination.ubicacion)}
                    </p>
                    <p class="destino-descripcion">${security.escapeHTML(truncatedDesc)}</p>
                    <div class="destino-info" style="display: flex; gap: 16px; margin: 12px 0; font-size: 0.9rem; color: #666;">
                        <span>⏱️ ${security.escapeHTML(destination.duracion)}</span>
                        <span>⭐ ${destination.calificacion}</span>
                        <span>👥 Max ${destination.maxPersonas}</span>
                    </div>
                    ${this.renderIncludes(destination.incluye)}
                    <div class="destino-footer">
                        <div class="destino-precio">
                            <span class="precio-label">Desde</span>
                            <span class="precio-valor">${helpers.formatPrice(destination.precio)}</span>
                        </div>
                        <button class="btn btn-primary btn-ver-detalles" 
                                data-destination-id="${destination.id}"
                                aria-label="Ver detalles de ${security.escapeHTML(destination.nombre)}">
                            Ver Detalles
                        </button>
                    </div>
                </div>
            </article>
        `;
    }

    /**
     * Renderizar carrusel de imágenes
     * @param {Destination} destination
     * @returns {string}
     */
    renderDestinationCarousel(destination) {
        const images = (destination.imagenes && destination.imagenes.length > 0)
            ? destination.imagenes
            : (destination.imagen ? [destination.imagen] : ['https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800']);

        const slides = images.map((img, index) => `
            <div class="carousel-slide">
                <img src="${img}" 
                     alt="${security.escapeHTML(destination.nombre)} - Foto ${index + 1}"
                     loading="lazy"
                     onerror="this.src='https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800'">
            </div>
        `).join('');

        const dots = images.map((_, index) => `
            <button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}" aria-label="Ir a imagen ${index + 1}"></button>
        `).join('');

        return `
            <div class="destino-carousel" data-index="0">
                <div class="carousel-track">
                    ${slides}
                </div>
                <button class="carousel-btn prev" data-action="prev" aria-label="Imagen anterior">‹</button>
                <button class="carousel-btn next" data-action="next" aria-label="Siguiente imagen">›</button>
                <div class="carousel-dots">${dots}</div>
            </div>
        `;
    }

    /**
     * Renderizar lista de incluye
     * @param {Array<string>} includes
     * @returns {string}
     */
    renderIncludes(includes) {
        if (!includes || includes.length === 0) return '';
        
        const items = includes.slice(0, 3).map(item => 
            `<li>✓ ${security.escapeHTML(item)}</li>`
        ).join('');
        
        const more = includes.length > 3 ? 
            `<li style="color: #0D7377; font-weight: 600;">+${includes.length - 3} más</li>` : '';

        return `
            <ul class="destino-incluye" style="list-style: none; padding: 0; margin: 12px 0; font-size: 0.85rem; color: #555;">
                ${items}
                ${more}
            </ul>
        `;
    }

    /**
     * Obtener badge de categoría
     * @param {string} categoria
     * @returns {string}
     */
    getCategoryBadge(categoria) {
        const badges = {
            playa: { icon: '🏖️', label: 'Playa', color: '#3b82f6' },
            aventura: { icon: '🏔️', label: 'Aventura', color: '#f59e0b' },
            cultural: { icon: '🏛️', label: 'Cultural', color: '#8b5cf6' },
            ecoturismo: { icon: '🌿', label: 'Ecoturismo', color: '#10b981' }
        };

        const badge = badges[categoria] || { icon: '📍', label: categoria, color: '#6b7280' };

        return `<span class="badge-categoria" style="background: ${badge.color}; color: white; padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 600; white-space: nowrap;">
            ${badge.icon} ${badge.label}
        </span>`;
    }

    /**
     * Renderizar estado vacío
     * @returns {string}
     */
    renderEmptyState() {
        return `
            <div style="text-align: center; padding: 60px 20px; color: #666;">
                <div style="font-size: 64px; margin-bottom: 20px;">🔍</div>
                <h3 style="margin-bottom: 12px; color: #333;">No se encontraron destinos</h3>
                <p>Intenta ajustar los filtros de búsqueda</p>
            </div>
        `;
    }

    /**
     * Adjuntar listeners a las tarjetas
     */
    attachCardListeners() {
        const buttons = document.querySelectorAll('.btn-ver-detalles');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const destinationId = e.target.dataset.destinationId;
                this.showDestinationDetails(destinationId);
            });
        });

        const carousels = document.querySelectorAll('.destino-carousel');
        carousels.forEach(carousel => {
            const prevBtn = carousel.querySelector('.carousel-btn.prev');
            const nextBtn = carousel.querySelector('.carousel-btn.next');
            const dots = carousel.querySelectorAll('.carousel-dot');

            if (prevBtn) {
                prevBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.moveCarousel(carousel, -1);
                });
            }

            if (nextBtn) {
                nextBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.moveCarousel(carousel, 1);
                });
            }

            dots.forEach(dot => {
                dot.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = parseInt(dot.dataset.index, 10);
                    this.goToCarouselSlide(carousel, index);
                });
            });
        });
    }

    /**
     * Mover carrusel
     * @param {HTMLElement} carousel
     * @param {number} direction
     */
    moveCarousel(carousel, direction) {
        const track = carousel.querySelector('.carousel-track');
        const slides = carousel.querySelectorAll('.carousel-slide');
        const total = slides.length;
        if (!track || total === 0) return;

        const current = parseInt(carousel.dataset.index || '0', 10);
        const nextIndex = (current + direction + total) % total;
        this.goToCarouselSlide(carousel, nextIndex);
    }

    /**
     * Ir a slide específico
     * @param {HTMLElement} carousel
     * @param {number} index
     */
    goToCarouselSlide(carousel, index) {
        const track = carousel.querySelector('.carousel-track');
        const slides = carousel.querySelectorAll('.carousel-slide');
        const dots = carousel.querySelectorAll('.carousel-dot');
        const total = slides.length;
        if (!track || total === 0) return;

        const clampedIndex = Math.max(0, Math.min(index, total - 1));
        carousel.dataset.index = clampedIndex;
        track.style.transform = `translateX(-${clampedIndex * 100}%)`;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === clampedIndex);
        });
    }

    /**
     * Mostrar detalles de destino
     * @param {string} destinationId
     */
    showDestinationDetails(destinationId) {
        const destination = this.destinationService.getDestinationById(destinationId);
        if (!destination) {
            notificationService.error('Destino no encontrado');
            return;
        }

        const modal = this.createDetailModal(destination);
        document.body.appendChild(modal);
        modal.classList.add('show');
        document.body.classList.add('modal-open');

        // Cerrar al hacer click en el backdrop
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeDetailModal(modal);
            }
        });

        // Cerrar con tecla ESC
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                this.closeDetailModal(modal);
                document.removeEventListener('keydown', handleEsc);
            }
        };
        document.addEventListener('keydown', handleEsc);
    }

    /**
     * Cerrar modal de detalles
     * @param {HTMLElement} modal
     */
    closeDetailModal(modal) {
        modal.remove();
        document.body.classList.remove('modal-open');
    }

    /**
     * Crear modal de detalles
     * @param {Destination} destination
     * @returns {HTMLElement}
     */
    createDetailModal(destination) {
        const modal = document.createElement('div');
        modal.className = 'modal-backdrop';
        modal.id = 'modalDestinationDetail';
        
        modal.innerHTML = `
            <div class="modal-dialog modal-lg" role="dialog" aria-labelledby="destinationDetailTitle" aria-modal="true">
                <div class="modal-header">
                    <h2 id="destinationDetailTitle">${security.escapeHTML(destination.nombre)}</h2>
                    <button class="modal-close" data-close-modal aria-label="Cerrar modal">×</button>
                </div>
                <div class="modal-body">
                    ${this.renderDestinationCarousel(destination)}
                    
                    <div style="display: flex; gap: 12px; margin-bottom: 20px;">
                        ${this.getCategoryBadge(destination.categoria)}
                        ${destination.destacado ? '<span class="badge" style="background: #0D7377; color: white; padding: 6px 14px; border-radius: 20px;">⭐ Destacado</span>' : ''}
                    </div>

                    <p style="color: #666; margin-bottom: 16px;">
                        <strong>📍 Ubicación:</strong> ${security.escapeHTML(destination.ubicacion)}
                    </p>

                    <p style="line-height: 1.8; margin-bottom: 24px; color: #333;">
                        ${security.escapeHTML(destination.descripcion)}
                    </p>

                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; margin-bottom: 24px;">
                        <div style="padding: 16px; background: #f8f9fa; border-radius: 8px; text-align: center;">
                            <div style="font-size: 24px; margin-bottom: 8px;">⏱️</div>
                            <div style="font-size: 0.85rem; color: #666;">Duración</div>
                            <div style="font-weight: 600; color: #333;">${security.escapeHTML(destination.duracion)}</div>
                        </div>
                        <div style="padding: 16px; background: #f8f9fa; border-radius: 8px; text-align: center;">
                            <div style="font-size: 24px; margin-bottom: 8px;">⭐</div>
                            <div style="font-size: 0.85rem; color: #666;">Calificación</div>
                            <div style="font-weight: 600; color: #333;">${destination.calificacion}/5.0</div>
                        </div>
                        <div style="padding: 16px; background: #f8f9fa; border-radius: 8px; text-align: center;">
                            <div style="font-size: 24px; margin-bottom: 8px;">👥</div>
                            <div style="font-size: 0.85rem; color: #666;">Máximo</div>
                            <div style="font-weight: 600; color: #333;">${destination.maxPersonas} personas</div>
                        </div>
                    </div>

                    <div style="background: #f0f9ff; padding: 20px; border-radius: 12px; border-left: 4px solid #0D7377; margin-bottom: 24px;">
                        <h4 style="margin: 0 0 12px 0; color: #0D7377;">✓ Incluye:</h4>
                        <ul style="margin: 0; padding-left: 20px; color: #333; line-height: 2;">
                            ${destination.incluye.map(item => `<li>${security.escapeHTML(item)}</li>`).join('')}
                        </ul>
                    </div>

                    <div style="background: linear-gradient(135deg, #0D7377 0%, #14FFEC 100%); padding: 24px; border-radius: 12px; text-align: center; color: white;">
                        <div style="font-size: 0.9rem; margin-bottom: 8px; opacity: 0.9;">Precio desde</div>
                        <div style="font-size: 2.5rem; font-weight: 700; margin-bottom: 20px;">
                            ${helpers.formatPrice(destination.precio)}
                        </div>
                        <button class="btn btn-lg" style="background: white; color: #0D7377; border: none; padding: 14px 32px; font-size: 1.1rem; font-weight: 600; border-radius: 8px; cursor: pointer;" data-reserve-destination data-id="${destination.id}">
                            Reservar Ahora
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Agregar event listeners después de crear la modal
        setTimeout(() => {
            const closeBtn = modal.querySelector('[data-close-modal]');
            const reserveBtn = modal.querySelector('[data-reserve-destination]');
            
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    this.closeDetailModal(modal);
                });
            }
            
            if (reserveBtn) {
                reserveBtn.addEventListener('click', () => {
                    const destId = reserveBtn.dataset.id;
                    this.closeDetailModal(modal);
                    this.handleReservation(destId);
                });
            }

            // Agregar listeners al carrusel en la modal
            const modalCarousel = modal.querySelector('.destino-carousel');
            if (modalCarousel) {
                const prevBtn = modalCarousel.querySelector('.carousel-btn.prev');
                const nextBtn = modalCarousel.querySelector('.carousel-btn.next');
                const dots = modalCarousel.querySelectorAll('.carousel-dot');

                if (prevBtn) {
                    prevBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.moveCarousel(modalCarousel, -1);
                    });
                }

                if (nextBtn) {
                    nextBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.moveCarousel(modalCarousel, 1);
                    });
                }

                dots.forEach(dot => {
                    dot.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const index = parseInt(dot.dataset.index, 10);
                        this.goToCarouselSlide(modalCarousel, index);
                    });
                });
            }
        }, 0);

        return modal;
    }

    /**
     * Manejar reservación
     * @param {string} destinationId
     */
    handleReservation(destinationId) {
        // Cerrar modal de detalles
        const modal = document.getElementById('modalDestinationDetail');
        if (modal) modal.remove();

        // Verificar autenticación
        if (!authService.isAuthenticated()) {
            notificationService.warning('Debes iniciar sesión para hacer una reservación');
            setTimeout(() => authController.openLoginModal(), 500);
            return;
        }

        const destination = this.destinationService.getDestinationById(destinationId);
        if (!destination) return;

        notificationService.success(`Iniciando reservación para ${destination.nombre}...`);
        
        // Aquí se integraría con el sistema de reservaciones
        // Por ahora solo mostramos una notificación
        setTimeout(() => {
            notificationService.info('Sistema de reservaciones próximamente disponible');
        }, 1500);
    }

    /**
     * Obtener estadísticas
     * @returns {Object}
     */
    getStats() {
        return this.destinationService.getStats();
    }
}

// Instancia global
const destinationController = new DestinationController();

// Expose globally
window.destinationController = destinationController;

// Exportar
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DestinationController;
}
