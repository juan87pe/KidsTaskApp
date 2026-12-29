# Atributos de Calidad y Requerimientos No Funcionales

> **Módulo:** `non-functional/quality-attributes`  
> **Áreas:** Rendimiento, PWA Offline, Sincronización Cloud, Usabilidad Táctil y Compatibilidad  
> **Última Actualización:** 2026-12-29  

---

## 1. Rendimiento y Métricas de Respuesta (SLOs)

- **Tiempo de Carga Inicial (First Contentful Paint):** $\le 1.2$ segundos en conexiones 4G estándar. *(Bundle separado mediante `manualChunks` en `vite.config.js`: `icon-bank` ~132 kB / gzip ~29 kB, `index` ~530 kB / gzip ~139 kB y `firebase` ~734 kB / gzip ~186 kB).*
- **Latencia de Respuesta al Toque (Touch Feedback):** $\le 50$ ms al pulsar botones táctiles *Chunky* o indicadores de tareas.
- **Animaciones y Efectos Visuales:** 60 FPS estables durante el lanzamiento de confeti (`canvas-confetti`) y transiciones de modales.

---

## 2. PWA, Caching Seguro y Sincronización Cloud (v2.0)

- **Persistencia Local + Sincronización en la Nube:** Todo cambio se refleja al instante en UI y `localStorage`, y se sincroniza con Cloud Firestore (`debounce` 150 ms) con protección contra rollbacks por *snapshots* anteriores (`canonicalStringify`, `isDirtyRef`, `pendingWritesRef`, `hasPendingWrites`).
- **Service Worker Propio (`public/sw.js` `kidstaskapp-v3`):**
  - Estrategia **network-first** para navegación (`/`, `/index.html`) para evitar que despliegues nuevos queden atrapados sirviendo hashes JS/CSS antiguos.
  - Estrategia *cache-first* para assets con hash solo si la respuesta real no es `text/html` (impide cachear fallbacks SPA).
  - Limpieza automática de cachés obsoletos en `activate` y uso de ícono propio `/icon.svg` en `manifest.webmanifest`.
- **Despliegue en Vercel (`vercel.json`):** Exclusión explícita de `/assets/`, `/sw.js`, `/manifest.webmanifest` e `/icon.svg` del rewrite SPA, y cabecera `Cache-Control: no-cache, no-store, must-revalidate` en `/` e `/index.html`.
- **Escalabilidad Firestore:** Un documento por familia (límite 1 MiB); suficiente para uso familiar normal. Migración futura de `transactions` y `calendarHistory` a subcolecciones si el volumen crece.

---

## 3. Ergonomía Táctil y Accesibilidad Infantil

- **Áreas de Toque Mínimas:** Todos los botones interactivos infantiles deben tener un área táctil mínima de $48 \times 48\text{ px}$ (idealmente $56\text{ px}$ en botones principales).
- **Contraste de Color:** Razón de contraste mínima de $4.5:1$ en todos los textos sobre fondos de color, cumpliendo con WCAG 2.1 AA.
- **Tipografía:** Tamaños de texto base legibles a distancia de brazo extendido (mínimo `16px` para texto infantil).
- **Convención de Fechas Visibles:** Toda fecha mostrada en la interfaz de usuario se formatea como **`DD-MM-AAAA`** en hora local (`src/utils/dateFormat.js`), manteniendo el estándar ISO `YYYY-MM-DD` internamente para claves, ordenamiento y contratos.
