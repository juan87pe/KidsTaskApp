import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react';
import { AppProvider, useApp } from '../../context/AppContext';
import { App } from '../../App';
import { KidDashboard } from '../../components/Kid/KidDashboard';
import { ChildDailyControlView } from '../../components/Parent/ChildDailyControlView';
import { ApprovalsHub } from '../../components/Parent/ApprovalsHub';

describe('Feature 02: Gestión Diaria de Tareas y Aprobaciones (BDD Scenarios)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('Escenario 1: Niño solicita visto bueno para una tarea completada [REQ-TASK-004]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Entrar al perfil de Mateo
    fireEvent.click(screen.getByText('Mateo'));

    // Esperar al KidDashboard
    await waitFor(() => {
      expect(screen.getByText(/¡Hola,\s*Mateo!/i)).toBeInTheDocument();
    });

    // Localizar la tarea "Deberes de Matemáticas" que está en estado pending
    const taskTitle = screen.getByText('Deberes de Matemáticas');
    const taskCard = taskTitle.closest('.card-squircle') || taskTitle.closest('div[class*="border-2"]');
    expect(taskCard).toBeInTheDocument();

    // El botón "¡Ya la hice! 🚀" está presente en esa tarea
    const actionBtn = within(taskCard).getByRole('button', { name: /¡Ya la hice! 🚀/i });
    fireEvent.click(actionBtn);

    // El botón es reemplazado por la píldora "Esperando a papá/mamá ⏳"
    await waitFor(() => {
      expect(within(taskCard).getByText(/Esperando a papá\/mamá ⏳/i)).toBeInTheDocument();
    });
  });

  it('Escenario 2: Padre aprueba tarea en 1-clic y se acreditan los puntos en ledger [REQ-TASK-005]', async () => {
    // Componente wrapper para inspeccionar estado del ledger y activar modo padres
    let appContextValue;
    const TestConsumer = () => {
      appContextValue = useApp();
      React.useEffect(() => {
        appContextValue.setActiveRole('parent');
      }, []);
      return <ApprovalsHub />;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(appContextValue.activeRole).toBe('parent');
    });

    // Obtener saldo inicial de Mateo
    const mateoInitial = appContextValue.data.children.find(c => c.id === 'child-mateo');
    const initialPoints = mateoInitial.currentPoints;

    // Verificar que hay tareas esperando visto bueno (en initialData asg-2 es de Mateo por 10 pts)
    const approveBtn = screen.getAllByRole('button', { name: /Aprobar \(\+/i })[0];
    fireEvent.click(approveBtn);

    // Verificar que los puntos aumentaron
    await waitFor(() => {
      const mateoUpdated = appContextValue.data.children.find(c => c.id === 'child-mateo');
      expect(mateoUpdated.currentPoints).toBeGreaterThan(initialPoints);

      // Verificar que se emitió una transacción de tipo "task_reward" en el ledger
      const txs = appContextValue.data.transactions || [];
      const taskTx = txs.find(t => t.type === 'task_reward' && t.childId === 'child-mateo' && t.reason.includes('Lavarse'));
      expect(taskTx).toBeDefined();
      expect(taskTx.points).toBeGreaterThan(0);
    });
  });

  it('Escenario 3: Reordenamiento secuencial de tareas por los padres [REQ-TASK-001] [REQ-TASK-002]', async () => {
    let appContextValue;
    const ParentControlWrapper = () => {
      appContextValue = useApp();
      React.useEffect(() => {
        appContextValue.setActiveRole('parent');
      }, []);
      return (
        <ChildDailyControlView
          onOpenInjectRoutine={() => {}}
          onOpenQuickTask={() => {}}
          onOpenAssignMaster={() => {}}
        />
      );
    };

    render(
      <AppProvider>
        <ParentControlWrapper />
      </AppProvider>
    );

    await waitFor(() => {
      expect(appContextValue.activeRole).toBe('parent');
    });

    // Verificar que existen tareas asignadas para Mateo
    expect(screen.getByText(/Secuencia Diaria de Tareas/i)).toBeInTheDocument();

    // Localizar botones de subir orden (ArrowUp)
    const initialUpButtons = screen.getAllByTitle('Subir orden');
    expect(initialUpButtons[0]).toBeDisabled();
    expect(initialUpButtons[1]).not.toBeDisabled();

    // Pulsar subir en la segunda tarea ('Lavarse los dientes')
    fireEvent.click(initialUpButtons[1]);

    // El orden secuencial se actualiza y la primera tarea pasa a ser 'Lavarse los dientes'
    await waitFor(() => {
      const taskHeadings = screen.getAllByRole('heading', { level: 4 });
      expect(taskHeadings[0]).toHaveTextContent('Lavarse los dientes');
    });
  });

  it('Escenario 4: Visualización de nota explicativa desplegable [REQ-TASK-003]', async () => {
    render(
      <AppProvider>
        <ChildDailyControlView
          onOpenInjectRoutine={() => {}}
          onOpenQuickTask={() => {}}
          onOpenAssignMaster={() => {}}
        />
      </AppProvider>
    );

    // Buscar botón de nota desplegable
    const noteButtons = screen.getAllByText(/ℹ️ Ver detalle \/ nota/i);
    expect(noteButtons.length).toBeGreaterThan(0);

    // Al pulsar el botón, se despliega la nota
    fireEvent.click(noteButtons[0]);
    await waitFor(() => {
      expect(screen.getByText(/Instrucciones:/i)).toBeInTheDocument();
    });

    // Al pulsar de nuevo, se colapsa
    fireEvent.click(noteButtons[0]);
    await waitFor(() => {
      expect(screen.queryByText(/Instrucciones:/i)).not.toBeInTheDocument();
    });
  });

  it('Escenario 5: Aprobación masiva de tareas pendientes [REQ-TASK-008]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      todayAssignments: INITIAL_DATA.todayAssignments.map((a, idx) =>
        idx < 2 ? { ...a, status: 'requested' } : a
      )
    }));

    let appContextValue;
    const TestConsumer = () => {
      appContextValue = useApp();
      React.useEffect(() => {
        appContextValue.setActiveRole('parent');
      }, []);
      return <ApprovalsHub />;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(appContextValue.activeRole).toBe('parent');
    });

    // Verificar botón de aprobar todas (sin guardia no-op)
    const bulkButton = screen.getByRole('button', { name: /Aprobar Todas \(/i });
    fireEvent.click(bulkButton);

    await waitFor(() => {
      // Todas las tareas pendientes pasan a approved
      const pendingCount = appContextValue.data.todayAssignments.filter(a => a.status === 'requested').length;
      expect(pendingCount).toBe(0);
    });
  });

  it('Escenario 6: Marcado flexible y completitud no lineal [REQ-TASK-004] [REQ-TASK-011]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Entrar al perfil de Mateo
    fireEvent.click(screen.getByText('Mateo'));
    await waitFor(() => {
      expect(screen.getByText(/¡Hola,\s*Mateo!/i)).toBeInTheDocument();
    });

    // Mateo tiene "Deberes de Matemáticas" (3ra) y "Ordenar juguetes" (4ta) en pending
    const mathTask = screen.getByText('Deberes de Matemáticas').closest('div[class*="border-2"]');
    const toyTask = screen.getByText('Ordenar juguetes').closest('div[class*="border-2"]');

    // Mateo pulsa directamente en "Ordenar juguetes" (no lineal)
    const toyActionBtn = within(toyTask).getByRole('button', { name: /¡Ya la hice! 🚀/i });
    fireEvent.click(toyActionBtn);

    // Toy task pasa a "Esperando a papá/mamá ⏳"
    await waitFor(() => {
      expect(within(toyTask).getByText(/Esperando a papá\/mamá ⏳/i)).toBeInTheDocument();
    });

    // Y "Deberes de Matemáticas" sigue estando disponible y pending sin bloquearse
    expect(within(mathTask).getByRole('button', { name: /¡Ya la hice! 🚀/i })).toBeInTheDocument();
  });

  it('Escenario 7: Tareas configuradas para Solo Padres [REQ-TASK-007]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      todayAssignments: [
        {
          id: 'asg-parent-only-test',
          childId: 'child-mateo',
          title: 'Revisar mochila escolar',
          points: 25,
          approvalMode: 'parent_only',
          iconSvg: '🎒',
          orderIndex: 1,
          status: 'pending',
          note: 'Solo lo valida papá/mamá'
        }
      ]
    }));

    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Entrar al perfil de Mateo
    fireEvent.click(screen.getByText('Mateo'));
    await waitFor(() => {
      expect(screen.getByText(/¡Hola,\s*Mateo!/i)).toBeInTheDocument();
    });

    const parentOnlyCard = screen.getByText('Revisar mochila escolar').closest('div[class*="border-2"]');
    expect(within(parentOnlyCard).getByText(/Marca Papá 👨/i)).toBeInTheDocument();
    expect(within(parentOnlyCard).queryByRole('button', { name: /¡Ya la hice! 🚀/i })).not.toBeInTheDocument();
  });

  it('Escenario 8: Eliminación de tarea y normalización secuencial de orden [REQ-TASK-012]', async () => {
    let appContextValue;
    const TestConsumer = () => {
      appContextValue = useApp();
      React.useEffect(() => {
        appContextValue.setActiveRole('parent');
      }, []);
      return (
        <ChildDailyControlView
          onOpenInjectRoutine={() => {}}
          onOpenQuickTask={() => {}}
          onOpenAssignMaster={() => {}}
        />
      );
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(appContextValue.activeRole).toBe('parent');
    });

    // Obtener las tareas iniciales de Mateo
    const initialMateoTasks = appContextValue.data.todayAssignments.filter(a => a.childId === 'child-mateo');
    expect(initialMateoTasks.length).toBeGreaterThan(1);

    // Encontrar el botón de eliminar de una de las tareas
    const removeBtns = screen.getAllByTitle('Quitar de hoy');
    expect(removeBtns.length).toBeGreaterThan(0);

    // Eliminar la primera tarea
    fireEvent.click(removeBtns[0]);

    // Verificar que los orderIndex de las tareas restantes están estrictamente normalizados 1, 2, 3...
    await waitFor(() => {
      const remainingMateoTasks = appContextValue.data.todayAssignments.filter(a => a.childId === 'child-mateo');
      expect(remainingMateoTasks.length).toBe(initialMateoTasks.length - 1);
      remainingMateoTasks.forEach((task, idx) => {
        expect(task.orderIndex).toBe(idx + 1);
      });
    });
  });

  it('Escenario 9: Rechazo de tarea devuelve a pendiente sin otorgar puntos [REQ-TASK-006]', async () => {
    let appContextValue;
    const TestConsumer = () => {
      appContextValue = useApp();
      React.useEffect(() => {
        appContextValue.setActiveRole('parent');
      }, []);
      return <ApprovalsHub />;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(appContextValue.activeRole).toBe('parent');
    });

    const initialPoints = appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints;
    const initialTxCount = appContextValue.data.transactions.length;

    const rejectBtn = screen.getAllByTitle('Rechazar')[0];
    fireEvent.click(rejectBtn);

    await waitFor(() => {
      const asg2 = appContextValue.data.todayAssignments.find(a => a.id === 'asg-2');
      expect(asg2.status).toBe('pending');
      expect(appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints).toBe(initialPoints);
      expect(appContextValue.data.transactions.length).toBe(initialTxCount);
    });
  });

  it('Escenario 10: Edición rápida en línea actualiza tarea diaria sin mutar catálogo maestro [REQ-TASK-009]', async () => {
    let appContextValue;
    const TestConsumer = () => {
      appContextValue = useApp();
      React.useEffect(() => {
        appContextValue.setActiveRole('parent');
      }, []);
      return (
        <ChildDailyControlView
          onOpenInjectRoutine={() => {}}
          onOpenQuickTask={() => {}}
          onOpenAssignMaster={() => {}}
        />
      );
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    await waitFor(() => {
      expect(appContextValue.activeRole).toBe('parent');
    });

    const originalMasterTitle = appContextValue.data.masterTasks.find(m => m.id === 'mt-1')?.title;
    const editBtns = screen.getAllByTitle('Editar tarea de hoy');
    fireEvent.click(editBtns[0]);

    const titleInput = screen.getByLabelText('Editar título');
    fireEvent.change(titleInput, { target: { value: 'Hacer la cama (extra prolija)' } });

    const pointsInput = screen.getByLabelText('Editar puntos');
    fireEvent.change(pointsInput, { target: { value: '35' } });

    fireEvent.click(screen.getByLabelText('Guardar edición'));

    await waitFor(() => {
      expect(screen.getByText('Hacer la cama (extra prolija)')).toBeInTheDocument();
    });

    expect(appContextValue.data.masterTasks.find(m => m.id === 'mt-1')?.title).toBe(originalMasterTitle);
  });

  it('Escenario 11: Tarea obligatoria bloquea canjes en la tienda hasta su aprobación [REQ-TASK-013]', async () => {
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

    // Padre crea una tarea obligatoria para Mateo
    act(() => {
      appContextValue.setActiveRole('parent');
    });
    act(() => {
      appContextValue.addQuickTaskToChildDay('child-mateo', {
        title: 'Ordenar escritorio',
        points: 10,
        isMandatory: true
      });
    });

    // Cambiar a niño Mateo y tratar de canjear premio de 80 pts (tiene 150 pts)
    act(() => {
      appContextValue.selectChildProfile('child-mateo');
    });

    const attempt = appContextValue.requestRewardRedemption('rew-2');
    expect(attempt.ok).toBe(false);
    expect(attempt.error).toMatch(/tareas obligatorias/i);

    // Padre aprueba la tarea obligatoria
    const mandatoryTask = appContextValue.data.todayAssignments.find(t => t.title === 'Ordenar escritorio');
    act(() => {
      appContextValue.setActiveRole('parent');
    });
    act(() => {
      appContextValue.approveTask(mandatoryTask.id);
    });

    // Ahora Mateo sí puede solicitar el canje
    act(() => {
      appContextValue.selectChildProfile('child-mateo');
    });
    let okAttempt;
    act(() => {
      okAttempt = appContextValue.requestRewardRedemption('rew-2');
    });
    expect(okAttempt.ok).toBe(true);
  });

  it('Escenario 12: Aviso rápido de tareas marcadas por el niño sin revisar al cierre (unreviewed) [REQ-TASK-014]', async () => {
    let appContextValue;
    const TestConsumer = () => {
      appContextValue = useApp();
      return <ApprovalsHub />;
    };

    render(
      <AppProvider>
        <TestConsumer />
      </AppProvider>
    );

    act(() => {
      appContextValue.setActiveRole('parent');
    });

    // En INITIAL_DATA asg-2 ('Lavarse los dientes', 10 pts, Mateo) está en status 'requested' en '2026-08-25'
    act(() => {
      appContextValue.executeDailyReset('2026-08-25');
    });

    await waitFor(() => {
      expect(screen.getByText(/Aviso Rápido: Quedaron/i)).toBeInTheDocument();
    });

    const ptsBefore = appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints;
    const approveQuickBtn = screen.getAllByRole('button', { name: /Aprobar \(\+10\)/i })[0];
    fireEvent.click(approveQuickBtn);

    await waitFor(() => {
      const mateo = appContextValue.data.children.find(c => c.id === 'child-mateo');
      expect(mateo.currentPoints).toBe(ptsBefore + 10);
      expect(appContextValue.getUnreviewedPastTasks().length).toBe(0);
    });
  });
});
