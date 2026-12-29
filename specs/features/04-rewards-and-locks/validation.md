# Matriz de Validación y Criterios BDD: 04. Premios y Bloqueos

> **Módulo:** `04-rewards-and-locks`  
> **Formato:** Gherkin / BDD vinculado a Requerimientos EARS  

---

## 1. Escenarios de Validación BDD

### Escenario: Bloqueo temporal de un premio y visualización en la tienda del niño [REQ-REW-004] [REQ-REW-005]
```gherkin
Dado que el premio "30 mins de Consola" está disponible en el catálogo
Cuando el padre abre "RewardLockModal", selecciona duración "2 Días" y motivo "Descanso por exámenes"
Y pulsa "Confirmar Bloqueo"
Entonces el premio queda marcado como bloqueado
Y al abrir la tienda del niño, "30 mins de Consola" muestra la insignia "🔒 Bloqueado por tus papás"
Y muestra el texto "Disponible en: 2 días"
Y el botón de canje queda deshabilitado para el niño.
```

### Escenario: Canje exitoso de premio por el niño y autorización del padre [REQ-REW-006] [REQ-REW-007]
```gherkin
Dado que Mateo tiene un saldo de 150 puntos ⭐
Y el premio "Elegir el postre del domingo" cuesta 80 puntos ⭐
Cuando Mateo pulsa "¡Canjear Ahora! 🎁" en su tienda
Y confirma pulsando "Sí, pedir cupón" en el modal de confirmación
Entonces se genera una solicitud en "Solicitudes de Canje por Cupones" del "Centro de Aprobaciones"
Cuando el padre pulsa "Autorizar Cupón 🎟️"
Entonces se emite una transacción de -80 puntos
Y el nuevo saldo de Mateo es de 70 puntos ⭐.
```

### Escenario Negativo: Intento de canje con saldo insuficiente o premio bloqueado [REQ-REW-005] [REQ-REW-006] (`TASK-REW-04`)
```gherkin
Dado que Mateo tiene 30 puntos ⭐ y el premio "Salida al cine" cuesta 100 puntos ⭐ (o está bloqueado)
Cuando Mateo visualiza la tienda de premios
Entonces el botón de canje permanece deshabilitado y no se registra ninguna solicitud en "pendingRedemptions".
```

### Escenario: Desbloqueo manual anticipado de una recompensa [REQ-REW-008] (`TASK-REW-03`)
```gherkin
Dado que el premio "Salida al parque" se encuentra bloqueado
Cuando el padre pulsa el botón "[ 🔓 Desbloquear ]" en la gestión de premios
Entonces el candado se retira inmediatamente
Y el premio vuelve a estar habilitado para canje en la tienda del niño.
```

### Escenario: Cupones persistentes inmunes al corte y control exclusivo parental [REQ-REW-002] [REQ-REW-009]
```gherkin
Dado que el padre crea un premio de puntaje libre (ej. 3 puntos) y otorga o autoriza un cupón a Mateo
Cuando ocurre un cierre diario o semanal
Entonces el cupón permanece activo sin caducar
Y el rol niño solo puede consultarlo en modo lectura mientras que el padre puede marcarlo como utilizado o eliminarlo si sigue activo.
```

### Escenario: Puntos apartados (Escrow) impiden doble gasto y sobreviven al cierre diario [REQ-REW-006] [REQ-REW-007]
```gherkin
Dado que el hogar opera bajo "daily_reset" con premio proporcional de Tablet/TV y Mateo tiene 20 puntos
Cuando Mateo solicita canjear "Helado de fresa" (20 pts)
Entonces esos 20 puntos quedan apartados impidiendo solicitar otro premio con el mismo saldo
Y si llega la medianoche sin respuesta parental, los 20 puntos apartados NO se convierten en Tablet/TV
Y cuando el padre autoriza al día siguiente se entrega el cupón de "Helado de fresa" (o si rechaza, se convierten automáticamente en cupón proporcional).
```

### Escenario: Premio Especial ligado a tareas determinadas (0 o más puntos, diario o semanal) [REQ-REW-002] [REQ-REW-006]
```gherkin
Dado que el padre configura un premio especial "Jugar PlayStation" (0 pts) requiriendo "Deberes escolares" en el día
Cuando Mateo aún no completa "Deberes escolares"
Entonces el botón de canje permanece bloqueado mostrando la tarea requerida pendiente
Y una vez aprobada "Deberes escolares", Mateo puede canjear el premio especial aunque cueste 0 puntos.
```

### Escenario: Edición completa de un premio existente preservando bloqueo y sin duplicarlo [REQ-REW-001] [REQ-REW-002] [REQ-REW-003]
```gherkin
Dado que existe el premio bloqueado "Salida al parque" en el catálogo
Cuando el padre pulsa el botón de edición sobre su tarjeta y abre "RewardEditorModal"
Y modifica nombre, icono personalizado, costo en puntos, destinatario y requisitos de premio especial
Y pulsa "Guardar Premio"
Entonces la recompensa se actualiza en sitio sin duplicarse
Y su estado y motivo de bloqueo permanecen intactos
Y al abrir "Nuevo Premio" después, el formulario se reinicia limpio.
```

### Escenario: Edición del premio proporcional activo del cierre sincroniza autoLiquidation e impide quitar modo proporcional [REQ-REW-002]
```gherkin
Dado que el hogar opera bajo "daily_reset" con "rew-prop-tv" como premio proporcional activo
Cuando el padre edita su título y razón proporcional en "saveReward"
Entonces "family.autoLiquidation" se actualiza con el nuevo título y razón
Y si intenta desactivar "isProportional" mientras sigue activo en el cierre, el sistema rechaza el cambio con mensaje explicativo.
```

### Escenario: Dar Cupón desde cada tarjeta de recompensa y toast Deshacer [REQ-REW-009]
```gherkin
Dado que el padre visualiza la sección "Premios"
Entonces no aparecen el formulario inline "Otorgar Cupón Directo" ni la sección "Historial de Cupones"
Cuando pulsa "Dar Cupón" en la tarjeta "30 mins de Consola" y confirma en "GrantCouponModal"
Entonces se crea un cupón activo para Mateo y se muestra un toast con botón "Deshacer"
Y si pulsa "Deshacer", el cupón se anula inmediatamente.
```

### Escenario: Marcar cupón como utilizado mantiene la tarjeta en verde y permite Revertir [REQ-REW-009]
```gherkin
Dado que existe un cupón activo en la Cartera de Cupones
Cuando el padre pulsa "Marcar Utilizado"
Entonces la tarjeta permanece visible en color verde suave sin botón "Eliminar Cupón" y muestra el botón "Revertir"
Cuando pulsa "Revertir"
Entonces el cupón vuelve al estado "active".
```

### Escenario: Confirmación explícita con elección de reembolso al eliminar un cupón con costo [REQ-REW-009]
```gherkin
Dado que existe un cupón activo cuyo "pointsSpent" es 80
Cuando el padre pulsa "Eliminar Cupón"
Entonces se abre un modal de confirmación ofreciendo "Eliminar sin reembolsar" y "Eliminar y devolver +80 pts"
Cuando elige "Eliminar y devolver +80 pts"
Entonces el cupón pasa a "revoked" con "refundedPoints: 80" y se acredita una transacción "refund_reversal" de +80 puntos hoy.
```

### Escenario: Bloqueo múltiple de premios con buscador desde Inicio 360° y protección de premios ya bloqueados [REQ-REW-004]
```gherkin
Dado que el padre se encuentra en "Inicio 360°" y un premio ya está bloqueado
Cuando pulsa "Bloquear Premio"
Entonces se abre "RewardLockModal" con buscador de texto y lista de premios con casillas
Y el premio que ya estaba bloqueado aparece marcado como "Ya bloqueado" y deshabilitado
Cuando filtra por texto, selecciona dos premios desbloqueados, elige duración "1 Semana" y motivo "Semana de exámenes"
Y pulsa "Confirmar Bloqueo"
Entonces ambos premios quedan bloqueados sin desbloquear el premio previamente restringido
Y al reabrir el modal, duración y motivo vuelven limpios a sus valores por defecto.
```

### Escenario: Dar Cupón con buscador desde Inicio 360° o Premios excluyendo premios bloqueados [REQ-REW-009]
```gherkin
Dado que el premio "30 mins de Consola" está bloqueado y "Helado" está desbloqueado
Cuando el padre pulsa "Dar Cupón" en "Inicio 360°" o en la parte superior de "Premios"
Entonces se abre "GrantCouponModal" con buscador de texto y lista de premios
Y "30 mins de Consola" aparece atenuado y deshabilitado con el aviso de desbloquearlo primero
Y al buscar y seleccionar un premio exclusivo de un hijo específico, el selector de hijo se recalcula automáticamente al destinatario válido
Y el padre puede confirmar la entrega del cupón para un premio desbloqueado.
```

### Escenario: Accesos rápidos compactos Dar Bono y Sanción en Premios [REQ-GAM-001] [REQ-GAM-002]
```gherkin
Dado que el padre se encuentra en la sección "Premios"
Cuando pulsa "Dar Bono (puntos)"
Entonces se abre "QuickPointsModal" en modo "Otorgar Bono Rápido"
Cuando cierra y pulsa "Sanción (puntos)"
Entonces se abre "QuickPointsModal" en modo "Aplicar Sanción de Puntos".
```

### Escenario: Toast Deshacer al Revertir cupón utilizado (preservando usedAt/usedBy) [REQ-REW-009]
```gherkin
Dado que existe un cupón utilizado en la Cartera de Cupones
Cuando el padre pulsa "Revertir"
Entonces el cupón vuelve directamente a "active" (sin modal) y se muestra un toast con "Deshacer"
Cuando pulsa "Deshacer"
Entonces el cupón regresa a "used" conservando su "usedAt" y "usedBy" originales.
```

### Escenario: Toast Deshacer al Eliminar cupón (con y sin reembolso) respetando el ledger append-only [REQ-REW-009]
```gherkin
Dado que existe un cupón activo en la Cartera de Cupones
Cuando el padre pulsa "Eliminar Cupón" y elige "Eliminar sin reembolsar" en el modal de confirmación
Entonces el cupón pasa a "revoked" sin alterar el ledger y aparece un toast con "Deshacer"
Cuando pulsa "Deshacer"
Entonces el cupón vuelve a "active".

Dado que existe un cupón activo con "pointsSpent: 80" en la Cartera de Cupones
Cuando el padre pulsa "Eliminar Cupón" y elige "Eliminar y devolver +80 pts" en el modal de confirmación
Entonces el cupón pasa a "revoked", se emite "refund_reversal" (+80 pts) y aparece un toast con "Deshacer"
Cuando pulsa "Deshacer"
Entonces el cupón vuelve a "active" con "refundedPoints: 0"
Y la transacción "refund_reversal" queda marcada como "isReversed: true" emitiéndose un contra-asiento "retroactive_adjustment" de -80 pts sin borrar registros del ledger.
```

### Escenario: Mis Cupones Ganados infantil con utilizados/eliminados del día y selector de fecha histórico [REQ-REW-009] [REQ-CAL-007]
```gherkin
Dado que Mateo tiene un cupón activo ganado ayer, un cupón utilizado hoy y un cupón eliminado hoy por los papás
Cuando Mateo abre "Premios" en Modo Niños (fecha por defecto: hoy)
Entonces "Mis Cupones Ganados" muestra los tres en modo solo lectura con etiquetas claras (Activo, Utilizado hoy y Eliminado por papás)
Y se muestra una nota que diferencia esta cartera de cupones de "Mi Calendario de Logros" (tareas y estrellas).
Cuando Mateo cambia la fecha al día anterior usando las flechas o el selector de fecha
Entonces ve los cupones ganados, utilizados o eliminados en esa fecha sin duplicados y con un botón "Hoy" para volver al día actual
Y no puede navegar a fechas futuras ni modificar ningún cupón.
```

### Escenario: Icono SVG Kindred Play en premios y etiqueta legible en selectores HTML [REQ-REW-002]
```gherkin
Dado que existe un premio con clave "svg:mando-2"
Cuando se muestra en "RewardManager", "KidRewardStore" o "RewardSearchPicker"
Entonces se renderiza su ilustración SVG mediante "AppIcon"
Y dentro de listas desplegables "<option>" se muestra su etiqueta legible ("getIconLabel") sin exponer la clave "svg:".
```
