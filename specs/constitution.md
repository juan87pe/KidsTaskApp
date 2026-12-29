# Constitución del Sistema: KidsTaskApp

> **Versión:** 2.0.0  
> **Metodología SDD:** Spec-Anchored (Especificación Anclada y Sincronización Continua)  
> **Última Actualización:** 2026-12-29  

---

## 1. Planteamiento del Problema, Propósito y Misión

### Planteamiento del Problema
En los hogares con niños de 5 a 14 años, la gestión diaria de hábitos y responsabilidades suele generar fricción constante: listas en papel que se pierden, discusiones sobre si una tarea se aprobó o no, y falta de trazabilidad cuando los padres olvidan validar una jornada antes de dormir.

### Propósito y Misión
**KidsTaskApp** es una aplicación web progresiva (PWA v2.0 con sincronización en la nube) diseñada para fomentar la autonomía, responsabilidad y hábitos positivos en los niños mediante gamificación clara, combinada con un panel parental auditable y con corrección retroactiva justa.

### Metas y No-Metas (v2.0)
- **Metas:** Autenticación multidispositivo para padres con cuenta de Google (Firebase Auth), sincronización en tiempo real del hogar mediante Cloud Firestore (plan gratuito Spark), invitación de segundo padre/tutor por correo verificado, onboarding inicial limpio (tareas y plantillas vacías), caché/respaldo local (`localStorage` + Service Worker propio), separación UX de roles mediante PIN parental de 4 dígitos, ledger auditable de puntos y corrección retroactiva justa.
- **No-Metas (v2.0 actual):** Cuentas de Google individuales para niños con RBAC separado en servidor, recuperación biométrica WebAuthn activa en UI (diferida), pasarelas de pago con dinero real, asistentes de voz externos o mensajería abierta.

---

## 1.1 Modelo Operativo Spec-Anchored (Anclaje Continuo y Prevención de Deriva)

El proyecto opera bajo el paradigma **Spec-Anchored**:
1. **El Ancla Viva:** Toda funcionalidad implementada en `src/` está estrictamente anclada a su especificación correspondiente en `specs/features/<modulo>/`.
2. **Prevención de Deriva Arquitectónica (Zero Architectural Drift):** A medida que la aplicación evoluciona o se refactoriza en el código real, cualquier cambio de comportamiento, nuevo caso borde o ajuste de UX debe **anclarse inmediatamente en la especificación** (actualizando los requisitos EARS, los contratos JSON y los escenarios BDD).
3. **Validación Anclada:** Las pruebas BDD de `validation.md` y los esquemas en `contracts/` son los eslabones de verificación que garantizan que el código no se desvíe de la verdad especificada.

---

## 2. Usuarios Objetivo y Personas

1. **🧒 Los Hijos (Niños de 5 a 14 años):**
   - Buscan claridad visual, feedback positivo inmediato (confeti, estrellas ⭐, sonidos reconfortantes) y motivación mediante recompensas deseadas.
   - Requieren una interfaz táctil, amigable, sin frustración y que les muestre qué hacer ahora de manera secuencial y ordenada.
2. **👨‍👩‍👧 Los Padres / Tutores (Uno o múltiples adultos):**
   - Buscan reducir la fricción diaria en las rutinas matutinas y nocturnas.
   - Necesitan un sistema rápido (validación en 1-clic), flexible (reordenar tareas, bonos y sanciones al instante) y auditable (corregir olvidos o errores de días pasados sin descalabros en la contabilidad familiar).

---

## 3. Principios Fundamentales No Negociables (Core Tenets)

### Tenet 1: Separación Estricta de Roles (Bifurcación Segura)
- El **Modo Niños** y el **Modo Padres** operan en universos de experiencia diferenciados.
- Ningún hijo puede acceder a funciones administrativas, creación de tareas, modificación de saldos o configuración de la app sin ingresar el **PIN maestro de 4 dígitos**.

### Tenet 2: Desacoplamiento entre Catálogo Maestro y Operativa Diaria
- El **Banco de Tareas Maestras** y las **Plantillas de Rutinas** residen en la Biblioteca Familiar como modelos reusables.
- Las **Asignaciones Diarias** (`todayAssignments` para el día activo y `calendarHistory` para días archivados) son instancias independientes y fechadas (`YYYY-MM-DD`). Modificar una tarea en el día de un niño no corrompe la plantilla maestra en la biblioteca, y viceversa.

### Tenet 3: Trazabilidad y Ledger Append-Only de Puntos
- El saldo de puntos de cada niño (`currentPoints` y `totalPointsEarned`) se proyecta de forma determinística a partir de un libro de transacciones (`transactions`, modelo híbrido: ledger como fuente de verdad + proyección materializada).
- Los puntos nunca se modifican sin un registro histórico (`task_reward`, `bonus`, `penalty`, `reward_redemption`, `refund_reversal`, `retroactive_adjustment`, `points_expiration`).
- Cualquier corrección retroactiva en el calendario genera un asiento contable compensatorio auditable, respetando el piso mínimo de `0` puntos (cero deuda retroactiva) y acreditando el esfuerzo en validaciones olvidadas (**Bono de Justicia**).

### Tenet 4: Guía Secuencial con Flexibilidad de Ejecución (Completitud No Lineal)
- La lista de tareas se presenta ordenada cronológicamente (`orderIndex`) como una guía visual estructurada orientada por los padres (1° Cama, 2° Desayuno, 3° Deberes, etc.).
- **Libertad y Autonomía de Marcado:** Los niños tienen total libertad para realizar y marcar sus tareas en cualquier orden que les resulte práctico durante el día. El sistema no impone bloqueos secuenciales estrictos; cualquier tarea pendiente puede ser marcada como realizada independientemente de su posición en la lista.

### Tenet 5: Privacidad Infantil y Ausencia Total de Publicidad
- Prohibición estricta de tracking comercial, anuncios publicitarios o patrones oscuros (*dark patterns*) orientados a la frustración infantil.
- Uso exclusivo de iconografía vectorial SVG limpia y libre de derechos (Lucide Icons para controles UI e ilustraciones SVG propias estilo *Kindred Play* en `src/assets/iconBank/` con claves cortas `svg:<id>` y soporte retrocompatible de emojis).

---

## 4. Límites de Alcance (In Scope vs. Out of Scope)

### ✅ Dentro del Alcance (In Scope):
- Inicio de sesión con cuenta de Google (Firebase Auth) y sincronización multidispositivo en tiempo real (Cloud Firestore, plan Spark).
- Invitación de segundo padre/tutor por correo de Google verificado y código/enlace único (`invites/{inviteCode}`).
- Onboarding inicial limpio con tareas, rutinas y premios vacíos (más alternativa local en dispositivo sin claves cloud).
- Selector de perfil familiar con acceso por PIN (solo PIN habilitado actualmente) para padres y acceso directo para niños.
- Dashboard parental 360° con métricas del día y accesos rápidos (1-tap).
- Ficha de control diario por hijo con reordenamiento secuencial interactivo y notas explicativas desplegables.
- Centro de aprobaciones dedicado para tareas enviadas y canjes de premios pendientes.
- Biblioteca maestra de tareas y constructor de rutinas con reutilización, orden secuencial y prevención inteligente de duplicados.
- Motor de programación temporal de 6 modalidades (`Hoy`, `Diaria`, `Lunes a Viernes`, `Días semanales fijos`, `Fecha puntual`, `Rango de fechas`).
- Calendario parental interactivo con mapa de calor y poder de corrección retroactiva (validar pasadas, revocar aprobaciones, reembolsar canjes).
- Tienda de premios con configuración de equivalencia en puntos y sistema de bloqueo temporal con temporizador.
- Calendario infantil gamificado de logros (solo lectura).
- Gestión multi-tutor y multi-hijo con configuración de reglas de puntos (acumulativo, diario, semanal).

### ❌ Fuera del Alcance (Out of Scope para v2.0 actual):
- Cuentas de Google individuales para niños con roles separados en servidor.
- Recuperación biométrica WebAuthn activa en UI (diferida temporalmente).
- Integración con pasarelas de pago bancarias o dinero real.
- Conexión con asistentes de voz externos (Alexa/Google Home).
- Chat de mensajería instantánea abierta entre dispositivos.

---

## 5. Arquitectura Propuesta, Alternativas y Límites (v2.0)

- **Arquitectura v2.0:** SPA/PWA React + Vite desplegada en Vercel (plan Hobby) con estado en `AppContext`, autenticación Google con Firebase Auth, persistencia y sincronización en tiempo real en Cloud Firestore (plan Spark, documento `families/{familyId}`, mapeo `users/{uid}` e invitaciones `invites/{inviteCode}`), caché local en `localStorage` y Service Worker propio (`public/sw.js` `kidstaskapp-v3`).
- **Límite de Confianza:** La autenticación Google y `firestore.rules` protegen el acceso a los datos del hogar en la nube entre familias (`memberUids`, `ownerUid` inmutable y correo verificado en invitaciones). Dentro del dispositivo ya autenticado, la barrera PIN de 4 dígitos protege el panel parental frente al uso infantil en UI (la validación del PIN sigue ocurriendo en cliente).
- **Nota de Escalabilidad:** Actualmente la familia se guarda en un solo documento Firestore (límite de 1 MiB); para uso familiar normal es suficiente a largo plazo. La migración de `transactions` y `calendarHistory` a subcolecciones queda como mejora futura.
