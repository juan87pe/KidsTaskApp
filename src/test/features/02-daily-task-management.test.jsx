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

    // Confirmar en el modal amigable para el niño
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, ¡ya la hice!/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, ¡ya la hice!/i }));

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
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, ¡ya la hice!/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, ¡ya la hice!/i }));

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

  it('Escenario 10: Edición rápida en línea bloquea título en tarea maestra y permite editar título en tarea rápida única [REQ-TASK-009]', async () => {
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

    // 1) Tarea vinculada a masterTaskId ("Hacer la cama", mt-1): título bloqueado, puntos editables
    const editBtns = screen.getAllByTitle('Editar tarea de hoy');
    fireEvent.click(editBtns[0]);

    const titleInput = screen.getByLabelText('Editar título');
    expect(titleInput).toBeDisabled();
    expect(screen.getByText(/Título vinculado a la Biblioteca/i)).toBeInTheDocument();

    const pointsInput = screen.getByLabelText('Editar puntos');
    fireEvent.change(pointsInput, { target: { value: '35' } });
    fireEvent.click(screen.getByLabelText('Guardar edición'));

    await waitFor(() => {
      expect(screen.getByText('Hacer la cama')).toBeInTheDocument();
      expect(screen.getByText(/\+35 pts/i)).toBeInTheDocument();
    });

    // Incluso si se intenta mutar el título por contexto, editDailyTask lo ignora si hay masterTaskId
    const linked = appContextValue.data.todayAssignments.find(a => a.masterTaskId === 'mt-1');
    act(() => {
      appContextValue.editDailyTask(linked.id, { title: 'Hacer la cama 2' });
    });
    expect(appContextValue.data.todayAssignments.find(a => a.id === linked.id).title).toBe('Hacer la cama');

    // 2) Tarea rápida única (sin masterTaskId): título, puntos y nota sí son editables
    act(() => {
      appContextValue.addQuickTaskToChildDay('child-mateo', {
        title: 'Recado puntual',
        points: 10
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Recado puntual')).toBeInTheDocument();
    });

    const quickCard = screen.getByText('Recado puntual').closest('div[class*="border-2"]');
    fireEvent.click(within(quickCard).getByTitle('Editar tarea de hoy'));
    const quickTitleInput = screen.getByLabelText('Editar título');
    expect(quickTitleInput).not.toBeDisabled();
    fireEvent.change(quickTitleInput, { target: { value: 'Recado puntual editado' } });
    fireEvent.click(screen.getByLabelText('Guardar edición'));

    await waitFor(() => {
      expect(screen.getByText('Recado puntual editado')).toBeInTheDocument();
    });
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

  it('Escenario 13: Deshacer aprobación accidental en Día a Día (toast 6 s y "Fue aprobada por error") [REQ-TASK-005] [REQ-CAL-004]', async () => {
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

    // Entrar a Modo Padres -> Día a Día
    fireEvent.click(screen.getByText('Ingresar con PIN'));
    ['1', '2', '3', '4'].forEach(d => fireEvent.click(screen.getByRole('button', { name: d })));
    await waitFor(() => {
      expect(screen.getByText(/Modo Padres/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getAllByRole('button', { name: /Día a Día/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Ficha Diaria:/i)).toBeInTheDocument();
    });

    // 1) Aprobar una tarea pendiente ("Deberes de Matemáticas") y deshacer desde el toast
    const mathCard = screen.getByText('Deberes de Matemáticas').closest('div[class*="border-2"]');
    const beforePts = appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints;
    fireEvent.click(within(mathCard).getByRole('button', { name: /Marcar/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Deshacer/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Deshacer/i }));
    await waitFor(() => {
      expect(appContextValue.data.todayAssignments.find(a => a.title === 'Deberes de Matemáticas').status).toBe('pending');
      expect(appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints).toBe(beforePts);
    });

    // 2) En una tarea ya aprobada ("Hacer la cama"), usar "Fue aprobada por error"
    const bedCard = screen.getByText('Hacer la cama').closest('div[class*="border-2"]');
    fireEvent.click(within(bedCard).getByRole('button', { name: /Aprobada/i }));

    await waitFor(() => {
      expect(screen.getByText(/Modificar Tarea Aprobada/i)).toBeInTheDocument();
      expect(screen.getByText(/Fue aprobada por error/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Fue aprobada por error/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Deshacer Aprobación/i }));

    await waitFor(() => {
      const bedTask = appContextValue.data.todayAssignments.find(a => a.title === 'Hacer la cama');
      expect(bedTask.status).toBe('pending');
      expect(bedTask.resolutionType).toBeNull();
    });
  });

  it('Escenario 14: Tarea rápida efímera muestra insignia visual y reordenamiento mediante asa de 6 puntos [REQ-TASK-002] [REQ-TASK-015]', async () => {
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

    // Entrar a Modo Padres -> Día a Día
    fireEvent.click(screen.getByText('Ingresar con PIN'));
    ['1', '2', '3', '4'].forEach(d => fireEvent.click(screen.getByRole('button', { name: d })));
    await waitFor(() => {
      expect(screen.getByText(/Modo Padres/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getAllByRole('button', { name: /Día a Día/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Ficha Diaria:/i)).toBeInTheDocument();
    });

    // 1) Crear una Tarea Rápida Única y verificar insignia "⚡ Solo hoy (Efímera)"
    fireEvent.click(screen.getByRole('button', { name: /Tarea Rápida Única/i }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Llevar la basura/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByPlaceholderText(/Llevar la basura/i), { target: { value: 'Sacar la basura' } });
    fireEvent.click(screen.getByRole('button', { name: /Asignar a Hoy/i }));

    await waitFor(() => {
      const quickCard = screen.getByText('Sacar la basura').closest('div[class*="border-2"]');
      expect(within(quickCard).getByText(/Solo hoy \(Efímera\)/i)).toBeInTheDocument();
    });

    // 2) Reordenar arrastrando desde el asa de 6 puntos (GripVertical)
    const mateoTasksBefore = appContextValue.data.todayAssignments
      .filter(a => a.childId === 'child-mateo')
      .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
    const lastTask = mateoTasksBefore[mateoTasksBefore.length - 1];
    const firstTask = mateoTasksBefore[0];

    const dragHandle = screen.getByTestId(`drag-handle-${lastTask.id}`);
    const firstCard = screen.getByText(firstTask.title).closest('div[class*="border-2"]');

    fireEvent.dragStart(dragHandle);
    fireEvent.dragOver(firstCard);
    fireEvent.drop(firstCard);

    await waitFor(() => {
      const mateoTasksAfter = appContextValue.data.todayAssignments
        .filter(a => a.childId === 'child-mateo')
        .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      expect(mateoTasksAfter[0].id).toBe(lastTask.id);
    });
  });

  it('Escenario 15: Tarea marcada como incompleta muestra insignia clara sin botón de re-marcar y niño confirma acciones [REQ-TASK-004] [REQ-CAL-004]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      todayAssignments: [
        {
          id: 'asg-inc-1',
          childId: 'child-mateo',
          title: 'Ordenar escritorio',
          points: 15,
          approvalMode: 'kid_request',
          iconSvg: '📚',
          orderIndex: 1,
          status: 'incomplete_revoked',
          resolutionType: 'repair_task',
          revocationReason: 'Quedaron cuadernos en el suelo'
        }
      ]
    }));

    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    fireEvent.click(screen.getByText('Mateo'));
    await waitFor(() => {
      expect(screen.getByText('Ordenar escritorio')).toBeInTheDocument();
      expect(screen.getByText('Ver reparación')).toBeInTheDocument();
      expect(screen.getByText(/Quedaron cuadernos en el suelo/i)).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /¡Ya la hice! 🚀/i })).not.toBeInTheDocument();
    });
  });
});
