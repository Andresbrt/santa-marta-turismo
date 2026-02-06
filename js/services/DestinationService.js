/**
 * ============================================
 * SERVICIO DE DESTINOS
 * Gestiona la lógica de negocio para destinos turísticos
 * ============================================
 */

class DestinationService {
    constructor() {
        this.storageService = storageService;
        this.destinations = [];
    }

    /**
     * Inicializar servicio
     */
    async init() {
        await this.loadDestinations();
        if (this.destinations.length === 0) {
            await this.initializeDefaultDestinations();
        }
    }

    /**
     * Cargar destinos desde localStorage
     */
    async loadDestinations() {
        try {
            const storedDestinations = this.storageService.get(AppConfig.STORAGE_KEYS.DESTINATIONS);
            if (storedDestinations && Array.isArray(storedDestinations)) {
                this.destinations = storedDestinations.map(data => Destination.fromJSON(data));
            }
        } catch (error) {
            console.error('Error cargando destinos:', error);
            this.destinations = [];
        }
    }

    /**
     * Guardar destinos en localStorage
     */
    async saveDestinations() {
        try {
            const data = this.destinations.map(dest => dest.toJSON());
            this.storageService.set(AppConfig.STORAGE_KEYS.DESTINATIONS, data);
            return { success: true };
        } catch (error) {
            console.error('Error guardando destinos:', error);
            return { success: false, message: 'Error al guardar destinos' };
        }
    }

    /**
     * Inicializar destinos por defecto
     */
    async initializeDefaultDestinations() {
        const defaultDestinations = [
            {
                id: 'tayrona',
                nombre: 'Parque Tayrona',
                descripcion: 'Explora playas paradisíacas rodeadas de selva tropical',
                ubicacion: 'Santa Marta, Colombia',
                precio: 250000,
                imagen: 'https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?w=800',
                imagenes: [
                    'https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?w=800',
                    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
                    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800'
                ],
                categoria: 'playa',
                duracion: '1 día',
                incluye: ['Transporte', 'Guía turístico', 'Seguro'],
                activo: true,
                destacado: true,
                calificacion: 4.8,
                maxPersonas: 20
            },
            {
                id: 'ciudad-perdida',
                nombre: 'Ciudad Perdida',
                descripcion: 'Trek de 4 días a la antigua ciudad indígena',
                ubicacion: 'Sierra Nevada, Colombia',
                precio: 890000,
                imagen: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800',
                imagenes: [
                    'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800',
                    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800',
                    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800'
                ],
                categoria: 'aventura',
                duracion: '4 días',
                incluye: ['Transporte', 'Alojamiento', 'Comidas', 'Guía indígena', 'Seguro'],
                activo: true,
                destacado: true,
                calificacion: 4.9,
                maxPersonas: 15
            },
            {
                id: 'minca',
                nombre: 'Minca Ecoturismo',
                descripcion: 'Descubre cascadas y café orgánico en las montañas',
                ubicacion: 'Minca, Colombia',
                precio: 180000,
                imagen: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
                imagenes: [
                    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
                    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800',
                    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800'
                ],
                categoria: 'ecoturismo',
                duracion: '1 día',
                incluye: ['Transporte', 'Guía', 'Almuerzo típico', 'Café orgánico'],
                activo: true,
                destacado: false,
                calificacion: 4.7,
                maxPersonas: 25
            },
            {
                id: 'palomino',
                nombre: 'Palomino Beach',
                descripcion: 'Relájate en playas vírgenes con tubing en el río',
                ubicacion: 'Palomino, Colombia',
                precio: 150000,
                imagen: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
                imagenes: [
                    'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
                    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
                    'https://images.unsplash.com/photo-1493558103817-58b2924bce98?w=800'
                ],
                categoria: 'playa',
                duracion: '1 día',
                incluye: ['Transporte', 'Tubing', 'Almuerzo'],
                activo: true,
                destacado: false,
                calificacion: 4.6,
                maxPersonas: 30
            },
            {
                id: 'quinta-san-pedro',
                nombre: 'Quinta de San Pedro',
                descripcion: 'Tour histórico por la hacienda colonial de Bolívar',
                ubicacion: 'Santa Marta, Colombia',
                precio: 80000,
                imagen: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
                imagenes: [
                    'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
                    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
                    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800'
                ],
                categoria: 'cultural',
                duracion: '4 horas',
                incluye: ['Transporte', 'Guía histórico', 'Entrada'],
                activo: true,
                destacado: false,
                calificacion: 4.5,
                maxPersonas: 40
            }
        ];

        this.destinations = defaultDestinations.map(data => new Destination(data));
        await this.saveDestinations();
    }

    /**
     * Obtener todos los destinos
     * @param {Object} filters - Filtros opcionales
     * @returns {Array<Destination>}
     */
    getAllDestinations(filters = {}) {
        let results = [...this.destinations];

        // Filtrar por activos
        if (filters.activeOnly !== false) {
            results = results.filter(dest => dest.activo);
        }

        // Filtrar por categoría
        if (filters.categoria) {
            results = results.filter(dest => dest.categoria === filters.categoria);
        }

        // Filtrar por destacados
        if (filters.destacadoOnly) {
            results = results.filter(dest => dest.destacado);
        }

        // Filtrar por rango de precio
        if (filters.precioMin !== undefined) {
            results = results.filter(dest => dest.precio >= filters.precioMin);
        }
        if (filters.precioMax !== undefined) {
            results = results.filter(dest => dest.precio <= filters.precioMax);
        }

        // Búsqueda por texto
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            results = results.filter(dest => 
                dest.nombre.toLowerCase().includes(searchLower) ||
                dest.descripcion.toLowerCase().includes(searchLower) ||
                dest.ubicacion.toLowerCase().includes(searchLower)
            );
        }

        // Ordenar
        if (filters.sortBy) {
            results.sort((a, b) => {
                switch (filters.sortBy) {
                    case 'precio-asc':
                        return a.precio - b.precio;
                    case 'precio-desc':
                        return b.precio - a.precio;
                    case 'calificacion':
                        return b.calificacion - a.calificacion;
                    case 'nombre':
                        return a.nombre.localeCompare(b.nombre);
                    default:
                        return 0;
                }
            });
        }

        return results;
    }

    /**
     * Obtener destino por ID
     * @param {string} id
     * @returns {Destination|null}
     */
    getDestinationById(id) {
        return this.destinations.find(dest => dest.id === id) || null;
    }

    /**
     * Crear nuevo destino
     * @param {Object} destinationData
     * @returns {Object}
     */
    async createDestination(destinationData) {
        try {
            // Validar datos
            const validation = Destination.validate(destinationData);
            if (!validation.valid) {
                return { success: false, message: validation.errors.join(', ') };
            }

            // Verificar que no exista el ID
            if (this.getDestinationById(destinationData.id)) {
                return { success: false, message: 'Ya existe un destino con ese ID' };
            }

            // Crear destino
            const newDestination = new Destination(destinationData);
            this.destinations.push(newDestination);
            
            // Guardar
            await this.saveDestinations();

            return { 
                success: true, 
                message: 'Destino creado exitosamente',
                destination: newDestination
            };
        } catch (error) {
            console.error('Error creando destino:', error);
            return { success: false, message: 'Error al crear destino' };
        }
    }

    /**
     * Actualizar destino
     * @param {string} id
     * @param {Object} updates
     * @returns {Object}
     */
    async updateDestination(id, updates) {
        try {
            const destination = this.getDestinationById(id);
            if (!destination) {
                return { success: false, message: 'Destino no encontrado' };
            }

            // Validar updates
            const validation = Destination.validate({ ...destination.toJSON(), ...updates });
            if (!validation.valid) {
                return { success: false, message: validation.errors.join(', ') };
            }

            // Actualizar
            destination.update(updates);
            
            // Guardar
            await this.saveDestinations();

            return { 
                success: true, 
                message: 'Destino actualizado exitosamente',
                destination
            };
        } catch (error) {
            console.error('Error actualizando destino:', error);
            return { success: false, message: 'Error al actualizar destino' };
        }
    }

    /**
     * Eliminar destino (soft delete - marcar como inactivo)
     * @param {string} id
     * @returns {Object}
     */
    async deleteDestination(id) {
        try {
            const destination = this.getDestinationById(id);
            if (!destination) {
                return { success: false, message: 'Destino no encontrado' };
            }

            // Soft delete
            destination.activo = false;
            
            // Guardar
            await this.saveDestinations();

            return { 
                success: true, 
                message: 'Destino eliminado exitosamente'
            };
        } catch (error) {
            console.error('Error eliminando destino:', error);
            return { success: false, message: 'Error al eliminar destino' };
        }
    }

    /**
     * Restaurar destino eliminado
     * @param {string} id
     * @returns {Object}
     */
    async restoreDestination(id) {
        try {
            const destination = this.getDestinationById(id);
            if (!destination) {
                return { success: false, message: 'Destino no encontrado' };
            }

            destination.activo = true;
            
            await this.saveDestinations();

            return { 
                success: true, 
                message: 'Destino restaurado exitosamente'
            };
        } catch (error) {
            console.error('Error restaurando destino:', error);
            return { success: false, message: 'Error al restaurar destino' };
        }
    }

    /**
     * Obtener estadísticas de destinos
     * @returns {Object}
     */
    getStats() {
        const total = this.destinations.length;
        const activos = this.destinations.filter(d => d.activo).length;
        const destacados = this.destinations.filter(d => d.destacado).length;
        
        const porCategoria = {};
        this.destinations.forEach(dest => {
            if (!porCategoria[dest.categoria]) {
                porCategoria[dest.categoria] = 0;
            }
            porCategoria[dest.categoria]++;
        });

        const precioPromedio = this.destinations.reduce((sum, dest) => sum + dest.precio, 0) / total;
        const calificacionPromedio = this.destinations.reduce((sum, dest) => sum + dest.calificacion, 0) / total;

        return {
            total,
            activos,
            inactivos: total - activos,
            destacados,
            porCategoria,
            precioPromedio: Math.round(precioPromedio),
            calificacionPromedio: parseFloat(calificacionPromedio.toFixed(2))
        };
    }

    /**
     * Buscar destinos similares
     * @param {string} destinationId
     * @returns {Array<Destination>}
     */
    getSimilarDestinations(destinationId, limit = 3) {
        const destination = this.getDestinationById(destinationId);
        if (!destination) return [];

        return this.destinations
            .filter(dest => 
                dest.id !== destinationId &&
                dest.activo &&
                dest.categoria === destination.categoria
            )
            .sort((a, b) => b.calificacion - a.calificacion)
            .slice(0, limit);
    }
}

// Instancia global
const destinationService = new DestinationService();

// Expose globally
window.destinationService = destinationService;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DestinationService;
}
