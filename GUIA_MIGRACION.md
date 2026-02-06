# 🔄 Guía de Migración a Nueva Arquitectura

## ⚠️ Importante

Esta guía explica cómo migrar del código legacy a la nueva arquitectura MVC.

---

## 📊 Estado de la Migración

### ✅ **COMPLETADO** (Nueva Arquitectura)

| Archivo | Estado | Reemplazo |
|---------|--------|-----------|
| `js/config/constants.js` | ✅ | Config centralizada |
| `js/models/User.js` | ✅ | Modelo de usuario |
| `js/models/Destination.js` | ✅ | Modelo de destino |
| `js/services/StorageService.js` | ✅ | Gestión storage |
| `js/services/AuthService.js` | ✅ | Lógica autenticación |
| `js/services/DestinationService.js` | ✅ | Lógica destinos |
| `js/controllers/AuthController.js` | ✅ | Control auth UI |
| `js/controllers/DestinationController.js` | ✅ | Control destinos UI |
| `js/utils/security.js` | ✅ | Seguridad (movido) |
| `js/utils/validators.js` | ✅ | Validaciones |
| `js/utils/helpers.js` | ✅ | Utilidades |
| `js/utils/notifications.js` | ✅ | Notificaciones |
| `js/app.js` | ✅ | Bootstrap app |

### ⚠️ **LEGACY** (Compatibilidad Temporal)

| Archivo | Estado | Acción Requerida |
|---------|--------|------------------|
| `js/auth.js` | 🟡 Legacy | Reemplazado por AuthService + AuthController |
| `js/destinos.js` | 🟡 Legacy | Reemplazado por DestinationService + DestinationController |
| `js/script.js` | 🟡 Legacy | Funcionalidades movidas a app.js |
| `js/perfil-admin.js` | 🔴 Pendiente | Requiere migración |
| `js/admin-dashboard.js` | 🔴 Pendiente | Requiere migración |

---

## 🔄 Cómo Usar la Nueva Arquitectura

### Antes (Legacy)

```javascript
// auth.js
function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Lógica mezclada con UI
    const users = JSON.parse(localStorage.getItem('usuarios')) || [];
    const user = users.find(u => u.email === email);
    
    if (user && user.password === password) {
        localStorage.setItem('sesionActiva', JSON.stringify(user));
        updateUI();
    }
}
```

### Después (Nueva Arquitectura)

```javascript
// AuthController.js
class AuthController {
    async handleLogin(event) {
        event.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // Delegamos al servicio
        const result = await this.authService.login(email, password);
        
        if (result.success) {
            this.updateUI();
            notificationService.success('¡Bienvenido!');
        } else {
            notificationService.error(result.message);
        }
    }
}

// AuthService.js
class AuthService {
    async login(email, password) {
        // Lógica de negocio separada
        const hashedPassword = await security.hashPassword(password);
        const users = this.storageService.get(AppConfig.STORAGE_KEYS.USERS);
        const user = users.find(u => u.email === email);
        
        if (user && user.password === hashedPassword) {
            this.currentUser = user;
            this.saveSession();
            return { success: true, user };
        }
        
        return { success: false, message: 'Credenciales inválidas' };
    }
}
```

---

## 🎯 Beneficios de la Nueva Arquitectura

### 1. **Separación de Concerns**

**Antes**: Todo mezclado
```javascript
// ❌ UI, lógica y storage juntos
function guardarDestino() {
    const nombre = document.getElementById('nombre').value;
    const precio = document.getElementById('precio').value;
    
    if (!nombre) {
        alert('Nombre requerido');
        return;
    }
    
    const destinos = JSON.parse(localStorage.getItem('destinos')) || [];
    destinos.push({ nombre, precio });
    localStorage.setItem('destinos', JSON.stringify(destinos));
    
    renderDestinos();
}
```

**Después**: Responsabilidades separadas
```javascript
// ✅ Controller - maneja UI
class DestinationController {
    async handleSaveDestination(event) {
        event.preventDefault();
        const data = this.getFormData();
        const result = await this.destinationService.createDestination(data);
        
        if (result.success) {
            notificationService.success('Destino guardado');
            this.renderDestinations();
        }
    }
}

// ✅ Service - lógica de negocio
class DestinationService {
    async createDestination(data) {
        const validation = Destination.validate(data);
        if (!validation.valid) {
            return { success: false, message: validation.errors[0] };
        }
        
        const destination = new Destination(data);
        this.destinations.push(destination);
        await this.saveDestinations();
        
        return { success: true, destination };
    }
}

// ✅ Model - validación y estructura
class Destination {
    static validate(data) {
        const errors = [];
        if (!data.nombre) errors.push('Nombre requerido');
        if (!data.precio || data.precio < 0) errors.push('Precio inválido');
        return { valid: errors.length === 0, errors };
    }
}
```

---

### 2. **Reutilización de Código**

**Antes**:
```javascript
// ❌ Código duplicado en cada archivo
function formatearPrecio(precio) { /* ... */ }
function validarEmail(email) { /* ... */ }
```

**Después**:
```javascript
// ✅ Utilities centralizadas
helpers.formatPrice(precio);
validators.isValidEmail(email);
```

---

### 3. **Mantenibilidad**

**Antes**: Cambiar hashing de contraseñas requiere modificar múltiples archivos

**Después**: Cambiar solo en `security.js`
```javascript
// utils/security.js
class SecurityManager {
    async hashPassword(password) {
        // Cambiar algoritmo aquí afecta toda la app
        return await this.sha256(password);
    }
}
```

---

## 📝 Pasos de Migración

### Paso 1: Identificar Funcionalidad

Ejemplo: Migrar `js/destinos.js`

1. **Identificar qué hace**:
   - Renderiza destinos
   - Filtra por categoría
   - Maneja búsqueda

2. **Dividir responsabilidades**:
   - Lógica CRUD → `DestinationService`
   - UI y eventos → `DestinationController`
   - Validaciones → `validators.js`
   - Formateo → `helpers.js`

---

### Paso 2: Crear Service

```javascript
// js/services/DestinationService.js
class DestinationService {
    async init() { /* ... */ }
    getAllDestinations(filters) { /* ... */ }
    getDestinationById(id) { /* ... */ }
    createDestination(data) { /* ... */ }
    updateDestination(id, data) { /* ... */ }
    deleteDestination(id) { /* ... */ }
}
```

---

### Paso 3: Crear Controller

```javascript
// js/controllers/DestinationController.js
class DestinationController {
    async init() { /* ... */ }
    setupEventListeners() { /* ... */ }
    handleCategoryFilter(category) { /* ... */ }
    handleSearch(term) { /* ... */ }
    renderDestinations() { /* ... */ }
}
```

---

### Paso 4: Actualizar HTML

```html
<!-- Antes -->
<button onclick="filtrarDestinos('playa')">Playas</button>

<!-- Después -->
<button data-filter="playa">Playas</button>

<script>
// Event listener en controller
document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        destinationController.handleCategoryFilter(e.target.dataset.filter);
    });
});
</script>
```

---

## 🔧 Funciones Globales Mantenidas

Para compatibilidad con código legacy, mantenemos:

```javascript
// En AuthController.js
function abrirLoginModal() {
    authController.openLoginModal();
}

function abrirRegistroModal() {
    authController.openRegistroModal();
}

// En notifications.js
function mostrarNotificacion(type, message) {
    notificationService.show(type, message);
}
```

Esto permite que botones HTML legacy sigan funcionando:
```html
<button onclick="abrirLoginModal()">Login</button>
```

---

## 🎨 Convenciones

### Nomenclatura de Archivos

- **Services**: `[Nombre]Service.js` (ej: `AuthService.js`)
- **Controllers**: `[Nombre]Controller.js` (ej: `UserController.js`)
- **Models**: `[Nombre].js` (ej: `Booking.js`)
- **Utils**: `[proposito].js` (ej: `validators.js`)

### Estructura de Clases

```javascript
class ServiceName {
    // 1. Constructor
    constructor() { }
    
    // 2. Initialization
    async init() { }
    
    // 3. Public methods (alfabético)
    async createItem() { }
    getItem() { }
    updateItem() { }
    
    // 4. Private methods (prefijo _)
    _privateMethod() { }
}
```

---

## 🚀 Próximos Archivos a Migrar

### Prioridad Alta

1. **`admin-dashboard.js`** → 
   - `AdminService.js`
   - `AdminController.js`

2. **`perfil-admin.js`** →
   - Integrar con `UserController.js`

3. **`script.js`** →
   - Funcionalidades generales → `app.js`
   - Animaciones → `utils/animations.js`

---

## ✅ Checklist de Migración

Cuando migres un archivo:

- [ ] Crear service con lógica de negocio
- [ ] Crear controller con manejo de UI
- [ ] Mover validaciones a `validators.js`
- [ ] Mover utilidades a `helpers.js`
- [ ] Actualizar referencias en HTML
- [ ] Probar funcionalidad
- [ ] Documentar cambios
- [ ] Marcar archivo legacy como deprecated

---

## 📞 Contacto

Si tienes dudas sobre la migración, consulta:
- [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md) - Documentación completa
- [MEJORAS_PROFESIONALES.md](MEJORAS_PROFESIONALES.md) - Mejoras implementadas

---

**Estado**: 🟢 Arquitectura principal completada  
**Próximo objetivo**: Migrar archivos admin  
**Última actualización**: 2024
