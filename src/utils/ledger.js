/**
 * Proyección determinística del ledger de transacciones (E-1, E-5).
 */

export function calculateLevelFromPoints(totalPointsEarned = 0) {
  if (totalPointsEarned >= 1000) return 'Nivel 5 • Leyenda Familiar';
  if (totalPointsEarned >= 500) return 'Nivel 4 • Campeón';
  if (totalPointsEarned >= 250) return 'Nivel 3 • Aventurero';
  if (totalPointsEarned >= 100) return 'Nivel 2 • Explorador';
  return 'Nivel 1 • Principiante';
}

const LEVEL_RANK = {
  'Nivel 1 • Principiante': 1,
  'Nivel 2 • Explorador': 2,
  'Nivel 3 • Aventurero': 3,
  'Nivel 4 • Campeón': 4,
  'Nivel 5 • Leyenda Familiar': 5,
};

export function getMaxLevel(previousLevel, computedLevel) {
  const prevRank = LEVEL_RANK[previousLevel] || 1;
  const nextRank = LEVEL_RANK[computedLevel] || 1;
  return nextRank >= prevRank ? computedLevel : previousLevel;
}

/**
 * Calcula la fecha (YYYY-MM-DD) de inicio del ciclo activo según pointsRule.
 */
export function getActiveCycleStartDate(todayStr, pointsRule) {
  if (pointsRule === 'daily_reset') {
    return todayStr;
  }
  if (pointsRule === 'weekly_reset') {
    const [y, m, d] = todayStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    // Lunes = 1 .. Domingo = 0 -> distancia desde lunes
    const day = dt.getDay();
    const diffToMonday = day === 0 ? 6 : day - 1;
    dt.setDate(dt.getDate() - diffToMonday);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  }
  return null; // continuous
}

/**
 * Proyecta currentPoints, totalPointsEarned y level de un niño a partir del ledger.
 * Aplica piso 0 secuencial por movimiento y aislamiento de ciclos cerrados.
 */
export function projectChildFromLedger(child, transactions, pointsRule, todayStr) {
  const childTxs = transactions.filter((tx) => tx.childId === child.id);
  const cycleStart = getActiveCycleStartDate(todayStr, pointsRule);

  let currentPoints = 0;
  let totalPointsEarned = 0;

  for (const tx of childTxs) {
    // Progreso histórico: suma tareas, bonos y ajustes retroactivos de tareas/bonos
    if (
      tx.type === 'task_reward' ||
      tx.type === 'bonus' ||
      (tx.type === 'retroactive_adjustment' && tx.affectsTotalEarned !== false)
    ) {
      totalPointsEarned = Math.max(0, totalPointsEarned + tx.points);
    }

    // Saldo operativo disponible: en continuous toma todas; en daily/weekly solo ciclo activo
    const inActiveWindow =
      pointsRule === 'continuous' || !cycleStart || tx.date >= cycleStart;

    if (inActiveWindow) {
      currentPoints = Math.max(0, currentPoints + tx.points);
    }
  }

  const computedLevel = calculateLevelFromPoints(totalPointsEarned);
  const level = getMaxLevel(child.level, computedLevel);

  return {
    ...child,
    currentPoints,
    totalPointsEarned,
    level,
  };
}
