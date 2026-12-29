# Especificación de Requerimientos: 04. Gestión de Premios, Costos y Bloqueos Temporales

> **Módulo:** `04-rewards-and-locks`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-REW-001] Catálogo de Recompensas
- **Universal:** El sistema deberá mantener una lista de recompensas familiares (`rewards`) con título, costo en puntos, icono SVG y estado de restricción.

### [REQ-REW-002] Definición y Edición de Costo Libre, Premio Proporcional y Premio Especial
- **CUANDO** un padre cree o edite una recompensa en `RewardEditorModal`, el sistema deberá permitir:
  1. Modificar nombre, icono (selector `IconPicker` categorizado con ilustraciones SVG *Kindred Play*, variantes, buscador de texto y pestaña/campo de emoji personalizado), destinatario (`availableFor`), costo libre entero `>= 1` para premios normales (o `>= 0` para **Premios Especiales**), configuración **Proporcional** (`isProportional`, tipo, razón `X puntos = Y unidades` y etiqueta) y configuración **Especial** (`isSpecial`, tareas maestras requeridas y alcance `'daily'` o `'weekly'`).
  2. Conservar intacto el estado de bloqueo existente (`isLocked`, `lockUntil`, `lockDuration`, `lockReason`) al actualizar un premio.
- **CUANDO** un padre pulse el botón de edición sobre cualquier tarjeta de premio en `RewardManager`, el sistema deberá abrir `RewardEditorModal` precargado con todos los valores vigentes de dicha recompensa para actualizarla en sitio sin duplicarla; al volver a abrirlo para crear, los campos deberán reiniciarse a sus valores por defecto.
- **CUANDO** un padre edite el premio proporcional vinculado a `family.autoLiquidation.rewardId` manteniéndolo proporcional, el sistema deberá sincronizar automáticamente el título, tipo, razón y etiqueta en `family.autoLiquidation`.
- **SI** un padre intenta desactivar el modo proporcional en el premio activo de `autoLiquidation` mientras rige `daily_reset` o `weekly_reset`, **ENTONCES** el sistema deberá rechazar el cambio con un mensaje claro hasta que se seleccione otro premio proporcional en Ajustes.

### [REQ-REW-003] Asignación por Destinatario
- **Universal:** El sistema deberá permitir configurar `availableFor` con un hijo específico o disponible para todos los hijos del hogar (`['all']`).

### [REQ-REW-004] Bloqueo Temporal de Premio (Individual o Múltiple con Buscador)
- **CUANDO** un padre abra `RewardLockModal` desde la tarjeta de un premio en `Premios` (`targetReward` preseleccionado), el sistema deberá mostrar únicamente dicho premio; **CUANDO** lo abra desde `Inicio 360°` sin premio preseleccionado, deberá mostrar un **buscador de texto y una lista de selección múltiple (checkboxes)** para bloquear uno o varios premios en un solo paso.
- **MIENTRAS** un premio ya se encuentre bloqueado (`isLocked === true`), deberá aparecer claramente marcado como **`Ya bloqueado`** y deshabilitado en el selector múltiple para impedir desbloqueos accidentales.
- **CUANDO** el padre confirme duración (`1 Día`, `2 Días`, `1 Semana` o `Indefinido`) y motivo (`lockReason`), el sistema deberá marcar `isLocked = true`, fijar `lockUntil` (o `null` si es indefinido) y guardar la razón en todos los premios seleccionados. Cada vez que se reabra el modal, deberá reiniciar duración y motivo a sus valores limpios por defecto.

### [REQ-REW-005] Despliegue de Candado en la Tienda Infantil
- **MIENTRAS** un premio permanezca bloqueado (`isLocked === true`), la Tienda de Premios del Niño (`KidRewardStore`) deberá mostrar la tarjeta con filtro atenuado, insignia de candado `"🔒 Bloqueado por tus papás"`, cuenta regresiva legible (ej. `"Disponible en: 2 días"` / tiempo restante o `"Bloqueado indefinidamente"`) y botón de canje deshabilitado.

### [REQ-REW-006] Solicitud de Canje con Confirmación Infantil, Apartado de Puntos y Prerequisitos
- **CUANDO** un niño pulse `"¡Canjear Ahora! 🎁"` en un premio desbloqueado, sin tareas obligatorias pendientes, cumpliendo las tareas requeridas (si es Premio Especial) y con saldo libre suficiente (`availablePoints >= pointsCost`), el sistema deberá pedir confirmación en `ConfirmActionModal` (`"Sí, pedir cupón"` / `"Cancelar"`) y, al confirmar, registrar la solicitud en `pendingRedemptions`, **apartar inmediatamente** dichos puntos para evitar doble gasto y protegerlos del auto-canje al cierre, y notificar al Centro de Aprobaciones.

### [REQ-REW-007] Autorización de Canje por Cupón y Rechazo Post-Cierre
- **CUANDO** un padre autorice una solicitud en `"Solicitudes de Canje por Cupones"` en el Centro de Aprobaciones pulsando `"Autorizar Cupón 🎟️"`, el sistema deberá descontar los puntos (si no estaban ya descontados al cierre del ciclo previo) mediante `reward_redemption` y **emitir un Cupón `active`** en la cartera de cupones del niño (`coupons`).
- **CUANDO** un padre rechace un canje pendiente cuya solicitud pertenezca a un ciclo ya cerrado bajo `daily_reset` o `weekly_reset`, el sistema deberá convertir automáticamente esos puntos apartados en un Cupón del premio proporcional predefinido.

### [REQ-REW-008] Desbloqueo Manual Anticipado
- **CUANDO** un padre pulse el botón `[ 🔓 Desbloquear ]` en la gestión de premios, el sistema deberá retirar inmediatamente la restricción y habilitar el premio en la tienda del niño.

### [REQ-REW-009] Cartera de Cupones Inmune al Corte y Control Exclusivo Parental
- **Universal:** Los cupones emitidos (`coupons`) deberán permanecer intactos tras cualquier `daily_reset` o `weekly_reset` (los cortes afectan únicamente a puntos).
- **Universal:** El rol `child` únicamente podrá consultar sus cupones en modo solo lectura. Solo el rol `parent` (tras PIN) podrá **otorgar un cupón directo** desde cada tarjeta de recompensa o desde el botón rápido **`Dar Cupón`** en **`Inicio 360°`** y en la parte superior de **`Premios`** (abriendo `GrantCouponModal` con **buscador de texto y lista de premios** cuando no hay premio preseleccionado), **marcar un cupón como utilizado** (`active -> used`), **revertir un cupón utilizado** (`used -> active` mediante `unmarkCouponAsUsed`) o **eliminar/anular un cupón aún no utilizado** (`active -> revoked`).
- **MIENTRAS** un premio se encuentre bloqueado (`isLocked === true`), el sistema **no deberá permitir otorgarlo como cupón**: en el selector de `GrantCouponModal` deberá aparecer en otro tono y deshabilitado con una advertencia indicando que debe desbloquearse primero, y en la tarjeta de `Premios` su botón `Dar Cupón` deberá reflejar esa misma restricción.
- **CUANDO** el padre cambie el premio seleccionado dentro de `GrantCouponModal`, el sistema deberá recalcular automáticamente el hijo seleccionado para respetar `availableFor` si el nuevo premio es exclusivo de un hijo.
- **CUANDO** un padre pulse **`Marcar Utilizado`** sobre un cupón en `RewardManager`, la acción deberá ejecutarse directamente (sin modal) manteniendo la tarjeta visible en color verde suave, ocultando `"Eliminar Cupón"` y mostrando **`Revertir`**, además de un toast temporal con **`Deshacer`**.
- **CUANDO** un padre pulse **`Revertir`** sobre un cupón utilizado en `RewardManager`, la acción deberá ejecutarse directamente (sin modal) devolviendo el cupón a `active` y mostrando un toast temporal con **`Deshacer`** que restaure el estado `used` preservando la fecha/hora (`usedAt`) y el tutor (`usedBy`) originales.
- **CUANDO** un padre confirme la eliminación de un cupón desde `RewardManager` (`ConfirmActionModal` con dos opciones explícitas cuando `pointsSpent > 0`: **`Eliminar sin reembolsar`** o **`Eliminar y devolver +N pts`**), el sistema deberá mostrar además un toast temporal con **`Deshacer`** que invoque `restoreRevokedCoupon`: restaurando el cupón a `active` y, si hubo reembolso de puntos, marcando el asiento `refund_reversal` como `isReversed = true` y emitiendo un contra-asiento compensatorio `retroactive_adjustment` (`-N pts`, `affectsTotalEarned: false`) en respeto al ledger inmutable ([ADR-0002](../../adrs/0002-transaction-ledger-and-points-rules.md)).
- **Universal:** La cartera parental deberá mostrar los cupones activos y los utilizados/eliminados en el día actual; el histórico completo se consulta en `Calendario → Historial de Sucesos` (sin formulario inline `"Otorgar Cupón Directo"` ni sección `"Historial de Cupones"` en Premios).
- **Universal:** En el Modo Niños (`KidRewardStore`), la sección **`Mis Cupones Ganados`** deberá mantenerse en **estricta solo lectura** (claramente diferenciada de `Mi Calendario de Logros`, que registra tareas y estrellas diarias) e incluir un **selector de fecha** (por defecto el día actual, con navegación día anterior/siguiente, botón rápido **`Hoy`** y límite máximo en la fecha actual):
  1. **CUANDO** la fecha seleccionada sea el día actual (`hoy`), deberá mostrar **todos** los cupones `active` (sin importar qué día se ganaron), los cupones **utilizados hoy** (`status === 'used'` con `usedAt` en hoy) y los cupones **eliminados hoy** (`status === 'revoked'` con `revokedAt` en hoy, en tono suave indicando `"Eliminado por papás"` y si hubo devolución de puntos).
  2. **CUANDO** la fecha seleccionada sea un día anterior (`< hoy`), deberá mostrar sin duplicados los cupones **ganados** ese día (`issuedDate === selectedDate`), **utilizados** ese día (`usedAt` en `selectedDate`) y **eliminados** ese día (`revokedAt` en `selectedDate`), indicando claramente el estado/evento ocurrido en dicha fecha (ej. `"Ganado y usado este día"`, `"Ganado este día • Sigue activo"`, `"Usado este día"` o `"Eliminado por papás"`).
