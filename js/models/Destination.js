/**
 * ============================================
 * MODELO DE DESTINO TURÍSTICO
 * Clase que representa un destino
 * ============================================
 */

class Destination {
    constructor(data = {}) {
        this.id = data.id || Date.now();
        this.nombre = data.nombre || '';
        this.descripcion = data.descripcion || '';
        this.ubicacion = data.ubicacion || '';
        this.precio = data.precio || 0;
        this.imagen = data.imagen || '';
        this.imagenes = Array.isArray(data.imagenes) && data.imagenes.length > 0
            ? data.imagenes
            : (this.imagen ? [this.imagen] : []);
        this.categoria = data.categoria || 'general';
        this.duracion = data.duracion || '';
        this.dificultad = data.dificultad || 'media';
        this.actividades = data.actividades || [];
        this.incluye = data.incluye || [];
        this.noIncluye = data.noIncluye || [];
        this.horarios = data.horarios || '';
        this.disponible = data.disponible !== undefined ? data.disponible : true;
        this.activo = data.activo !== undefined ? data.activo : true;
        this.destacado = data.destacado || false;
        this.calificacion = data.calificacion || 5;
        this.numeroReviews = data.numeroReviews || 0;
        this.maxPersonas = data.maxPersonas || 0;
        this.fechaCreacion = data.fechaCreacion || new Date().toISOString();
        this.metadata = data.metadata || {};
    }

    toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            descripcion: this.descripcion,
            ubicacion: this.ubicacion,
            precio: this.precio,
            imagen: this.imagen,
            imagenes: this.imagenes,
            categoria: this.categoria,
            duracion: this.duracion,
            dificultad: this.dificultad,
            actividades: this.actividades,
            incluye: this.incluye,
            noIncluye: this.noIncluye,
            horarios: this.horarios,
            disponible: this.disponible,
            activo: this.activo,
            destacado: this.destacado,
            calificacion: this.calificacion,
            numeroReviews: this.numeroReviews,
            maxPersonas: this.maxPersonas,
            fechaCreacion: this.fechaCreacion,
            metadata: this.metadata
        };
    }

    static fromJSON(data) {
        return new Destination(data);
    }

    update(data) {
        Object.keys(data).forEach(key => {
            if (this.hasOwnProperty(key) && key !== 'id') {
                this[key] = data[key];
            }
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Destination;
}
