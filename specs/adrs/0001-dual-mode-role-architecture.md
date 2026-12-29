# ADR 0001: Arquitectura de Doble Modo (Padres vs Niños) con Google Auth y Barrera PIN

> **Estado:** Aceptado  
> **Fecha:** 2026-08-28 (Actualizado: 2026-12-29)  
> **Decisores:** Equipo de Arquitectura KidsTaskApp  

---

## 1. Contexto y Problema

En un entorno familiar multidispositivo (celulares/tablets/PC), los padres necesitan autenticar y sincronizar el hogar con su cuenta de Google en la nube (Firebase Auth + Cloud Firestore en plan gratuito Spark), mientras que dentro del hogar los niños deben entrar en 1-tap sin contraseñas complejas. Además, en la fase actual de lanzamiento se habilita **únicamente la opción de PIN de 4 dígitos** para acceder al panel parental (la biometría WebAuthn queda diferida).

### Metas y No-Metas
- **Metas:** Autenticación multidispositivo con cuenta de Google (Firebase Auth), sincronización en tiempo real del hogar en Cloud Firestore, onboarding inicial limpio (tareas y plantillas vacías, sin datos demo), entrada directa en 1-tap al modo infantil (`'child'`) y barrera parental basada **exclusivamente en PIN de 4 dígitos** con hash SHA-256 + salt y backoff tras 3 fallos.
- **No-Metas (fase actual):** Recuperación biométrica WebAuthn activa en UI (diferida hasta después del lanzamiento con PIN), login individual por correo/contraseña para niños.

---

## 2. Decisión

Se adopta una **Arquitectura de Doble Modo** con un punto de entrada común (`ProfileSelector`, estado `'profile_select'`):
1. **Modo Niños (`activeRole: 'child'`):** Entrada directa en 1-tap al seleccionar el avatar del hijo. Interfaz de solo interacción infantil (solicitar visto bueno en tareas, **solicitar canje de premios**, ver logros). Sin botones de gestión administrativa ni deducción unilateral de puntos.
2. **Modo Padres (`activeRole: 'parent'`):** Acceso protegido por una compuerta modal de PIN (`PinGateModal`) con teclado virtual táctil de 4 dígitos y validación contra hash con salt (`family.masterPinHash` vía Web Crypto API, con migración automática desde legacy si aplica).
3. **Bloqueo por Fuerza Bruta:** Tras 3 intentos fallidos consecutivos, se persiste un bloqueo temporal exponencial (`30s -> 120s -> 300s`).
4. **Guardas Contextuales:** Los métodos administrativos de `AppContext` verifican `activeRole === 'parent'` antes de mutar el estado; no se expone `setData` crudo.
5. El retorno de Modo Padres a Selector de Perfil (`'profile_select'`) o Modo Niño bloquea nuevamente la sesión parental.

```mermaid
flowchart LR
    A[Selector de Perfil] -->|Tap Hijo| B[Modo Niño - Dashboard]
    A -->|Tap Padres| C[Teclado PIN 4 Dígitos]
    C -->|PIN Válido| D[Modo Padres - Dashboard 360°]
    C -->|PIN Incorrecto| E[Vibración / Error Shake]
    D -->|Cerrar Sesión Padres| A
```

---

## 3. Alternativas Consideradas

| Alternativa | Descripción | Razón de Rechazo |
| :--- | :--- | :--- |
| **Login tradicional Email/Password por usuario** | Exigir credenciales independientes para padres e hijos. | Alta fricción para niños de 5–14 años en dispositivo compartido. |
| **Ocultar botones solo en UI sin guardas ni hash** | Mostrar/ocultar vistas con PIN en texto plano. | Insuficiente ante intentos repetidos y propenso a llamadas accidentales a mutadores sin guarda de rol. |

---

## 4. Consecuencias, Riesgos y Límites

### Positivas:
- **Cero Fricción para el Niño:** Acceso instantáneo a su dashboard gamificado en dispositivos compartidos ya autenticados por los padres.
- **Doble Capa de Protección:** Firebase Auth (Google) + `firestore.rules` (`memberUids` y `ownerUid` inmutable) aíslan los hogares en la nube, mientras que el PIN de 4 dígitos con hash SHA-256 + salt y backoff protege el panel parental en la UI del dispositivo compartido.
- **Multi-Tutor Seguro desde Otros Equipos:** El propietario invita al segundo padre/madre mediante correo de Google verificado y código único (`invites/{inviteCode}`), realizando la unión atómica con `writeBatch` + `arrayUnion`.
- **Soporte Multi-Hijo Fluido:** Fácil cambio de contexto entre hermanos.

### Riesgos, Límites y Mitigaciones:
- *Límite de Confianza (fase actual v2.0):* La verificación del PIN ocurre en el cliente sobre el hash almacenado, y cualquier cuenta autenticada en `memberUids` tiene permisos de lectura/escritura sobre el documento del hogar en Firestore. En el equipo de los niños se inicia sesión con la cuenta del padre y se deja en `ProfileSelector` + PIN; si en el futuro se usan cuentas de Google infantiles independientes, deberán separarse roles/claims en servidor.
- *Recuperación de PIN (WebAuthn diferido):* Por decisión de alcance actual, en la UI parental solo está habilitado el **PIN de 4 dígitos**. La recuperación biométrica WebAuthn (huella / Face ID / Windows Hello) queda diferida en UI hasta una iteración posterior (la lógica base se conserva en `AppContext`).
