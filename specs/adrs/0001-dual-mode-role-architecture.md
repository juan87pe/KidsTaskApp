# ADR 0001: Arquitectura de Doble Modo (Padres vs Niños) con Google Auth y Barrera PIN

> **Estado:** Aceptado  
> **Fecha:** 2026-08-28 (Actualizado: 2026-12-27)  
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
- **Cero Fricción para el Niño:** Acceso instantáneo a su dashboard gamificado.
- **Barrera Parental en Dispositivo Compartido:** Protege las operaciones administrativas desde la interfaz y añade defensa en profundidad local (hash con salt, backoff y WebAuthn real).
- **Soporte Multi-Hijo Fluido:** Fácil cambio de contexto entre hermanos.

### Riesgos, Límites y Mitigaciones:
- *Límite de Confianza (v1.0 Local-First):* Sin servidor remoto, un usuario avanzado con acceso a DevTools podría inspeccionar o editar `localStorage`. Se documenta explícitamente que la barrera v1.0 es de nivel dispositivo compartido; el aislamiento criptográfico en servidor corresponde a v2.0.
- *Riesgo:* Olvido del PIN maestro por parte del padre.
- *Mitigación:* Se implementa un mecanismo de **Recuperación por Biometría del Dispositivo (WebAuthn: Huella Digital / Face ID / Windows Hello)**. Si el tutor olvida su PIN y tiene credencial WebAuthn registrada, pulsa *"¿Olvidaste tu PIN?"*, valida su biometría ante el sistema operativo y restablece un nuevo PIN de 4 dígitos sin servidores externos.
