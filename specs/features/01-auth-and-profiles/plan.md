# Plan de Implementación: 01. Autenticación, Perfiles y Miembros (v2.0)

> **Módulo:** `01-auth-and-profiles`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Create:**
  - `src/lib/firebase.js`: Inicialización modular de Firebase Auth + GoogleAuthProvider + Cloud Firestore con detección de configuración por variables `VITE_FIREBASE_*`.
  - `src/components/Auth/AuthScreen.jsx`: Pantalla de acceso con Google Sign-In (y alternativa local limpia si no hay env de Firebase).
  - `src/components/Auth/FamilyOnboarding.jsx`: Asistente inicial para crear familia, tutor administrador, PIN de 4 dígitos, regla de puntos y primer hijo opcional con catálogos vacíos.
  - `firestore.rules`, `firebase.json`, `vercel.json`, `.env.example`, `public/icon.svg`.
- **Modify:**
  - `src/data/initialData.js`: Añadir `createEmptyHouseholdState()` (sin tareas, rutinas ni datos demo) manteniendo `INITIAL_DATA` únicamente como fixture de pruebas automatizadas.
  - `src/context/AppContext.jsx`: Integración Auth/Firestore sync, `completeOnboarding`, `signInWithGoogle`, `signOutUser`, `startLocalMode`, edición de `family.name`, corrección de `saveChild` (`0` pts y colores) y eliminación de fallbacks demo (`'child-mateo'`, `'fam-rodriguez'`).
  - `src/components/Security/PinGateModal.jsx`: Dejar únicamente validación por PIN (ocultar WebAuthn).
  - `src/components/Parent/HouseholdSettings.jsx`: Ocultar sección WebAuthn, añadir edición de nombre de familia, botón cerrar sesión/reinicio limpio (sin datos demo).
  - `src/components/Profile/ProfileSelector.jsx`: Estado vacío amigable cuando aún no hay hijos y botón cerrar sesión de cuenta Google.
  - `src/components/Parent/AddChildModal.jsx` y `src/components/Parent/AddTutorModal.jsx`: Reseteo de campos y soporte `initialPoints = 0`.
  - `src/components/Parent/AssignMasterTaskModal.jsx`, `src/components/Parent/InjectRoutineModal.jsx`, `src/components/Parent/QuickPointsModal.jsx`: Fechas dinámicas y seguridad ante listas vacías.
  - `src/App.jsx`, `index.html`, `public/manifest.webmanifest`, `public/sw.js`: Flujo `AuthScreen` -> `FamilyOnboarding` -> App, seguridad ante `children` vacío, ícono `/icon.svg`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-AUTH-01`..`TASK-AUTH-07`: Implementación base v1.0 (selector de perfiles, PIN con hash y backoff, alta de hijos/tutores).
- [x] `TASK-AUTH-08`: Configurar Firebase SDK (`firebase`), `src/lib/firebase.js`, `firestore.rules`, `firebase.json`, `vercel.json` y `.env.example`. (`[REQ-AUTH-010]`)
- [x] `TASK-AUTH-09`: Crear `createEmptyHouseholdState()` en `src/data/initialData.js` y estado limpio en `AppContext.jsx` con sync Firestore en tiempo real (`users/{uid}` -> `families/{familyId}`). (`[REQ-AUTH-010]`, `[REQ-AUTH-011]`)
- [x] `TASK-AUTH-10`: Crear `AuthScreen.jsx` y `FamilyOnboarding.jsx` con PIN obligatorio, catálogos vacíos y manejo de `children` vacío en todas las vistas. (`[REQ-AUTH-010]`, `[REQ-AUTH-011]`)
- [x] `TASK-AUTH-11`: Dejar solo PIN en `PinGateModal.jsx` y `HouseholdSettings.jsx`, añadir edición de nombre de familia, corregir `saveChild` (`0` pts y colores) y corregir ícono/PWA `/icon.svg`. (`[REQ-AUTH-003]`, `[REQ-AUTH-006]`, `[REQ-AUTH-008]`, `[REQ-AUTH-009]`)
- [x] `TASK-AUTH-12`: Actualizar y ejecutar suite Vitest + `npm run build`. (`[REQ-AUTH-001]`..`[REQ-AUTH-011]`)
- [x] `TASK-AUTH-13`: Endurecer `firestore.rules` para `invites/{inviteCode}` y unión atómica en `families/{familyId}` (vía `firestore-rules-author`). (`[REQ-AUTH-012]`)
- [x] `TASK-AUTH-14`: Implementar `InviteParentModal.jsx`, métodos de invitación/aceptación en `AppContext.jsx`, integración en `HouseholdSettings.jsx` y modo *"Unirme a una familia existente"* en `FamilyOnboarding.jsx` + detección de `?invite=CODE`. (`[REQ-AUTH-012]`)
- [x] `TASK-AUTH-15`: Pruebas BDD de invitación, deploy de reglas, push a GitHub (`dfdc7ac`) y despliegue en Vercel (`https://kids-task-app-ten.vercel.app/`) con variables `VITE_FIREBASE_*` y dominio autorizado en Firebase Auth. (`[REQ-AUTH-012]`)
- [x] `TASK-AUTH-16`: Corregir condición de carrera en sync Firestore (`canonicalStringify`, `isDirtyRef`, `pendingWritesRef`, `hasPendingWrites` y toast de error visible) (`7733f97`). (`[REQ-AUTH-010]`)
- [x] `TASK-AUTH-17`: Migrar Service Worker a `kidstaskapp-v3` (`network-first` para HTML, exclusión de `text/html` en `/assets/`), excluir `/assets/` del rewrite SPA y añadir `no-cache` para HTML en `vercel.json` (`2b139af`). (`[REQ-AUTH-010]`)
- [x] `TASK-AUTH-18`: Simplificar validación de `update` en `firestore.rules` (manteniendo invariantes de seguridad) y desplegar en `kidstaskapp-familia-juan` (`de36ecf`). (`[REQ-AUTH-010]`, `[REQ-AUTH-012]`)
- [ ] `TASK-AUTH-19`: Añadir tests automatizados de reglas con emulador Firestore (`@firebase/rules-unit-testing`) cuando Java esté disponible. (`[REQ-AUTH-012]`)
- [x] `TASK-AUTH-20`: Integrar `IconPicker` (`avatar_child` / `avatar_tutor`) en `AddChildModal.jsx`, `AddTutorModal.jsx` y `FamilyOnboarding.jsx`, y renderizar avatares con `<AppIcon />` en vistas de perfil y ajustes. (`[REQ-AUTH-006]`, `[REQ-AUTH-007]`)
