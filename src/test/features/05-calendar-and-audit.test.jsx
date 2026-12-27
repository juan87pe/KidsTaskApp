import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react';
import { AppProvider, useApp } from '../../context/AppContext';
import { App } from '../../App';
import { formatDateDisplay } from '../../utils/dateFormat';
import { INITIAL_DATA } from '../../data/initialData';

describe('Feature 05: Calendario Histórico, Auditoría y Correcciones Retroactivas (BDD Scenarios)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  // Helper to unlock parent mode and navigate to Calendar tab
  const unlockParentCalendar = async () => {
    const parentButton = screen.getByText('Ingresar con PIN');
    fireEvent.click(parentButton);

    ['1', '2', '3', '4'].forEach(digit => {
      const pinBtn = screen.getByRole('button', { name: digit });
      fireEvent.click(pinBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/Modo Padres/i)).toBeInTheDocument();
    });

    const calendarTabBtn = screen.getAllByRole('button', { name: /Calendario/i })[0];
    fireEvent.click(calendarTabBtn);

    await waitFor(() => {
      expect(screen.getByText(/Calendario & Auditoría Retroactiva/i)).toBeInTheDocument();
    });
  };

  const selectDateInCalendar = async (dateStr) => {
    const input = screen.getByLabelText(/Seleccionar fecha/i);
    fireEvent.change(input, { target: { value: dateStr } });
    await waitFor(() => {
      expect(input).toHaveValue(dateStr);
    });
  };

  const expandMonthGrid = () => {
    const btn = screen.queryByRole('button', { name: /Ver mes/i });
    if (btn) fireEvent.click(btn);
  };

  const unlockAuditEdit = async () => {
    const unlockBtn = screen.getByRole('button', { name: /Habilitar Edición de Auditoría/i });
    fireEvent.click(unlockBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, habilitar edición/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, habilitar edición/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Bloquear Edición/i })).toBeInTheDocument();
    });
  };

  it('Escenario 1: Validación retroactiva de una tarea olvidada [REQ-CAL-003]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Dado que el padre ingresa a Calendario & Auditoría
    await unlockParentCalendar();

    // Y navega a la fecha "2026-08-24" donde Mateo tiene la tarea "Ordenar habitación" (+20) omitida
    await selectDateInCalendar('2026-08-24');

    await waitFor(() => {
      expect(screen.getByText('24-08-2026 (Mateo)')).toBeInTheDocument();
    });

    const taskTitle = screen.getByText('Ordenar habitación');
    const taskContainer = taskTitle.closest('div[class*="rounded-squircle-sm"]');
    expect(within(taskContainer).getByText('No realizada')).toBeInTheDocument();

    // Cuando el padre habilita edición de auditoría y pulsa "Validar como Realizada Ahora (+20)"
    await unlockAuditEdit();
    const validateBtn = within(taskContainer).getByRole('button', {
      name: /Validar como Realizada Ahora/i
    });
    fireEvent.click(validateBtn);

    // Entonces la tarea cambia su estado a aprobada y muestra la etiqueta "Modificado"
    await waitFor(() => {
      expect(within(taskContainer).getByText('Modificado')).toBeInTheDocument();
      expect(within(taskContainer).getByText(/Aprobado por/i)).toBeInTheDocument();
    });

    // Y el botón se transforma en la opción de revocar
    expect(
      within(taskContainer).getByRole('button', {
        name: /Modificar Validación \/ Desmarcar \(-20\)/i
      })
    ).toBeInTheDocument();

    // Y el balance neto del día se actualiza a +50 pts (era 30 + 20)
    expect(screen.getByText(/⭐ Balance Neto: \+50 pts/i)).toBeInTheDocument();
  });

  it('Escenario 2: Revocación de una tarea aprobada por error [REQ-CAL-004]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // Dado que en el día "2026-08-25" Mateo tiene la tarea "Hacer la cama" (+20) aprobada
    await selectDateInCalendar('2026-08-25');

    await waitFor(() => {
      expect(screen.getByText('25-08-2026 (Mateo)')).toBeInTheDocument();
    });

    const taskTitle = screen.getByText('Hacer la cama');
    const taskContainer = taskTitle.closest('div[class*="rounded-squircle-sm"]');
    expect(within(taskContainer).getByText(/Aprobado por/i)).toBeInTheDocument();

    // Cuando el padre habilita edición y pulsa "Modificar Validación / Desmarcar (-20)" se abre el modal de 4 opciones
    await unlockAuditEdit();
    const revokeBtn = within(taskContainer).getByRole('button', {
      name: /Modificar Validación \/ Desmarcar/i
    });
    fireEvent.click(revokeBtn);

    await waitFor(() => {
      expect(screen.getByText(/Reportar Tarea Mal Realizada o Incompleta/i)).toBeInTheDocument();
    });

    // Selecciona "Solo registro histórico (Sin penalización)" y confirma
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Registro/i }));

    // Entonces la tarea queda registrada como "Mal realizada / Incompleta" y modificada
    await waitFor(() => {
      expect(within(taskContainer).getByText('Mal realizada / Incompleta')).toBeInTheDocument();
      expect(within(taskContainer).getByText('Modificado')).toBeInTheDocument();
    });

    // Y el balance neto del día disminuye en 20 pts (de 60 pasa a 40 pts)
    expect(screen.getByText(/⭐ Balance Neto: \+40 pts/i)).toBeInTheDocument();
  });

  it('Escenario 3: Anulación y reembolso inmediato de un canje de premio [REQ-CAL-005]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // Dado que el día "2026-08-24" Mateo canjeó "30 mins de Consola" (100 pts)
    await selectDateInCalendar('2026-08-24');

    await waitFor(() => {
      expect(screen.getByText(/30 mins de Consola/i)).toBeInTheDocument();
    });

    // Cuando el padre habilita edición, pulsa "Anular y Reembolsar Canje (+100)" y confirma en el modal
    await unlockAuditEdit();
    const refundBtn = screen.getByRole('button', {
      name: /Anular y Reembolsar Canje \(\+100\)/i
    });
    fireEvent.click(refundBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, reembolsar canje/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, reembolsar canje/i }));

    // Entonces el canje se marca como reembolsado y desaparece el botón de reembolso
    await waitFor(() => {
      expect(
        screen.getByText(/↩️ Reembolsado \(\+100 pts devueltos\)/i)
      ).toBeInTheDocument();
    });
    expect(
      screen.queryByRole('button', { name: /Anular y Reembolsar Canje/i })
    ).not.toBeInTheDocument();
  });

  it('Escenario 4: Modo solo lectura en calendario del niño (Hoy por defecto, Ver mes desplegable y sin bloque de premios) [REQ-CAL-007]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const { getLocalDateFromIso, shiftDateStr, formatDateDisplay } = await import('../../utils/dateFormat');
    const todayStr = getLocalDateFromIso(new Date().toISOString());
    const yesterdayStr = shiftDateStr(todayStr, -1);

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      lastResetDate: todayStr,
      todayAssignments: [
        {
          id: 'assign-kid-today-1',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          title: 'Ordenar mi mochila hoy',
          points: 20,
          orderIndex: 1,
          status: 'approved',
          date: todayStr,
          approvalMode: 'kid_request'
        }
      ],
      calendarHistory: {
        ...INITIAL_DATA.calendarHistory,
        [yesterdayStr]: {
          'child-mateo': {
            status: 'full',
            netPoints: 30,
            penalties: 0,
            tasks: [
              { id: 't-yest-1', title: 'Lectura de ayer', points: 30, status: 'approved' }
            ],
            redemptions: [
              { id: 'red-yest-1', rewardTitle: 'Helado de chocolate', pointsCost: 20, redeemedAt: '18:00' }
            ]
          }
        }
      }
    }));

    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Dado que el niño "Mateo" ingresa a la aplicación
    const mateoBtn = screen.getByText('Mateo');
    fireEvent.click(mateoBtn);

    await waitFor(() => {
      expect(screen.getByText(/¡Hola, Mateo!/i)).toBeInTheDocument();
    });

    // Cuando pulsa la pestaña "Logros 🌟"
    const achievementsTab = screen.getByRole('button', { name: /Logros/i });
    fireEvent.click(achievementsTab);

    // Entonces abre por defecto en HOY mostrando las tareas vivas del día actual
    await waitFor(() => {
      expect(screen.getByText('Mi Calendario de Logros')).toBeInTheDocument();
      expect(screen.getByText(/Registro del Día • Hoy/i)).toBeInTheDocument();
      expect(screen.getByText('Ordenar mi mochila hoy')).toBeInTheDocument();
      expect(screen.getByText(/\+20 Ganados/i)).toBeInTheDocument();
    });

    // El calendario mensual aparece colapsado por defecto y Día siguiente está deshabilitado
    const toggleMonthBtn = screen.getByRole('button', { name: /Ver mes/i });
    expect(toggleMonthBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: /Día siguiente/i })).toBeDisabled();

    // Al pulsar "Ver mes" se despliega el mes real (no hardcodeado) con mini-leyenda
    fireEvent.click(toggleMonthBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Ocultar mes/i })).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText(/⭐ Completo/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Mes siguiente/i })).toBeDisabled();
      expect(screen.getByRole('button', { name: formatDateDisplay(yesterdayStr) })).toBeInTheDocument();
    });

    // Navegar al día anterior desde el calendario mensual muestra sus tareas y oculta "Premios disfrutados"
    fireEvent.click(screen.getByRole('button', { name: formatDateDisplay(yesterdayStr) }));
    await waitFor(() => {
      expect(screen.getByText('Lectura de ayer')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Hoy$/i })).toBeInTheDocument();
    });
    expect(screen.queryByText(/Premios disfrutados/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Helado de chocolate')).not.toBeInTheDocument();

    // Y la interfaz no presenta botones para validar, revocar o alterar saldos
    expect(
      screen.queryByRole('button', { name: /Validar como Realizada Ahora/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Modificar Validación/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Anular y Reembolsar/i })
    ).not.toBeInTheDocument();

    // Volver a HOY con el botón rápido
    fireEvent.click(screen.getByRole('button', { name: /^Hoy$/i }));
    await waitFor(() => {
      expect(screen.getByText('Ordenar mi mochila hoy')).toBeInTheDocument();
    });
  });

  it('Escenario 5: Conmutación de niños y navegación de mapa de calor [REQ-CAL-001] [REQ-CAL-002]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // Seleccionamos 2026-08-25 para verificar Mateo
    await selectDateInCalendar('2026-08-25');
    expect(screen.getByText(/25-08-2026 \(Mateo\)/i)).toBeInTheDocument();

    // Conmutamos a Sofía en las píldoras de hijos
    const sofiaPill = screen.getByRole('button', { name: /Sofía/i });
    fireEvent.click(sofiaPill);

    // Entonces la vista de auditoría se actualiza para Sofía
    await waitFor(() => {
      expect(screen.getByText(/25-08-2026 \(Sofía\)/i)).toBeInTheDocument();
    });

    // Y se muestran las tareas de Sofía para esa fecha (ej: "Guardar peluches")
    expect(screen.getByText('Guardar peluches')).toBeInTheDocument();
  });

  it('Escenario 6: Segregación y anulación de sanción disciplinaria en historial [REQ-CAL-008]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // Dado que navegamos a la fecha "2026-08-23" de Mateo
    await selectDateInCalendar('2026-08-23');

    await waitFor(() => {
      expect(screen.getByText('23-08-2026 (Mateo)')).toBeInTheDocument();
    });

    // Entonces la sanción NO aparece listada dentro de las tareas ordinarias
    expect(screen.queryByText(/Validar como Realizada Ahora \(\+-10\)/i)).not.toBeInTheDocument();

    // Y aparece en la sección dedicada de sanciones disciplinarias
    expect(screen.getByText('Sanciones Disciplinarias en esta Fecha:')).toBeInTheDocument();
    expect(screen.getByText(/Discusión por control remoto/i)).toBeInTheDocument();

    // Cuando el padre habilita edición, pulsa "Anular Sanción (+10)" y confirma en el modal
    await unlockAuditEdit();
    const revertBtn = screen.getByRole('button', { name: /Anular Sanción \(\+10\)/i });
    fireEvent.click(revertBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, anular sanción/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, anular sanción/i }));

    // Entonces la sanción se marca como anulada con puntos devueltos
    await waitFor(() => {
      expect(screen.getByText(/↩️ Sanción Anulada \(\+10 pts devueltos\)/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Anular Sanción \(\+10\)/i })).not.toBeInTheDocument();

    // Y el balance neto del día se actualiza a +20 pts (era 10 + 10)
    expect(screen.getByText(/⭐ Balance Neto: \+20 pts/i)).toBeInTheDocument();
  });

  it('Escenario 7: Mapa de calor de 4 colores y navegación mensual [REQ-CAL-001]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // El mapa mensual inicia colapsado; lo desplegamos con "Ver mes" en agosto 2026
    await selectDateInCalendar('2026-08-25');
    expandMonthGrid();

    // Agosto 2026 tiene datos semilla de 4 estados: 25=full (🟢), 24=partial (🟡), 23=missed (🔴), 22=empty (⚪)
    expect(screen.getByTestId('cal-day-2026-08-25')).toHaveTextContent('🟢');
    expect(screen.getByTestId('cal-day-2026-08-24')).toHaveTextContent('🟡');
    expect(screen.getByTestId('cal-day-2026-08-23')).toHaveTextContent('🔴');
    expect(screen.getByTestId('cal-day-2026-08-22')).toHaveTextContent('⚪');

    const nextMonthBtn = screen.getByRole('button', { name: /Mes siguiente/i });
    fireEvent.click(nextMonthBtn);
    await waitFor(() => {
      expect(screen.getByTestId('cal-day-2026-09-01')).toBeInTheDocument();
    });

    const prevMonthBtn = screen.getByRole('button', { name: /Mes anterior/i });
    fireEvent.click(prevMonthBtn);
    await waitFor(() => {
      expect(screen.getByTestId('cal-day-2026-08-25')).toBeInTheDocument();
    });
  });

  it('Escenario 8: Opción B2 (Bono de Justicia) y Caso A (Aislamiento de ciclo cerrado) [REQ-CAL-003] [REQ-CAL-004]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      family: {
        ...INITIAL_DATA.family,
        pointsRule: 'daily_reset'
      },
      lastResetDate: todayStr,
      transactions: [
        {
          id: 'tx-today-seed',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          type: 'task_reward',
          points: 20,
          reason: 'Tarea de hoy',
          date: todayStr,
          timestamp: new Date().toISOString(),
          actor: 'Papá',
          isReversed: false
        },
        {
          id: 'tx-hist-seed',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          type: 'task_reward',
          points: 230,
          reason: 'Histórico acumulado',
          date: '2026-08-25',
          timestamp: '2026-08-25T10:00:00.000Z',
          actor: 'Papá',
          isReversed: false
        }
      ],
      calendarHistory: {
        ...INITIAL_DATA.calendarHistory,
        '2026-08-24': {
          ...INITIAL_DATA.calendarHistory['2026-08-24'],
          'child-mateo': {
            ...INITIAL_DATA.calendarHistory['2026-08-24']['child-mateo'],
            isClosed: true
          }
        },
        '2026-08-25': {
          ...INITIAL_DATA.calendarHistory['2026-08-25'],
          'child-mateo': {
            ...INITIAL_DATA.calendarHistory['2026-08-25']['child-mateo'],
            isClosed: true
          }
        }
      }
    }));

    let appContextValue;
    const TestInspector = () => {
      appContextValue = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestInspector />
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // Estado inicial: currentPoints = 20 (ciclo diario de hoy), totalPointsEarned = 250, level = Nivel 3
    expect(appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints).toBe(20);
    expect(appContextValue.data.children.find(c => c.id === 'child-mateo').totalPointsEarned).toBe(250);

    // 1) Caso A: Revocar tarea en ciclo cerrado (2026-08-25) eligiendo "Solo registro histórico" NO toca currentPoints de hoy ni degrada el nivel
    await selectDateInCalendar('2026-08-25');
    await waitFor(() => {
      expect(screen.getByText('25-08-2026 (Mateo)')).toBeInTheDocument();
    });
    await unlockAuditEdit();
    const bedContainer = screen.getByText('Hacer la cama').closest('div[class*="rounded-squircle-sm"]');
    fireEvent.click(within(bedContainer).getByRole('button', { name: /Modificar Validación \/ Desmarcar/i }));
    await waitFor(() => {
      expect(screen.getByText(/Reportar Tarea Mal Realizada o Incompleta/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Registro/i }));

    await waitFor(() => {
      const mateo = appContextValue.data.children.find(c => c.id === 'child-mateo');
      expect(mateo.currentPoints).toBe(20); // Hoy intacto!
      expect(mateo.totalPointsEarned).toBe(230); // Histórico ajustado (-20)
      expect(mateo.level).toBe('Nivel 3 • Aventurero'); // Nunca se degrada el nivel
    });

    // 2) Opción B2: Validar tarea olvidada en ciclo cerrado (2026-08-24) SÍ emite Bono de Justicia hoy
    await selectDateInCalendar('2026-08-24');
    await waitFor(() => {
      expect(screen.getByText('24-08-2026 (Mateo)')).toBeInTheDocument();
    });
    await unlockAuditEdit();
    const roomContainer = screen.getByText('Ordenar habitación').closest('div[class*="rounded-squircle-sm"]');
    fireEvent.click(within(roomContainer).getByRole('button', { name: /Validar como Realizada Ahora/i }));

    await waitFor(() => {
      const mateo = appContextValue.data.children.find(c => c.id === 'child-mateo');
      expect(mateo.currentPoints).toBe(40); // 20 + 20 Bono de Justicia hoy!
      expect(mateo.totalPointsEarned).toBe(250); // 230 + 20
      const justiceTx = appContextValue.data.transactions.find(
        tx => tx.type === 'retroactive_adjustment' && tx.date === todayStr && tx.points === 20
      );
      expect(justiceTx).toBeDefined();
    });
  });

  it('Escenario 9: Revocación unificada en 4 opciones (Reparación elegible, Eliminar Cupón, Descuento con guarda cero negativo) [REQ-CAL-004]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      family: {
        ...INITIAL_DATA.family,
        pointsRule: 'daily_reset',
        autoLiquidation: {
          enabled: true,
          rewardType: 'time_minutes',
          rewardTitle: 'Tablet o TV',
          pointsPerUnitBase: 20,
          unitsPerBase: 20,
          unitLabel: 'min',
          conversionRate: 1
        }
      },
      lastResetDate: todayStr,
      transactions: [
        {
          id: 'tx-today-5',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          type: 'task_reward',
          points: 5,
          reason: 'Tarea pequeña de hoy',
          date: todayStr,
          timestamp: new Date().toISOString(),
          actor: 'Papá',
          isReversed: false
        }
      ],
      coupons: [
        {
          id: 'cpn-test-active',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-1',
          rewardTitle: '30 mins de Consola',
          iconSvg: '🎮',
          origin: 'redemption',
          pointsSpent: 100,
          status: 'active',
          issuedAt: new Date().toISOString(),
          issuedDate: '2026-08-25',
          issuedBy: 'Papá'
        }
      ]
    }));

    let appContextValue;
    const TestInspector = () => {
      appContextValue = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestInspector />
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // 1) Intentar descontar 20 pts cuando hoy solo tiene 5 pts -> BLOQUEADO (cero saldo negativo)
    const failDeduct = appContextValue.revokeApprovedTask({
      scope: 'history',
      dateStr: '2026-08-25',
      childId: 'child-mateo',
      taskId: 'hist-1', // 20 pts
      resolution: 'deduct_points'
    });
    expect(failDeduct.ok).toBe(false);
    expect(failDeduct.error).toMatch(/saldo negativo/i);

    // 2) Elegir Opción 1: Tarea de Reparación eligiendo OTRA tarea diferente (0 pts, obligatoria)
    let repairRes;
    act(() => {
      repairRes = appContextValue.revokeApprovedTask({
        scope: 'history',
        dateStr: '2026-08-25',
        childId: 'child-mateo',
        taskId: 'hist-1',
        resolution: 'repair_task',
        repairTaskTitle: 'Limpiar estante de libros'
      });
    });
    expect(repairRes.ok).toBe(true);

    await waitFor(() => {
      const repairTask = appContextValue.data.todayAssignments.find(
        t => t.isRepairTask && t.title === 'Limpiar estante de libros'
      );
      expect(repairTask).toBeDefined();
      expect(repairTask.points).toBe(0);
      expect(repairTask.isMandatory).toBe(true);

      const histTask = appContextValue.data.calendarHistory['2026-08-25']['child-mateo'].tasks.find(t => t.id === 'hist-1');
      expect(histTask.status).toBe('incomplete_revoked');
      expect(histTask.resolutionType).toBe('repair_task');
    });

    // 3) Elegir Opción 2: Eliminar cupón aún no utilizado sobre otra tarea aprobada ('hist-2' 10 pts)
    let revokeCpnRes;
    act(() => {
      revokeCpnRes = appContextValue.revokeApprovedTask({
        scope: 'history',
        dateStr: '2026-08-25',
        childId: 'child-mateo',
        taskId: 'hist-2',
        resolution: 'revoke_coupon',
        couponIdToRevoke: 'cpn-test-active'
      });
    });
    expect(revokeCpnRes.ok).toBe(true);

    await waitFor(() => {
      const cpn = appContextValue.data.coupons.find(c => c.id === 'cpn-test-active');
      expect(cpn.status).toBe('revoked');
      const histTask2 = appContextValue.data.calendarHistory['2026-08-25']['child-mateo'].tasks.find(t => t.id === 'hist-2');
      expect(histTask2.status).toBe('incomplete_revoked');
      expect(histTask2.resolutionType).toBe('revoke_coupon');
    });
  });

  it('Escenario 10: Botón Ir a Hoy muestra tareas vivas del día actual y permite navegar a fechas futuras para preprogramar tareas [REQ-CAL-001] [REQ-CAL-009]', async () => {
    let appContextValue;
    const TestInspector = () => {
      appContextValue = useApp();
      return null;
    };

    const formatLocalDate = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const now = new Date();
    const todayStr = formatLocalDate(now);
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tomorrowStr = formatLocalDate(tomorrow);

    render(
      <AppProvider>
        <TestInspector />
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // 1) Abre por defecto en Hoy y el botón "Hoy" mantiene la jornada viva actual
    fireEvent.click(screen.getByRole('button', { name: /📍 Hoy/i }));

    await waitFor(() => {
      expect(screen.getByText(/Jornada Actual \(Hoy\)/i)).toBeInTheDocument();
      expect(screen.getByText(`${formatDateDisplay(todayStr)} (Mateo)`)).toBeInTheDocument();
    });

    // 2) Expandir mapa del mes y navegar al día siguiente (cambiando de mes si cruza fin de mes)
    expandMonthGrid();
    if (tomorrow.getMonth() !== now.getMonth()) {
      fireEvent.click(screen.getByRole('button', { name: /Mes siguiente/i }));
    }

    await waitFor(() => {
      expect(screen.getByTestId(`cal-day-${tomorrowStr}`)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId(`cal-day-${tomorrowStr}`));

    await waitFor(() => {
      expect(screen.getByText(/Programación de Día Futuro/i)).toBeInTheDocument();
      expect(screen.getByText(`${formatDateDisplay(tomorrowStr)} (Mateo)`)).toBeInTheDocument();
      expect(screen.getByText(/Tareas Recurrentes Previstas/i)).toBeInTheDocument();
    });

    // 3) Preprogramar una tarea puntual mediante QuickTaskModal
    fireEvent.click(screen.getByRole('button', { name: /^Programar Tarea$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Programar Tarea para Mateo/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByPlaceholderText(/Llevar la basura/i), {
      target: { value: 'Preparar disfraz del cole' }
    });
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`Programar para ${formatDateDisplay(tomorrowStr)}`, 'i') }));

    await waitFor(() => {
      expect(screen.getByText('Preparar disfraz del cole')).toBeInTheDocument();
      expect(screen.getByTestId(`cal-day-${tomorrowStr}`)).toHaveTextContent('1 prog.');
    });

    // 4) Preprogramar también desde Biblioteca sin alterar reglas recurrentes
    fireEvent.click(screen.getByRole('button', { name: /Desde Biblioteca/i }));
    await waitFor(() => {
      expect(screen.getByText(/Elige una tarea de la Biblioteca/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Regar las plantas/i }));

    await waitFor(() => {
      expect(screen.getByTestId(`cal-day-${tomorrowStr}`)).toHaveTextContent('2 prog.');
    });

    // 5) Quitar una tarea preprogramada (confirmando en modal)
    fireEvent.click(screen.getByRole('button', { name: /Quitar tarea programada Regar las plantas/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, quitar tarea/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, quitar tarea/i }));
    await waitFor(() => {
      expect(screen.getByTestId(`cal-day-${tomorrowStr}`)).toHaveTextContent('1 prog.');
    });

    // 6) Verificar guarda contra fechas pasadas
    const pastRes = appContextValue.scheduleTaskForDate('child-mateo', '2026-08-20', {
      title: 'No permitida',
      points: 10
    });
    expect(pastRes.ok).toBe(false);
  });

  it('Escenario 11: Materialización automática de tareas preprogramadas en executeDailyReset [REQ-CAL-009]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    let appContextValue;
    const TestInspector = () => {
      appContextValue = useApp();
      return null;
    };

    const formatLocalDate = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const now = new Date();
    const todayStr = formatLocalDate(now);
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayStr = formatLocalDate(yesterday);

    // Sembrar una tarea preprogramada para todayStr con lastResetDate = yesterdayStr
    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      lastResetDate: yesterdayStr,
      scheduledTasks: [
        {
          id: 'sch-test-cartulina',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          date: todayStr,
          masterTaskId: null,
          title: 'Llevar cartulina escolar',
          points: 25,
          isMandatory: true,
          approvalMode: 'kid_request',
          iconSvg: '🎨',
          note: 'Color azul'
        }
      ]
    }));

    render(
      <AppProvider>
        <TestInspector />
      </AppProvider>
    );

    // El catch-up automático al montar (executeDailyReset) debe materializar la tarea en todayAssignments
    await waitFor(() => {
      const materialized = appContextValue.data.todayAssignments.find(
        a => a.childId === 'child-mateo' && a.title === 'Llevar cartulina escolar'
      );
      expect(materialized).toBeDefined();
      expect(materialized.points).toBe(25);
      expect(materialized.isMandatory).toBe(true);
      expect(materialized.date).toBe(todayStr);
      // Debe limpiarse de scheduledTasks para no duplicar
      expect(
        appContextValue.data.scheduledTasks.some(st => st.id === 'sch-test-cartulina')
      ).toBe(false);
    });
  });

  it('Escenario 12: Historial de Sucesos unificado por niño dentro de Calendario con filtros [REQ-CAL-010]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const nowIso = new Date().toISOString();
    const todayStr = nowIso.slice(0, 10);

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      coupons: [
        {
          id: 'cpn-hist-1',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-1',
          rewardTitle: '30 mins de Consola',
          iconSvg: '🎮',
          origin: 'parent_gift',
          pointsSpent: 0,
          status: 'used',
          issuedAt: nowIso,
          issuedDate: todayStr,
          issuedBy: 'Papá (Juan)',
          usedAt: nowIso,
          usedBy: 'Mamá (Elena)'
        }
      ]
    }));

    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // Cambiar a la pestaña "📜 Historial de Sucesos"
    fireEvent.click(screen.getByRole('button', { name: /Historial de Sucesos/i }));

    await waitFor(() => {
      expect(screen.getByText(/Línea de Tiempo Unificada/i)).toBeInTheDocument();
      expect(screen.getByText(/Cupón emitido: 30 mins de Consola/i)).toBeInTheDocument();
      expect(screen.getByText(/Cupón utilizado: 30 mins de Consola/i)).toBeInTheDocument();
    });

    // Filtrar solo "Cupones"
    fireEvent.click(screen.getByRole('button', { name: /^Cupones$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Cupón utilizado: 30 mins de Consola/i)).toBeInTheDocument();
      expect(screen.queryByText('Hacer la cama')).not.toBeInTheDocument();
    });
  });

  it('Escenario 13: Fecha actual y salto directo desde tareas faltantes de Inicio 360° al día exacto en Calendario [REQ-CAL-011]', async () => {
    const seeded = JSON.parse(JSON.stringify(INITIAL_DATA));
    seeded.calendarHistory['2026-07-15'] = {
      'child-sofia': {
        status: 'missed',
        netPoints: 0,
        penalties: 0,
        tasks: [
          { id: 'miss-sof-1', title: 'Ordenar escritorio', points: 15, status: 'missed' }
        ],
        bonuses: [],
        penaltiesList: [],
        redemptions: []
      }
    };
    seeded.calendarHistory['2026-07-16'] = {
      'child-mateo': {
        status: 'partial',
        netPoints: 0,
        penalties: 0,
        tasks: [
          { id: 'unrev-mat-1', title: 'Leer cuento', points: 10, status: 'unreviewed', completedAt: '20:00' }
        ],
        bonuses: [],
        penaltiesList: [],
        redemptions: []
      }
    };
    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify(seeded));

    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Entrar a Inicio 360°
    fireEvent.click(screen.getByText('Ingresar con PIN'));
    ['1', '2', '3', '4'].forEach(d => fireEvent.click(screen.getByRole('button', { name: d })));
    await waitFor(() => {
      expect(screen.getByText(/Auditoría & Calendario Histórico/i)).toBeInTheDocument();
    });

    // Fecha actual visible en el encabezado
    expect(screen.getByTestId('parent-current-date')).toBeInTheDocument();

    // Tareas faltantes mostradas con etiqueta corta
    const missedBtn = screen.getByRole('button', { name: /Ordenar escritorio/i });
    expect(within(missedBtn).getByText('No realizada')).toBeInTheDocument();
    const unrevBtn = screen.getByRole('button', { name: /Leer cuento/i });
    expect(within(unrevBtn).getByText('Sin revisar')).toBeInTheDocument();

    // Al pulsar "Ordenar escritorio" debe saltar a Calendario en 2026-07-15 para Sofía
    fireEvent.click(missedBtn);
    await waitFor(() => {
      expect(screen.getByText(/15-07-2026 \(Sofía\)/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Seleccionar fecha/i)).toHaveValue('2026-07-15');
      expect(screen.getByText('Ordenar escritorio')).toBeInTheDocument();
    });
  });

  it('Escenario 14: Candado de edición en auditoría de días pasados y toast Deshacer en reembolso / anulación [REQ-CAL-005] [REQ-CAL-006] [REQ-CAL-012]', async () => {
    let appContextValue;
    const TestInspector = () => {
      appContextValue = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestInspector />
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // Navegar a 2026-08-24 (Mateo): botones deshabilitados por defecto
    await selectDateInCalendar('2026-08-24');
    await waitFor(() => {
      expect(screen.getByText('24-08-2026 (Mateo)')).toBeInTheDocument();
    });

    const refundBtnLocked = screen.getByRole('button', { name: /Anular y Reembolsar Canje \(\+100\)/i });
    const validateBtnLocked = screen.getByRole('button', { name: /Validar como Realizada Ahora/i });
    expect(refundBtnLocked).toBeDisabled();
    expect(validateBtnLocked).toBeDisabled();

    // Habilitar edición con confirmación
    await unlockAuditEdit();
    expect(screen.getByRole('button', { name: /Anular y Reembolsar Canje \(\+100\)/i })).not.toBeDisabled();

    // Reembolsar canje y pulsar "Deshacer" en el toast
    const beforePoints = appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints;
    const beforeTxCount = appContextValue.data.transactions.length;
    fireEvent.click(screen.getByRole('button', { name: /Anular y Reembolsar Canje \(\+100\)/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, reembolsar canje/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, reembolsar canje/i }));

    await waitFor(() => {
      expect(screen.getByText(/↩️ Reembolsado \(\+100 pts devueltos\)/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Deshacer/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Deshacer/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Anular y Reembolsar Canje \(\+100\)/i })).toBeInTheDocument();
      expect(appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints).toBe(beforePoints);
      // Append-only: el historial nunca perdió transacciones (agregó reembolso + asiento compensatorio)
      expect(appContextValue.data.transactions.length).toBeGreaterThan(beforeTxCount);
    });

    // Al cambiar de fecha (2026-08-23), vuelve a bloquearse automáticamente
    await selectDateInCalendar('2026-08-23');
    await waitFor(() => {
      expect(screen.getByText('23-08-2026 (Mateo)')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Habilitar Edición de Auditoría/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Anular Sanción \(\+10\)/i })).toBeDisabled();

    // Habilitar edición, anular sanción y deshacer desde el toast
    await unlockAuditEdit();
    fireEvent.click(screen.getByRole('button', { name: /Anular Sanción \(\+10\)/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, anular sanción/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, anular sanción/i }));

    await waitFor(() => {
      expect(screen.getByText(/↩️ Sanción Anulada \(\+10 pts devueltos\)/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Deshacer/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Deshacer/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Anular Sanción \(\+10\)/i })).toBeInTheDocument();
      expect(screen.getByText(/⭐ Balance Neto: \+10 pts/i)).toBeInTheDocument();
    });
  });

  it('Escenario 15: Opción "Fue aprobada por error" en días pasados devuelve a no realizada sin marcar mal realizada [REQ-CAL-004]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentCalendar();

    // 2026-08-25 Mateo tiene "Hacer la cama" aprobada
    await selectDateInCalendar('2026-08-25');
    await waitFor(() => {
      expect(screen.getByText('25-08-2026 (Mateo)')).toBeInTheDocument();
    });

    await unlockAuditEdit();
    const bedRow = screen.getByText('Hacer la cama').closest('div[class*="rounded-squircle-sm"]');
    fireEvent.click(within(bedRow).getByRole('button', { name: /Modificar Validación \/ Desmarcar/i }));

    await waitFor(() => {
      expect(screen.getByText(/Modificar Tarea Aprobada/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Fue aprobada por error/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Deshacer Aprobación/i }));

    await waitFor(() => {
      expect(within(bedRow).getByText('No realizada (aprobación deshecha)')).toBeInTheDocument();
      expect(within(bedRow).queryByText('Mal realizada / Incompleta')).not.toBeInTheDocument();
    });
  });

  it('Escenario 16: Cupones Activos en Inicio 360°, Ajustes en encabezado azul e Historial filtrado solo por fecha [REQ-CAL-010] [REQ-CAL-011]', async () => {
    const seeded = JSON.parse(JSON.stringify(INITIAL_DATA));
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const nowIso = now.toISOString();
    seeded.coupons = Array.from({ length: 6 }, (_, i) => ({
      id: `cpn-act-${i + 1}`,
      familyId: 'fam-rodriguez',
      childId: 'child-mateo',
      rewardId: 'rew-1',
      rewardTitle: `Cupón Activo ${i + 1}`,
      iconSvg: '🎟️',
      origin: 'parent_gift',
      pointsSpent: 0,
      status: 'active',
      issuedAt: nowIso,
      issuedDate: i === 0 ? '2026-08-20' : todayStr,
      issuedBy: 'Papá'
    }));
    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify(seeded));

    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    fireEvent.click(screen.getByText('Ingresar con PIN'));
    ['1', '2', '3', '4'].forEach(d => fireEvent.click(screen.getByRole('button', { name: d })));
    await waitFor(() => {
      expect(screen.getByTestId('active-coupons-widget')).toBeInTheDocument();
    });

    // Ajustes está en el encabezado azul (un único botón)
    const header = document.querySelector('header');
    expect(within(header).getByRole('button', { name: /Ajustes del Hogar/i })).toBeInTheDocument();
    expect(screen.getAllByTitle('Ajustes del Hogar')).toHaveLength(1);

    // Cupones activos: muestra 5 y aviso "y 1 más..."
    const couponsWidget = screen.getByTestId('active-coupons-widget');
    expect(within(couponsWidget).getByText('y 1 más...')).toBeInTheDocument();

    // Ir a Calendario -> Historial de Sucesos: hoy NO debe mostrar el cupón emitido el 2026-08-20
    fireEvent.click(screen.getAllByRole('button', { name: /Calendario/i })[0]);
    await waitFor(() => {
      expect(screen.getByLabelText(/Seleccionar fecha/i)).toHaveValue(todayStr);
    });
    fireEvent.click(screen.getByRole('button', { name: /Historial de Sucesos/i }));
    await waitFor(() => {
      expect(screen.getByText(/Cupón emitido: Cupón Activo 2/i)).toBeInTheDocument();
      expect(screen.queryByText(/Cupón emitido: Cupón Activo 1/i)).not.toBeInTheDocument();
    });

    // Al cambiar a 2026-08-20 sí aparece únicamente el de esa fecha
    await selectDateInCalendar('2026-08-20');
    fireEvent.click(screen.getByRole('button', { name: /Historial de Sucesos/i }));
    await waitFor(() => {
      expect(screen.getByText(/Cupón emitido: Cupón Activo 1/i)).toBeInTheDocument();
      expect(screen.queryByText(/Cupón emitido: Cupón Activo 2/i)).not.toBeInTheDocument();
    });

    // Gestionar en Cupones Activos lleva a Premios
    fireEvent.click(screen.getAllByRole('button', { name: /Inicio 360°/i })[0]);
    await waitFor(() => {
      expect(screen.getByTestId('active-coupons-widget')).toBeInTheDocument();
    });
    fireEvent.click(within(screen.getByTestId('active-coupons-widget')).getByRole('button', { name: /Gestionar/i }));
    await waitFor(() => {
      expect(screen.getByText(/Catálogo de Recompensas/i)).toBeInTheDocument();
    });
  });
});
