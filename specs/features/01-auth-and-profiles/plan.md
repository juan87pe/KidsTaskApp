# Plan de Implementación: 01. Autenticación, Perfiles y Miembros

> **Módulo:** `01-auth-and-profiles`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/data/initialData.js`: Semillas de `family`, `tutors` (`role: 'admin' | 'tutor'`), `children` y transacciones iniciales.
  - `src/context/AppContext.jsx`: Rol `'child'`, `selectChildProfile` / `selectKidProfile`, `openParentGate`, `verifyPin` (hash Web Crypto + backoff), `registerWebAuthn`, `verifyWebAuthn`, `saveChild`, `saveTutor`, `updateMasterPin`, guardas `activeRole === 'parent'`.
  - `src/App.jsx`: Enrutamiento de `'profile_select'`, `'child'`, `'parent'`.
  - `src/components/Profile/ProfileSelector.jsx`: Selección de hijos y eliminación de PIN demo visible.
  - `src/components/Security/PinGateModal.jsx`: Teclado 4 dígitos, backoff visual, flujo WebAuthn real sin bypass.
  - `src/components/Parent/HouseholdSettings.jsx`: Gestión de PIN, registro WebAuthn y tutores.
  - `src/components/Parent/AddChildModal.jsx` y `src/components/Parent/AddTutorModal.jsx`.
  - `src/test/features/01-auth-and-profiles.test.jsx`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-AUTH-01`: Definir esquema inicial de `family`, `children` y `tutors` en `src/data/initialData.js`. (`[REQ-AUTH-001]`, `[REQ-AUTH-006]`)
- [x] `TASK-AUTH-02`: Implementar `src/components/Profile/ProfileSelector.jsx` con entrada directa para niños y apertura de modal PIN. (`[REQ-AUTH-001]`, `[REQ-AUTH-002]`)
- [x] `TASK-AUTH-03`: Desarrollar `src/components/Security/PinGateModal.jsx` con teclado táctil de 4 dígitos y shake feedback. (`[REQ-AUTH-003]`, `[REQ-AUTH-005]`)
- [x] `TASK-AUTH-04`: Alinear rol `'child'`, añadir `verifyPin` con hash Web Crypto (`masterPinHash`/`masterPinSalt`), backoff tras 3 fallos y guardas `activeRole === 'parent'` en `src/context/AppContext.jsx` y `src/App.jsx`. (`[REQ-AUTH-002]`, `[REQ-AUTH-004]`, `[REQ-AUTH-005]`)
- [x] `TASK-AUTH-05`: Implementar WebAuthn real (`navigator.credentials.create`/`get`) en `AppContext.jsx`, `PinGateModal.jsx` y `HouseholdSettings.jsx`, y remover PIN demo visible. (`[REQ-AUTH-008]`, `[REQ-AUTH-009]`)
- [x] `TASK-AUTH-06`: Desarrollar `AddChildModal.jsx` y `AddTutorModal.jsx` con persistencia (`saveChild`, `saveTutor`). (`[REQ-AUTH-006]`, `[REQ-AUTH-007]`)
- [x] `TASK-AUTH-07`: Ampliar `src/test/features/01-auth-and-profiles.test.jsx` cubriendo `REQ-AUTH-007`, `REQ-AUTH-008`, backoff y WebAuthn. (`[REQ-AUTH-001]`..`[REQ-AUTH-009]`)

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/01-auth-and-profiles.test.jsx` verificando login infantil `'child'`, PIN correcto/erróneo con bloqueo tras 3 fallos, alta de hijo y tutor, cambio de PIN y recuperación WebAuthn (con mock de `navigator.credentials` y fallback cuando no hay soporte).
