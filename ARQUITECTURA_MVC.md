# 🏗️ Arquitectura MVC - Santa Marta Tours

## 📋 Tabla de Contenidos

- [Visión General](#visión-general)
- [Estructura de Carpetas](#estructura-de-carpetas)
- [Capas de la Arquitectura](#capas-de-la-arquitectura)
- [Flujo de Datos](#flujo-de-datos)
- [Guía de Uso](#guía-de-uso)
- [Convenciones de Código](#convenciones-de-código)

---

## 🎯 Visión General

El proyecto ha sido reorganizado siguiendo el patrón **MVC (Model-View-Controller)** con **separación de concerns** para lograr:

- ✅ **Mantenibilidad**: Código organizado y fácil de mantener
- ✅ **Escalabilidad**: Fácil agregar nuevas funcionalidades
- ✅ **Testabilidad**: Componentes desacoplados y testeables
- ✅ **Reutilización**: Lógica compartida en utilidades y servicios
- ✅ **Profesionalismo**: Arquitectura empresarial robusta

---

## 📁 Estructura de Carpetas

```
js/
├── config/              # ⚙️ Configuración centralizada
│   └── constants.js     # Constantes, configuración global
│
├── models/              # 🎨 Modelos de datos (entidades)
│   ├── User.js          # Modelo de usuario con validación
│   └── Destination.js   # Modelo de destino turístico
│
├── services/            # 🔧 Lógica de negocio (business logic)
│   ├── StorageService.js     # Gestión de localStorage
│   ├── AuthService.js        # Autenticación y sesiones
│   └── DestinationService.js # CRUD de destinos
│
├── controllers/         # 🎮 Controladores (UI logic)
│   ├── AuthController.js         # Manejo de auth UI
│   └── DestinationController.js  # Manejo de destinos UI
│
├── utils/               # 🛠️ Utilidades reutilizables
│   ├── security.js      # Seguridad (hashing, sanitización)
│   ├── validators.js    # Validaciones de entrada
│   ├── helpers.js       # Funciones auxiliares
│   └── notifications.js # Sistema de notificaciones
│
├── views/               # 👁️ Componentes de UI (futuro)
│   └── (por implementar)
│
└── app.js               # 🚀 Punto de entrada, bootstrap
```

---

## 🏛️ Capas de la Arquitectura

### 1️⃣ **Config Layer** (`config/`)

**Propósito**: Configuración centralizada de la aplicación

```javascript
// constants.js
const AppConfig = {
    STORAGE_KEYS: { ... },
    SECURITY: { ... },
    VALIDATION: { ... },
    FEATURES: { ... }
};
```

**Beneficios**:
- Configuración en un solo lugar
- Fácil modificar comportamiento global
- Constantes tipadas y documentadas

---

### 2️⃣ **Models Layer** (`models/`)

**Propósito**: Representar entidades de datos con validación

```javascript
// User.js
class User {
    constructor(data) {
        this.id = data.id;
        this.nombre = data.nombre;
        this.email = data.email;
        // ...
    }
    
    static validate(userData) { /* ... */ }
    toPublic() { /* ... */ }
    isAdmin() { /* ... */ }
}
```

**Características**:
- Encapsulación de datos
- Validación interna
- Métodos de transformación (toJSON, fromJSON)
- Lógica relacionada a la entidad

---

### 3️⃣ **Services Layer** (`services/`)

**Propósito**: Lógica de negocio, operaciones CRUD, comunicación con storage/API

```javascript
// AuthService.js
class AuthService {
    async register(userData) { /* ... */ }
    async login(email, password) { /* ... */ }
    logout() { /* ... */ }
    isAuthenticated() { /* ... */ }
}
```

**Responsabilidades**:
- Operaciones de negocio (CRUD)
- Gestión de estado
- Comunicación con almacenamiento
- Validación de reglas de negocio

**Patrón Singleton**: Instancia global única
```javascript
const authService = new AuthService();
```

---

### 4️⃣ **Controllers Layer** (`controllers/`)

**Propósito**: Coordinar entre UI (eventos) y servicios

```javascript
// AuthController.js
class AuthController {
    async handleLogin(event) {
        // 1. Obtener datos del formulario
        // 2. Llamar a authService.login()
        // 3. Actualizar UI según resultado
        // 4. Mostrar notificaciones
    }
    
    updateUI() { /* Actualizar DOM según estado */ }
}
```

**Responsabilidades**:
- Manejar eventos de UI
- Llamar a servicios apropiados
- Actualizar DOM
- Mostrar feedback al usuario

---

### 5️⃣ **Utils Layer** (`utils/`)

**Propósito**: Funciones reutilizables sin estado

```javascript
// helpers.js
const helpers = {
    formatPrice(price) { /* ... */ },
    formatDate(date) { /* ... */ },
    debounce(func, wait) { /* ... */ }
};

// validators.js
const validators = {
    isValidEmail(email) { /* ... */ },
    isValidPassword(password) { /* ... */ }
};
```

**Características**:
- Funciones puras (sin side effects)
- Stateless (sin estado)
- Reutilizables en toda la app
- Fáciles de testear

---

### 6️⃣ **App Layer** (`app.js`)

**Propósito**: Orquestador principal, bootstrap de la aplicación

```javascript
class App {
    async init() {
        await this.initializeServices();
        await this.initializeControllers();
        this.setupGlobalEvents();
    }
}

const app = new App();
```

**Responsabilidades**:
- Inicializar servicios en orden
- Inicializar controladores
- Configurar eventos globales
- Manejo de errores globales

---

## 🔄 Flujo de Datos

### Ejemplo: Login de Usuario

```
┌─────────────┐
│    USER     │
│  (click)    │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│  AuthController     │ 1. Captura evento
│  handleLogin()      │ 2. Obtiene datos form
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│   AuthService       │ 3. Valida credenciales
│   login()           │ 4. Verifica rate limit
└──────┬──────────────┘ 5. Genera session token
       │
       ▼
┌─────────────────────┐
│   User Model        │ 6. Valida datos
│   validate()        │ 7. Crea instancia
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  StorageService     │ 8. Guarda en localStorage
│  set()              │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  AuthController     │ 9. Actualiza UI
│  updateUI()         │ 10. Muestra notificación
└─────────────────────┘
```

### Principios del Flujo:

1. **UI → Controller**: Usuario interactúa con UI, controller captura eventos
2. **Controller → Service**: Controller delega lógica de negocio al service
3. **Service → Model**: Service usa models para validar y estructurar datos
4. **Service → Storage**: Service persiste datos usando StorageService
5. **Service → Controller**: Service retorna resultado al controller
6. **Controller → UI**: Controller actualiza DOM y muestra feedback

---

## 📖 Guía de Uso

### Crear un Nuevo Servicio

```javascript
// js/services/BookingService.js

class BookingService {
    constructor() {
        this.storageService = storageService;
        this.bookings = [];
    }
    
    async init() {
        await this.loadBookings();
    }
    
    async createBooking(bookingData) {
        // Validar
        // Crear Booking model
        // Guardar
        // Retornar resultado
    }
    
    getAllBookings(filters = {}) {
        // Aplicar filtros
        // Retornar bookings
    }
}

const bookingService = new BookingService();
```

**Luego en index.html**:
```html
<script src="js/services/BookingService.js"></script>
```

---

### Crear un Nuevo Controller

```javascript
// js/controllers/BookingController.js

class BookingController {
    constructor() {
        this.bookingService = bookingService;
    }
    
    async init() {
        await this.bookingService.init();
        this.setupEventListeners();
        this.renderBookings();
    }
    
    setupEventListeners() {
        // Event listeners
    }
    
    async handleCreateBooking(event) {
        event.preventDefault();
        
        // Obtener datos
        const bookingData = { /* ... */ };
        
        // Llamar servicio
        const result = await this.bookingService.createBooking(bookingData);
        
        // Actualizar UI
        if (result.success) {
            notificationService.success('Reserva creada!');
            this.renderBookings();
        } else {
            notificationService.error(result.message);
        }
    }
}

const bookingController = new BookingController();
```

---

### Crear un Nuevo Model

```javascript
// js/models/Booking.js

class Booking {
    constructor(data) {
        this.id = data.id || helpers.generateId();
        this.userId = data.userId;
        this.destinationId = data.destinationId;
        this.fecha = data.fecha;
        this.personas = data.personas;
        this.estado = data.estado || 'pendiente';
        this.createdAt = data.createdAt || new Date().toISOString();
    }
    
    static validate(bookingData) {
        const errors = [];
        
        if (!bookingData.destinationId) {
            errors.push('Destino es requerido');
        }
        
        if (!bookingData.personas || bookingData.personas < 1) {
            errors.push('Número de personas inválido');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    toJSON() {
        return {
            id: this.id,
            userId: this.userId,
            destinationId: this.destinationId,
            fecha: this.fecha,
            personas: this.personas,
            estado: this.estado,
            createdAt: this.createdAt
        };
    }
    
    static fromJSON(data) {
        return new Booking(data);
    }
}
```

---

## 📏 Convenciones de Código

### Nomenclatura

- **Clases**: PascalCase → `AuthService`, `UserController`
- **Funciones**: camelCase → `handleLogin`, `formatPrice`
- **Constantes**: UPPER_SNAKE_CASE → `STORAGE_KEYS`, `MAX_ATTEMPTS`
- **Variables**: camelCase → `currentUser`, `destinations`

### Estructura de Archivos

```javascript
/**
 * ============================================
 * TÍTULO DEL ARCHIVO
 * Descripción del propósito
 * ============================================
 */

class ClassName {
    constructor() {
        // Propiedades
    }
    
    /**
     * Descripción del método
     * @param {type} param - Descripción
     * @returns {type} Descripción
     */
    methodName(param) {
        // Implementación
    }
}

// Instancia global
const instanceName = new ClassName();

// Exportar para módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ClassName;
}
```

### Manejo de Errores

```javascript
async someMethod() {
    try {
        // Operación que puede fallar
        const result = await riskyOperation();
        return { success: true, data: result };
    } catch (error) {
        console.error('Error en someMethod:', error);
        return { success: false, message: 'Error descriptivo' };
    }
}
```

### Retorno de Resultados

```javascript
// ✅ Bueno: Objeto estructurado
return {
    success: true,
    message: 'Operación exitosa',
    data: resultado,
    timestamp: new Date().toISOString()
};

// ❌ Malo: Solo boolean
return true;
```

---

## 🧪 Testing (Futuro)

La arquitectura actual facilita testing:

```javascript
// test/services/AuthService.test.js
describe('AuthService', () => {
    beforeEach(() => {
        // Limpiar localStorage
        localStorage.clear();
    });
    
    it('debe registrar usuario válido', async () => {
        const result = await authService.register({
            nombre: 'Test User',
            email: 'test@example.com',
            password: 'Test@123'
        });
        
        expect(result.success).toBe(true);
    });
});
```

---

## 🚀 Próximos Pasos

1. ✅ **Config, Models, Services, Controllers implementados**
2. ⏳ **Views Layer**: Componentes de UI reutilizables
3. ⏳ **Integración API**: Conectar con backend real
4. ⏳ **Testing**: Unit tests y E2E tests
5. ⏳ **Build System**: Webpack/Rollup para bundling
6. ⏳ **TypeScript**: Migración para type safety

---

## 📚 Recursos Adicionales

- [GUIA_RAPIDA.md](GUIA_RAPIDA.md) - Guía de inicio rápido
- [MEJORAS_PROFESIONALES.md](MEJORAS_PROFESIONALES.md) - Documentación técnica completa
- [AppConfig](js/config/constants.js) - Todas las configuraciones

---

## 💡 Beneficios de esta Arquitectura

### Para Desarrolladores:
- 🎯 **Código organizado**: Fácil encontrar y modificar código
- 🔄 **Reutilización**: Servicios y utils compartidos
- 🧪 **Testeable**: Componentes independientes
- 📖 **Mantenible**: Separación clara de responsabilidades

### Para el Proyecto:
- 📈 **Escalable**: Fácil agregar features
- 🛡️ **Robusto**: Manejo centralizado de errores
- ⚡ **Performance**: Carga optimizada de scripts
- 👥 **Colaborativo**: Múltiples devs pueden trabajar sin conflictos

---

**Última actualización**: 2024  
**Versión Arquitectura**: 2.0  
**Estado**: ✅ Implementado
