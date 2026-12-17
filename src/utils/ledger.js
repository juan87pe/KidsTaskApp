/**
 * Proyección determinística del ledger de transacciones, niveles independientes de escala
 * y cálculo de premios proporcionales (v2.2).
 */

export function calculateLevelFromTasks(completedTasksCount = 0) {
  if (completedTasksCount >= 60) return 'Nivel 5 • Leyenda Familiar';
  if (completedTasksCount >= 30) return 'Nivel 4 • Campeón';
  if (completedTasksCount >= 15) return 'Nivel 3 • Aventurero';
  if (completedTasksCount >= 5) return 'Nivel 2 • Explorador';
  return 'Nivel 1 • Principiante';
}

// Alias legado conservado por compatibilidad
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
 * Determina si entre lastDateStr y todayStr se cruzó el límite de semana (domingo -> lunes).
 */
export function hasCrossedWeeklyCycle(lastDateStr, todayStr) {
  if (!lastDateStr || !todayStr || lastDateStr >= todayStr) return false;
  return (
    getActiveCycleStartDate(lastDateStr, 'weekly_reset') <
    getActiveCycleStartDate(todayStr, 'weekly_reset')
  );
}

/**
 * Valida que una configuración de premio proporcional sea válida para habilitar daily_reset / weekly_reset.
 */
export function isValidProportionalConfig(autoLiq) {
  if (!autoLiq || autoLiq.enabled !== true) return false;
  const type = autoLiq.rewardType;
  if (type !== 'time_minutes' && type !== 'money_allowance' && type !== 'proportional_unit') {
    return false;
  }
  const hasRatio = Number(autoLiq.pointsPerUnitBase) > 0 && Number(autoLiq.unitsPerBase) > 0;
  const hasRate = Number(autoLiq.conversionRate) > 0;
  if (!hasRatio && !hasRate) return false;
  if (type !== 'money_allowance' && !String(autoLiq.rewardTitle || autoLiq.customRewardTitle || '').trim()) {
    return false;
  }
  return true;
}

/**
 * Convierte puntos sobrantes en su equivalente proporcional legible (tiempo, dinero o unidad).
 */
export function computeProportionalReward(points, autoLiq) {
  if (!points || points <= 0 || !isValidProportionalConfig(autoLiq)) return null;
  const hasRatio = Number(autoLiq.pointsPerUnitBase) > 0 && Number(autoLiq.unitsPerBase) > 0;
  const rawUnits = hasRatio
    ? (points * Number(autoLiq.unitsPerBase)) / Number(autoLiq.pointsPerUnitBase)
    : points * Number(autoLiq.conversionRate);

  const type = autoLiq.rewardType;
  if (type === 'money_allowance') {
    const symbol = autoLiq.currencySymbol || '$';
    const amountStr = rawUnits.toFixed(2);
    const title = autoLiq.rewardTitle || 'Dinero / Paga';
    return {
      amount: Number(amountStr),
      formattedAmount: `${symbol}${amountStr}`,
      rewardTitle: `${title} (${symbol}${amountStr})`,
      baseTitle: title,
      iconSvg: '💵',
    };
  }

  if (type === 'time_minutes') {
    const mins = Math.max(1, Math.round(rawUnits));
    const unit = autoLiq.unitLabel || 'min';
    const title = autoLiq.rewardTitle || autoLiq.customRewardTitle || 'Tiempo de Tablet / TV';
    return {
      amount: mins,
      formattedAmount: `${mins} ${unit}`,
      rewardTitle: `${mins} ${unit} de ${title}`,
      baseTitle: title,
      iconSvg: '📱',
    };
  }

  const units = Math.max(1, Math.round(rawUnits));
  const unit = autoLiq.unitLabel || 'unidades';
  const title = autoLiq.rewardTitle || autoLiq.customRewardTitle || 'Premio proporcional';
  return {
    amount: units,
    formattedAmount: `${units} ${unit}`,
    rewardTitle: `${units} ${unit} de ${title}`,
    baseTitle: title,
    iconSvg: '🎟️',
  };
}

/**
 * Proyecta currentPoints, totalPointsEarned, completedTasksCount y level de un niño a partir del ledger.
 * Aplica piso 0 secuencial por movimiento y aislamiento de ciclos cerrados.
 */
export function projectChildFromLedger(child, transactions, pointsRule, todayStr) {
  const childTxs = transactions.filter((tx) => tx.childId === child.id);
  const cycleStart = getActiveCycleStartDate(todayStr, pointsRule);

  let currentPoints = 0;
  let totalPointsEarned = 0;
  let completedTasksCount = child.baseCompletedTasks || 0;

  for (const tx of childTxs) {
    // Progreso histórico de puntos (informativo)
    if (
      tx.type === 'task_reward' ||
      tx.type === 'bonus' ||
      (tx.type === 'retroactive_adjustment' && tx.affectsTotalEarned !== false)
    ) {
      totalPointsEarned = Math.max(0, totalPointsEarned + tx.points);
    }

    // Progreso por cantidad de tareas aprobadas (independiente de la escala libre de puntos)
    if (tx.type === 'task_reward' && !tx.isReversed) {
      completedTasksCount += 1;
    } else if (tx.type === 'retroactive_adjustment' && tx.taskCountDelta) {
      completedTasksCount = Math.max(0, completedTasksCount + tx.taskCountDelta);
    }

    // Saldo operativo disponible: en continuous toma todas; en daily/weekly solo ciclo activo
    const inActiveWindow =
      pointsRule === 'continuous' || !cycleStart || tx.date >= cycleStart;

    if (inActiveWindow) {
      currentPoints = Math.max(0, currentPoints + tx.points);
    }
  }

  const computedLevel = calculateLevelFromTasks(completedTasksCount);
  const level = getMaxLevel(child.level, computedLevel);

  return {
    ...child,
    currentPoints,
    totalPointsEarned,
    completedTasksCount,
    level,
  };
}
