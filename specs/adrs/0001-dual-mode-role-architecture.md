# ADR 0001: Arquitectura de Doble Modo (Padres vs Niños) con Barrera PIN

> **Estado:** Aceptado  
> **Fecha:** 2026-08-28 (Actualizado: 2026-11-14)  
> **Decisores:** Equipo de Arquitectura KidsTaskApp  

---

## 1. Contexto y Problema

En un entorno familiar de dispositivo compartido, los niños interactúan directamente con la aplicación para ver y marcar sus tareas. Es necesario evitar que desde la UI infantil modifiquen configuraciones, se acrediten puntos de forma unilateral, creen premios o eliminen sanciones. Al mismo tiempo, la experiencia para los niños debe ser fluida, sin contraseñas complejas ni logins de correo electrónico.

### Metas y No-Metas
- **Metas:** Entrada directa en 1-tap al modo infantil (`'child'`), barrera PIN de 4 dígitos con hash criptográfico en cliente + backoff tras 3 fallos, respaldo biométrico WebAuthn y guardas de rol `activeRole === 'parent'` en los despachadores de `AppContext`.
- **No-Metas (v1.0):** RBAC criptográfico con servidor capaz de resistir inspección manual de `localStorage` o DevTools en un dispositivo ya desbloqueado (planificado para v2.0 con backend).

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
