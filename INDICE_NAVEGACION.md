# 🗺️ Índice de Navegación - Santa Marta Tours

## 📖 Guía Rápida

¿No sabes por dónde empezar? Usa este índice para encontrar lo que necesitas.

---

## 🎯 Para Diferentes Roles

### 👨‍💻 **Desarrolladores Nuevos en el Proyecto**

1. Lee primero: [RESUMEN_REORGANIZACION.md](RESUMEN_REORGANIZACION.md)
2. Entiende la arquitectura: [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md)
3. Aprende a usar el sistema: [GUIA_RAPIDA.md](GUIA_RAPIDA.md)
4. Si vas a migrar código: [GUIA_MIGRACION.md](GUIA_MIGRACION.md)

### 👨‍💼 **Project Managers / Clientes**

1. Visión general: [RESUMEN_REORGANIZACION.md](RESUMEN_REORGANIZACION.md)
2. Mejoras implementadas: [MEJORAS_PROFESIONALES.md](MEJORAS_PROFESIONALES.md)
3. Inicio rápido para probar: [GUIA_RAPIDA.md](GUIA_RAPIDA.md)

### 🔧 **Desarrolladores Manteniendo el Proyecto**

1. Arquitectura completa: [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md)
2. Guía de migración de legacy: [GUIA_MIGRACION.md](GUIA_MIGRACION.md)
3. Documentación técnica: [MEJORAS_PROFESIONALES.md](MEJORAS_PROFESIONALES.md)

### 🧪 **QA / Testers**

1. Guía de pruebas: [GUIA_PRUEBAS_ADMIN.md](GUIA_PRUEBAS_ADMIN.md)
2. Test de usuarios: [TEST_USUARIOS.md](TEST_USUARIOS.md)
3. Credenciales de acceso: [GUIA_RAPIDA.md](GUIA_RAPIDA.md)

---

## 📚 Documentación Principal

### 🏗️ Arquitectura y Desarrollo

| Documento | Descripción | Para quién | Prioridad |
|-----------|-------------|------------|-----------|
| [RESUMEN_REORGANIZACION.md](RESUMEN_REORGANIZACION.md) | Resumen ejecutivo de la nueva arquitectura | Todos | 🔥 Alta |
| [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md) | Documentación completa de arquitectura MVC | Developers | 🔥 Alta |
| [GUIA_MIGRACION.md](GUIA_MIGRACION.md) | Cómo migrar código legacy | Developers | 🟡 Media |
| [MEJORAS_PROFESIONALES.md](MEJORAS_PROFESIONALES.md) | Todas las mejoras técnicas implementadas | PM/Tech Lead | 🔥 Alta |

### 🚀 Guías de Usuario

| Documento | Descripción | Para quién | Prioridad |
|-----------|-------------|------------|-----------|
| [GUIA_RAPIDA.md](GUIA_RAPIDA.md) | Inicio rápido del sistema | Todos | 🔥 Alta |
| [GUIA_PRUEBA_RAPIDA.md](GUIA_PRUEBA_RAPIDA.md) | Guía de prueba rápida | QA/Cliente | 🟡 Media |
| [INICIO_RAPIDO.md](INICIO_RAPIDO.md) | Otra guía de inicio | Usuarios | 🟢 Baja |

### 🔐 Autenticación y Admin

| Documento | Descripción | Para quién | Prioridad |
|-----------|-------------|------------|-----------|
| [GUIA_AUTENTICACION.md](GUIA_AUTENTICACION.md) | Sistema de autenticación | Developers | 🟡 Media |
| [GUIA_ADMIN_DASHBOARD.md](GUIA_ADMIN_DASHBOARD.md) | Panel de administración | Admin | 🟡 Media |
| [PANEL_ADMIN_PREMIUM.md](PANEL_ADMIN_PREMIUM.md) | Funciones premium admin | Admin | 🟢 Baja |
| [VERIFICACION_PANEL_ADMIN.md](VERIFICACION_PANEL_ADMIN.md) | Verificación de panel | QA | 🟢 Baja |

### 🧪 Testing y Validación

| Documento | Descripción | Para quién | Prioridad |
|-----------|-------------|------------|-----------|
| [GUIA_PRUEBAS_ADMIN.md](GUIA_PRUEBAS_ADMIN.md) | Guía completa de pruebas | QA | 🟡 Media |
| [TEST_USUARIOS.md](TEST_USUARIOS.md) | Tests de usuarios | QA | 🟡 Media |

### 📝 Otros

| Documento | Descripción | Para quién | Prioridad |
|-----------|-------------|------------|-----------|
| [DOCUMENTACION_TECNICA.md](DOCUMENTACION_TECNICA.md) | Documentación técnica general | Developers | 🟡 Media |
| [README.md](README.md) | Readme principal del proyecto | Todos | 🔥 Alta |
| [REFERENCIAS_CSS.md](REFERENCIAS_CSS.md) | Referencias de estilos | Frontend Dev | 🟢 Baja |
| [SEO.md](SEO.md) | Optimizaciones SEO | Marketing | 🟢 Baja |

---

## 🗂️ Estructura del Código

### 📦 JavaScript

```
js/
│
├── 📂 config/                    [⚙️ CONFIGURACIÓN]
│   └── constants.js             → Toda la configuración centralizada
│
├── 📂 models/                    [🎨 MODELOS DE DATOS]
│   ├── User.js                  → Modelo de usuario
│   └── Destination.js           → Modelo de destino turístico
│
├── 📂 services/                  [🔧 LÓGICA DE NEGOCIO]
│   ├── StorageService.js        → Gestión de localStorage
│   ├── AuthService.js           → Autenticación y sesiones
│   └── DestinationService.js    → CRUD de destinos
│
├── 📂 controllers/               [🎮 CONTROLADORES DE UI]
│   ├── AuthController.js        → Control de autenticación UI
│   └── DestinationController.js → Control de destinos UI
│
├── 📂 utils/                     [🛠️ UTILIDADES]
│   ├── security.js              → Funciones de seguridad
│   ├── validators.js            → Validaciones de entrada
│   ├── helpers.js               → Funciones auxiliares
│   └── notifications.js         → Sistema de notificaciones
│
├── 📂 views/                     [👁️ COMPONENTES DE UI]
│   └── (por implementar)
│
├── app.js                        [🚀 BOOTSTRAP PRINCIPAL]
│
└── LEGACY (compatibilidad):
    ├── admin-dashboard.js       → Pendiente migración
    ├── perfil-admin.js          → Pendiente migración
    ├── auth.js                  → Reemplazado (puede eliminarse)
    ├── destinos.js              → Reemplazado (puede eliminarse)
    └── script.js                → Parcialmente reemplazado
```

---

## 🎯 Flujos Comunes

### 🔑 Implementar Nueva Funcionalidad

```
1. Crear Model (si es necesario)
   → js/models/NuevoModelo.js

2. Crear Service con lógica de negocio
   → js/services/NuevoService.js

3. Crear Controller para UI
   → js/controllers/NuevoController.js

4. Agregar scripts a index.html
   → En orden: model → service → controller

5. Inicializar en app.js
   → this.services.nuevo = nuevoService;

6. Documentar cambios
   → Actualizar documentación relevante
```

### 🐛 Debuggear Problema

```
1. Verificar consola del navegador
   → F12 → Console

2. Ver estado de la app
   → appDebug.info()

3. Verificar localStorage
   → Application → Local Storage

4. Probar servicios individualmente
   → authService.getCurrentUser()
   → destinationService.getAllDestinations()

5. Revisar logs
   → console.log en servicios/controllers
```

### 🧪 Probar Sistema

```
1. Usar credenciales de demo
   → Admin: admin@santamarta.com / Admin@2026
   → User: usuario@example.com / User@2026

2. Probar flujos principales
   → Login/Logout
   → Navegación de destinos
   → Filtros y búsqueda

3. Verificar responsive
   → F12 → Toggle device toolbar

4. Probar notificaciones
   → appDebug.testNotifications()
```

---

## 🔍 Búsqueda Rápida

### ❓ "¿Dónde está...?"

| Busco... | Lo encuentro en... |
|----------|-------------------|
| **Configuración global** | `js/config/constants.js` |
| **Lógica de login** | `js/services/AuthService.js` |
| **UI de login** | `js/controllers/AuthController.js` |
| **Validar email** | `js/utils/validators.js` |
| **Formatear precio** | `js/utils/helpers.js` |
| **Hash de contraseña** | `js/utils/security.js` |
| **Mostrar notificación** | `js/utils/notifications.js` |
| **Modelo de usuario** | `js/models/User.js` |
| **CRUD destinos** | `js/services/DestinationService.js` |
| **Inicialización app** | `js/app.js` |

### 📖 "¿Cómo hago...?"

| Quiero... | Ver documento... |
|-----------|------------------|
| **Entender arquitectura** | [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md) |
| **Probar el sistema** | [GUIA_RAPIDA.md](GUIA_RAPIDA.md) |
| **Migrar código legacy** | [GUIA_MIGRACION.md](GUIA_MIGRACION.md) |
| **Ver qué se mejoró** | [MEJORAS_PROFESIONALES.md](MEJORAS_PROFESIONALES.md) |
| **Hacer testing** | [GUIA_PRUEBAS_ADMIN.md](GUIA_PRUEBAS_ADMIN.md) |
| **Configurar sistema** | `js/config/constants.js` + [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md) |

---

## 🆘 Soporte

### 🐛 Encontré un Bug

1. Reproduce el error
2. Abre la consola (F12)
3. Copia el error
4. Revisa el archivo correspondiente según la capa
5. Si persiste, consulta [GUIA_MIGRACION.md](GUIA_MIGRACION.md)

### 💡 Tengo una Duda

1. Consulta este índice
2. Lee la documentación específica
3. Revisa ejemplos en código
4. Usa `appDebug.info()` para estado actual

### 🚀 Quiero Contribuir

1. Lee [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md)
2. Revisa [GUIA_MIGRACION.md](GUIA_MIGRACION.md)
3. Sigue las convenciones de código
4. Documenta tus cambios

---

## 📞 Recursos Externos

### 🎓 Aprender Más

- **MVC Pattern**: https://developer.mozilla.org/en-US/docs/Glossary/MVC
- **Clean Code**: https://github.com/ryanmcdermott/clean-code-javascript
- **JavaScript Best Practices**: https://www.w3schools.com/js/js_best_practices.asp

### 🛠️ Herramientas Útiles

- **VS Code**: Editor recomendado
- **Chrome DevTools**: Para debugging
- **Prettier**: Formateo de código
- **ESLint**: Linting JavaScript

---

## ✅ Checklist Rápido

### Para Desarrollador Nuevo

- [ ] Leer [RESUMEN_REORGANIZACION.md](RESUMEN_REORGANIZACION.md)
- [ ] Entender [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md)
- [ ] Probar sistema con [GUIA_RAPIDA.md](GUIA_RAPIDA.md)
- [ ] Explorar código en `js/`
- [ ] Hacer cambio de prueba
- [ ] Ejecutar tests básicos

### Para Usuario/Cliente

- [ ] Leer [GUIA_RAPIDA.md](GUIA_RAPIDA.md)
- [ ] Probar login demo
- [ ] Navegar destinos
- [ ] Probar filtros
- [ ] Revisar panel admin (si aplica)

---

## 🎯 Objetivos del Proyecto

✅ Sistema de tours turísticos profesional  
✅ Autenticación segura con SHA-256  
✅ Panel de administración robusto  
✅ Gestión de destinos turísticos  
✅ Arquitectura MVC enterprise-level  
✅ SEO optimizado  
✅ Accesibilidad WCAG 2.1  
✅ Responsive design  
✅ Código mantenible y escalable  

---

**Última actualización**: 2024  
**Versión**: 2.0 (Nueva Arquitectura)  
**Estado**: ✅ Producción Ready  

---

¿Perdido? Empieza por [RESUMEN_REORGANIZACION.md](RESUMEN_REORGANIZACION.md) 🚀
