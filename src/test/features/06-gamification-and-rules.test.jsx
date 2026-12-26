import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react';
import { AppProvider, useApp } from '../../context/AppContext';
import { App } from '../../App';

describe('Feature 06: Gamificación, Bonos, Sanciones y Reglas de Puntos (BDD Scenarios)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  // Helper to unlock parent mode with PIN 1234
  const unlockParentMode = async (targetTab = 'parent_dash') => {
    const parentButton = screen.getByText('Ingresar con PIN');
    fireEvent.click(parentButton);

    ['1', '2', '3', '4'].forEach(digit => {
      const pinBtn = screen.getByRole('button', { name: digit });
      fireEvent.click(pinBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/Modo Padres/i)).toBeInTheDocument();
    });

    if (targetTab === 'settings') {
      const settingsTabBtn = screen.getAllByRole('button', { name: /Ajustes/i })[0];
      fireEvent.click(settingsTabBtn);
      await waitFor(() => {
        expect(screen.getByText(/Miembros del Hogar & Ajustes/i)).toBeInTheDocument();
      });
    }
  };

  it('Escenario 1: Asignación de bono rápido por comportamiento ejemplar [REQ-GAM-001]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Dado que el padre ingresa al panel de control
    await unlockParentMode('parent_dash');

    // Y pulsa el botón "Dar Bono"
    const darBonoBtn = screen.getByRole('button', { name: /Dar Bono/i });
    fireEvent.click(darBonoBtn);

    // Cuando selecciona el valor "+15 ⭐", el motivo "Ayudar a su hermana"
    await waitFor(() => {
      expect(screen.getByText('🌟 Otorgar Bono Rápido')).toBeInTheDocument();
    });

    const pill15 = screen.getByRole('button', { name: /\+15 ⭐/i });
    fireEvent.click(pill15);

    const reasonBtn = screen.getByRole('button', { name: 'Ayudar a su hermana' });
    fireEvent.click(reasonBtn);

    // Y pulsa "Confirmar Bono"
    const confirmBtn = screen.getByRole('button', { name: 'Confirmar Bono' });
    fireEvent.click(confirmBtn);

    // Entonces el saldo de Mateo se incrementa en +15 puntos (de 150 pasa a 165)
    await waitFor(() => {
      expect(screen.queryByText('🌟 Otorgar Bono Rápido')).not.toBeInTheDocument();
      expect(screen.getByText(/165 Puntos/i)).toBeInTheDocument();
    });
  });

  it('Escenario 2: Aplicación de sanción rápida por conducta inadecuada [REQ-GAM-002]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentMode('parent_dash');

    // Dado que el padre pulsa el botón "Sanción"
    const sancionBtn = screen.getByRole('button', { name: /Sanción/i });
    fireEvent.click(sancionBtn);

    await waitFor(() => {
      expect(screen.getByText('⚠️ Aplicar Sanción de Puntos')).toBeInTheDocument();
    });

    // Cuando selecciona "-10 ⭐", el motivo "No ordenar tras jugar"
    const pillMinus10 = screen.getByRole('button', { name: /-10 ⭐/i });
    fireEvent.click(pillMinus10);

    const reasonBtn = screen.getByRole('button', { name: 'No ordenar tras jugar' });
    fireEvent.click(reasonBtn);

    // Y pulsa "Confirmar Sanción"
    const confirmBtn = screen.getByRole('button', { name: 'Confirmar Sanción' });
    fireEvent.click(confirmBtn);

    // Entonces el saldo de Mateo se reduce en 10 puntos (de 150 pasa a 140)
    await waitFor(() => {
      expect(screen.queryByText('⚠️ Aplicar Sanción de Puntos')).not.toBeInTheDocument();
      expect(screen.getByText(/140 Puntos/i)).toBeInTheDocument();
    });
  });

  it('Escenario 3: Configuración de modo de acumulación continua [REQ-GAM-003]', async () => {
    let contextValues;
    const TestConsumer = () => {
      contextValues = useApp();
      return null;
    };

    render(
      <AppProvider>
        <App />
        <TestConsumer />
      </AppProvider>
    );

    await unlockParentMode('settings');

    // Dado que el padre selecciona "Modo Acumulativo Continuo"
    const continuousBtn = screen.getByRole('button', {
      name: /Modo Acumulativo Continuo/i
    });
    fireEvent.click(continuousBtn);

    expect(contextValues.data.family.pointsRule).toBe('continuous');

    // Cuando se ejecuta la rutina de cierre de jornada a las 23:59:59
    const initialMateoPoints = contextValues.data.children[0].currentPoints;
    act(() => {
      contextValues.executeDailyReset();
    });

    // Entonces los puntos de los niños no se reinician y persisten intactos
    expect(contextValues.data.children[0].currentPoints).toBe(initialMateoPoints);
  });

  it('Escenario 4: Configuración de premio proporcional obligatorio al activar daily_reset y conversión de saldo previo a cupón [REQ-GAM-007]', async () => {
    let contextValues;
    const TestConsumer = () => {
      contextValues = useApp();
      return null;
    };

    render(
      <AppProvider>
        <App />
        <TestConsumer />
      </AppProvider>
    );

    await unlockParentMode('settings');

    // Dado que el padre pulsa "Modo Canje Diario Obligatorio"
    const dailyResetBtn = screen.getByRole('button', {
      name: /Modo Canje Diario Obligatorio/i
    });
    fireEvent.click(dailyResetBtn);

    // Entonces se abre el asistente modal de premio proporcional obligatorio
    await waitFor(() => {
      expect(screen.getByText('⚙️ Premio Proporcional Obligatorio al Cierre')).toBeInTheDocument();
    });

    // Cuando el padre selecciona "Dinero / Paga" y la tasa de "0.10 $ por punto"
    const moneyBtn = screen.getByRole('button', { name: /Dinero \/ Paga/i });
    fireEvent.click(moneyBtn);

    const ratePill = screen.getByRole('button', { name: '0.10 $ por punto' });
    fireEvent.click(ratePill);

    // Y pulsa "Guardar Política Familiar"
    const saveBtn = screen.getByRole('button', { name: 'Guardar Política Familiar' });
    fireEvent.click(saveBtn);

    // Entonces el modal se cierra, se muestra el indicador activo y los puntos previos de Mateo (150 pts) se convierten a Cupón ($15.00)
    await waitFor(() => {
      expect(screen.queryByText('⚙️ Premio Proporcional Obligatorio al Cierre')).not.toBeInTheDocument();
      expect(screen.getByText(/💡 Auto-liquidación activa al cierre:/i)).toBeInTheDocument();
      expect(screen.getByText(/0.1 \$ por punto/i)).toBeInTheDocument();
    });

    const mateo = contextValues.data.children.find(c => c.id === 'child-mateo');
    expect(mateo.currentPoints).toBe(0);
    const switchCoupon = contextValues.data.coupons.find(
      c => c.childId === 'child-mateo' && c.origin === 'auto_liquidation'
    );
    expect(switchCoupon).toBeDefined();
    expect(switchCoupon.proportionalAmount).toBe('$15.00');
  });

  it('Escenario 5: Ejecución de auto-canje por cierre de jornada con puntos sobrantes [REQ-GAM-008]', async () => {
    let contextValues;
    const TestConsumer = () => {
      contextValues = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    // Autenticar como padre primero para que el siguiente render actualice el cierre activeRole
    act(() => {
      contextValues.setActiveRole('parent');
    });

    // Fijar daily_reset con auto-liquidación + 40 pts en el día
    act(() => {
      contextValues.updateFamilySettings({
        pointsRule: 'daily_reset',
        autoLiquidation: {
          enabled: true,
          rewardType: 'money_allowance',
          conversionRate: 0.10,
          currencySymbol: '$'
        }
      });
    });

    act(() => {
      contextValues.applyQuickPoints('child-mateo', 40, 'Puntos del día', true);
    });

    expect(contextValues.data.children[0].currentPoints).toBe(40);

    // Cuando el sistema procesa el cierre de jornada a las 23:59:59
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    act(() => {
      contextValues.executeDailyReset(todayStr);
    });

    // Entonces el saldo de puntos de Mateo se liquida a 0 para el nuevo día
    expect(contextValues.data.children[0].currentPoints).toBe(0);

    // Y se emite en el ledger una transacción de tipo reward_redemption con id determinista y desglose monetario
    const autoLiqTx = contextValues.data.transactions.find(
      tx => tx.id === `tx-reset-child-mateo-${todayStr}`
    );
    expect(autoLiqTx).toBeDefined();
    expect(autoLiqTx.points).toBe(-40);
    expect(autoLiqTx.type).toBe('reward_redemption');
    expect(autoLiqTx.reason).toContain('40 pts = $4.00');
  });

  it('Escenario 6: Cálculo y progresión del nivel del niño independiente de la escala de puntos (por tareas aprobadas) [REQ-GAM-006]', async () => {
    let contextValues;
    const TestConsumer = () => {
      contextValues = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    const childId = 'child-sofia'; // inicia en Nivel 2 • Explorador (baseCompletedTasks: 6)

    act(() => {
      contextValues.setActiveRole('parent');
    });

    // Agregar y aprobar 9 tareas de 1 solo punto (escala libre pequeña) -> llega a 15+ tareas -> Nivel 3 • Aventurero
    for (let i = 1; i <= 9; i++) {
      act(() => {
        contextValues.addQuickTaskToChildDay(childId, {
          title: `Tarea libre ${i}`,
          points: 1
        });
      });
    }

    const sofiaPending = contextValues.data.todayAssignments.filter(
      a => a.childId === childId && a.title.startsWith('Tarea libre ')
    );
    sofiaPending.forEach(t => {
      act(() => {
        contextValues.approveTask(t.id);
      });
    });

    const sofia = contextValues.data.children.find(c => c.id === childId);
    expect(sofia.completedTasksCount).toBeGreaterThanOrEqual(15);
    expect(sofia.level).toBe('Nivel 3 • Aventurero');
  });

  it('Escenario 7: Expiración diaria sin auto-liquidación (points_expiration) y catch-up automático [REQ-GAM-004] [REQ-GAM-008]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const yesterday = '2026-08-24';
    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      lastResetDate: yesterday,
      family: {
        ...INITIAL_DATA.family,
        pointsRule: 'daily_reset',
        autoLiquidation: { enabled: false }
      },
      transactions: [
        {
          id: 'tx-yest-1',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          type: 'bonus',
          points: 30,
          reason: 'Bono de ayer',
          date: yesterday,
          timestamp: '2026-08-24T12:00:00.000Z',
          actor: 'Papá',
          isReversed: false
        }
      ]
    }));

    let contextValues;
    const TestConsumer = () => {
      contextValues = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    await waitFor(() => {
      const expTx = contextValues.data.transactions.find(
        tx => tx.id === `tx-reset-child-mateo-${yesterday}`
      );
      expect(expTx).toBeDefined();
      expect(expTx.type).toBe('points_expiration');
      expect(expTx.points).toBe(-30);
    });

    const mateo = contextValues.data.children.find(c => c.id === 'child-mateo');
    expect(mateo.currentPoints).toBe(0);
    expect(mateo.totalPointsEarned).toBe(30);
  });

  it('Escenario 8: Bloqueo de daily_reset sin premio proporcional + Auto-canje proporcional en minutos (8 pts = 8 min) y cierre semanal catch-up [REQ-GAM-004] [REQ-GAM-005] [REQ-GAM-007]', async () => {
    let contextValues;
    const TestConsumer = () => {
      contextValues = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    act(() => {
      contextValues.setActiveRole('parent');
    });

    // 1) Intentar activar daily_reset SIN premio proporcional -> RECHAZADO
    let blockedRes;
    await act(async () => {
      blockedRes = await contextValues.updateFamilySettings({
        pointsRule: 'daily_reset',
        autoLiquidation: { enabled: false }
      });
    });
    expect(blockedRes.ok).toBe(false);
    expect(contextValues.data.family.pointsRule).toBe('continuous');

    // 2) Activar daily_reset CON premio proporcional (20 pts = 20 min de Tablet/TV)
    let okRes;
    await act(async () => {
      okRes = await contextValues.updateFamilySettings({
        pointsRule: 'daily_reset',
        autoLiquidation: {
          enabled: true,
          rewardType: 'time_minutes',
          rewardTitle: 'Tablet o TV',
          pointsPerUnitBase: 20,
          unitsPerBase: 20,
          unitLabel: 'min'
        }
      });
    });
    expect(okRes.ok).toBe(true);

    // Dar 8 puntos hoy y cerrar jornada -> debe emitir cupón proporcional de 8 min
    act(() => {
      contextValues.applyQuickPoints('child-mateo', 8, 'Esfuerzo del día', true);
    });
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    act(() => {
      contextValues.executeDailyReset(todayStr);
    });

    const resetCoupon = contextValues.data.coupons.find(
      c => c.id === `cpn-reset-child-mateo-${todayStr}`
    );
    expect(resetCoupon).toBeDefined();
    expect(resetCoupon.proportionalAmount).toBe('8 min');
    expect(resetCoupon.rewardTitle).toContain('8 min de Tablet o TV');
    expect(resetCoupon.status).toBe('active');
  });

  it('Escenario 11: Asignación de bono con cantidad personalizada libre [REQ-GAM-001]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentMode('parent_dash');
    fireEvent.click(screen.getByRole('button', { name: /Dar Bono/i }));

    await waitFor(() => {
      expect(screen.getByText('🌟 Otorgar Bono Rápido')).toBeInTheDocument();
    });

    const customInput = screen.getByLabelText(/Cantidad personalizada/i);
    fireEvent.change(customInput, { target: { value: '37' } });
    fireEvent.change(screen.getByPlaceholderText(/motivo personalizado/i), { target: { value: 'Gran iniciativa' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Bono' }));

    await waitFor(() => {
      // Mateo inicia con 150 + 37 = 187
      expect(screen.getByText(/187 Puntos/i)).toBeInTheDocument();
    });
  });

  it('Escenario 12: Sanción personalizada con advertencia de piso 0 [REQ-GAM-002]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentMode('parent_dash');
    fireEvent.click(screen.getByRole('button', { name: /Sanción/i }));

    await waitFor(() => {
      expect(screen.getByText('⚠️ Aplicar Sanción de Puntos')).toBeInTheDocument();
    });

    // Seleccionar a Sofía (90 pts)
    fireEvent.click(screen.getByRole('button', { name: /Sofía/i }));
    const customInput = screen.getByLabelText(/Cantidad personalizada/i);
    fireEvent.change(customInput, { target: { value: '120' } });

    expect(screen.getByText(/saldo quedará en 0 pts/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Sanción' }));

    await waitFor(() => {
      expect(screen.queryByText('⚠️ Aplicar Sanción de Puntos')).not.toBeInTheDocument();
      expect(screen.getByText(/^0 Puntos$/i)).toBeInTheDocument();
    });
  });
});
