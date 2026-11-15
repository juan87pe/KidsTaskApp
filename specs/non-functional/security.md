# Especificación No Funcional: Seguridad y Modelo de Amenazas (STRIDE)

> **Módulo:** `non-functional/security`  
> **Estándar:** STRIDE & Principios de Privacidad Infantil  
> **Última Actualización:** 2026-11-14  

---

## 1. Modelo de Amenazas STRIDE (v1.0 Local-First)

| Amenaza (STRIDE) | Vector Potencial | Mitigación Implementada (v1.0) |
| :--- | :--- | :--- |
| **Spoofing (Suplantación)** | Un niño intentando acceder al panel parental para autoaprobarse tareas o cambiarse puntos. | Compuerta modal de PIN de 4 dígitos (`PinGateModal`) validado contra hash con salt (`PBKDF2`/`SHA-256` vía Web Crypto API) y respaldo biométrico WebAuthn real del dispositivo. |
| **Tampering (Manipulación)** | Alteración no autorizada del saldo de puntos desde la UI o llamadas accidentales. | Saldo proyectado desde el ledger append-only (`transactions`) y guardas `activeRole === 'parent'` en mutadores administrativos de `AppContext` (sin exportar `setData` crudo). |
| **Repudiation (Repudio)** | Negativa de haber aprobado una tarea o aplicado una sanción por parte de un tutor. | Todo movimiento en el ledger registra `actor` (nombre del tutor o `'Sistema'`) y marca temporal ISO (`timestamp`). |
| **Information Disclosure (Fuga de Información)** | Exposición de datos familiares a terceros. | Persistencia exclusivamente local en el dispositivo (`localStorage`), cero analítica de terceros y eliminación de pines demo visibles en producción. *(Sincronización multi-dispositivo con Firestore y reglas NoSQL diferida a v2.0).* |
| **Denial of Service (Denegación de Servicio)** | Intentos masivos por fuerza bruta en el teclado PIN. | Contador persistido en `localStorage` con backoff exponencial tras 3 intentos fallidos consecutivos (`30s -> 120s -> 300s`) y feedback visual de bloqueo temporal. |
| **Elevation of Privilege (Elevación de Privilegios)** | Invocación de acciones parentales desde contexto infantil. | Validación `activeRole === 'parent'` dentro de los despachadores administrativos de `AppContext` además de separación de rutas/vistas en `App.jsx`. |

---

## 2. Límite de Confianza (Trust Boundary v1.0)

- **Alcance Real en Cliente:** En v1.0 (SPA 100% local sin backend), las medidas anteriores constituyen una **barrera parental robusta de dispositivo compartido** frente a uso infantil normal y fuerza bruta en UI.
- **Fuera de Alcance de Cliente Puro:** Un usuario con acceso técnico directo a DevTools del navegador en un equipo desbloqueado podría inspeccionar o modificar `localStorage`. El aislamiento criptográfico resistente a DevTools y la autenticación de servidor pertenecen a la **Hoja de Ruta v2.0**.

---

## 3. Privacidad y Protección de Menores

1. **Minimización de Datos Infantiles:** No se recopila información personal sensible, correos electrónicos de menores ni geolocalización (alineado con principios de privacidad infantil; no se declara certificación legal formal).
2. **Cero Publicidad / Cero Rastreadores:** Prohibición de SDKs de monetización publicitaria o telemetría de terceros.
3. **Imágenes y Recursos:** Se emplean exclusivamente iconos SVG libres (`lucide-react`) y avatares predeterminados para evitar la subida de fotografías de menores.
