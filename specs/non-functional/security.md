# Especificación No Funcional: Seguridad y Modelo de Amenazas (STRIDE)

> **Módulo:** `non-functional/security`  
> **Estándar:** STRIDE & Principios de Privacidad Infantil  
> **Última Actualización:** 2026-12-29  

---

## 1. Modelo de Amenazas STRIDE (v2.0 Firebase + Dispositivo Compartido)

| Amenaza (STRIDE) | Vector Potencial | Mitigación Implementada (v2.0) |
| :--- | :--- | :--- |
| **Spoofing (Suplantación)** | Acceso no autorizado a un hogar desde internet o niño intentando entrar al panel parental. | **En la nube:** Firebase Auth (Google Sign-In) + `email_verified == true` obligatorio para aceptar invitaciones. **En dispositivo compartido:** `PinGateModal` de 4 dígitos validado contra hash SHA-256 con salt (`Web Crypto API`). *(WebAuthn diferido en UI por alcance PIN-only).* |
| **Tampering (Manipulación)** | Alteración no autorizada del saldo, `ownerUid` o estructura familiar desde UI o cliente externo. | Saldo proyectado desde ledger append-only (`transactions`), guardas `activeRole === 'parent'` en `AppContext` (sin exportar `setData` crudo) y `firestore.rules` validando `ownerUid`/`id`/`createdAt`/`authProvider` inmutables, bloqueo de `masterPin` en texto plano, `memberUids` editable solo por el dueño y límites de tamaño en listas/mapas. |
| **Repudiation (Repudio)** | Negativa de haber aprobado una tarea o aplicado una sanción por parte de un tutor. | Todo movimiento en el ledger registra `actor` (nombre del tutor o `'Sistema'`) y marca temporal ISO (`timestamp`). |
| **Information Disclosure (Fuga de Información)** | Lectura cruzada de datos familiares o PII (`users/{uid}`) por terceros. | Denegación por defecto en `firestore.rules`; `users/{uid}` restringido exclusivamente a `request.auth.uid == userId`; `families/{familyId}` restringido a `request.auth.uid in resource.data.family.memberUids`; `invites/{code}` legible solo por su creador o el `invitedEmail` verificado. Cero analítica ni publicidad de terceros. |
| **Denial of Service (Denegación de Servicio)** | Fuerza bruta en el teclado PIN o payloads excesivos en Firestore. | Contador persistido en `localStorage` con backoff exponencial tras 3 intentos fallidos (`30s -> 120s -> 300s`). En Firestore, cotas máximas por lista/mapa (`children <= 50`, `tutors <= 50`, `masterTasks <= 500`, `transactions <= 5000`, `calendarHistory <= 2000`, etc.). |
| **Elevation of Privilege (Elevación de Privilegios)** | Un invitado `tutor` intentando escalarse a `admin`, unirse sin invitación o modificar `memberUids`. | `firestore.rules` verifica en `writeBatch` atómico que `tutor.role == invite.role`, que solo se añade el propio `uid` (`concat([request.auth.uid])`), que `invite.status` transiciona `pending -> accepted` y que solo `ownerUid` modifica `memberUids` o elimina la familia. |

---

## 2. Límite de Confianza (Trust Boundary v2.0)

- **Entre familias (Servidor / Firestore):** Aislamiento garantizado por Firebase Auth + `firestore.rules` (en producción en `kidstaskapp-familia-juan`).
- **Dentro del mismo hogar (Cliente):** La validación del PIN de 4 dígitos y la separación entre Modo Niño y Modo Padres ocurren en el cliente sobre el dispositivo compartido. Cualquier cuenta Google incluida en `family.memberUids` tiene permisos de lectura/escritura sobre el documento `families/{familyId}`; en el equipo infantil se inicia sesión con la cuenta del padre y se deja en `ProfileSelector` + PIN.
- **Estado de `firestore.rules` (prototipo auditado):** En `update` se valida el esquema central y los campos sensibles (`masterPinHash`/`masterPinSalt`, `autoLiquidation`) solo cuando cambian, evitando bloqueos en campos inalterados. Pendiente suite automatizada con emulador Firestore (`@firebase/rules-unit-testing`, `TASK-AUTH-19`) cuando Java esté disponible.

---

## 3. Privacidad y Protección de Menores

1. **Minimización de Datos Infantiles:** No se recopila correo electrónico de menores ni geolocalización (solo nombre, avatar y progreso de tareas).
2. **Cero Publicidad / Cero Rastreadores:** Prohibición de SDKs de monetización publicitaria o telemetría comercial.
3. **Imágenes y Recursos:** Exclusivamente iconos SVG libres (`lucide-react` y `/icon.svg`) y avatares predeterminados para evitar la subida de fotografías de menores.
