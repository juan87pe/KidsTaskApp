import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { AppProvider, useApp } from '../../context/AppContext';
import { App } from '../../App';
import { HouseholdSettings } from '../../components/Parent/HouseholdSettings';
import { AddChildModal } from '../../components/Parent/AddChildModal';

describe('Feature 01: Autenticación, Perfiles y Miembros (BDD Scenarios)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('Escenario 1: Entrada directa de un niño a su dashboard [REQ-AUTH-001] [REQ-AUTH-002]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Dado que la aplicación se encuentra en la pantalla de "Selector de Perfil"
    expect(screen.getByText('KidsTaskApp 🚀')).toBeInTheDocument();
    expect(screen.getByText('¿Quién eres hoy para comenzar?')).toBeInTheDocument();

    // Y existen registrados los hijos "Mateo" y "Sofía"
    expect(screen.getByText('Mateo')).toBeInTheDocument();
    expect(screen.getByText('Sofía')).toBeInTheDocument();

    // Cuando el usuario pulsa sobre la tarjeta de "Mateo"
    fireEvent.click(screen.getByText('Mateo'));

    // Entonces el sistema conmuta el rol activo a "child" y no solicita PIN
    await waitFor(() => {
      expect(screen.getByText(/¡Hola,\s*Mateo!/i)).toBeInTheDocument();
      expect(screen.getByText('Mis Tareas')).toBeInTheDocument();
    });
  });

  it('Escenario 2: Acceso exitoso a Modo Padres mediante PIN [REQ-AUTH-003] [REQ-AUTH-004]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Dado que el usuario se encuentra en el "Selector de Perfil"
    // Cuando el usuario pulsa el botón "Ingresar con PIN"
    const parentButton = screen.getByText('Ingresar con PIN');
    fireEvent.click(parentButton);

    // Entonces se despliega el modal "PinGateModal"
    await waitFor(() => {
      expect(screen.getByText('Acceso a Padres')).toBeInTheDocument();
      expect(screen.getByText('Ingresa el PIN de seguridad de 4 dígitos')).toBeInTheDocument();
    });

    // Cuando el usuario pulsa secuencialmente "1", "2", "3", "4"
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: '4' }));

    // Entonces el modal se cierra y conmuta a "parent" mostrando el Dashboard de Padres
    await waitFor(() => {
      expect(screen.getByText(/KidsTaskApp 🛡️ Modo Padres/i)).toBeInTheDocument();
      expect(screen.getByText(/¡Hola,\s*Papá \(Juan\)!/i)).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('Escenario 3: Intento de acceso parental con PIN erróneo [REQ-AUTH-005]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Abrir modal de PIN
    fireEvent.click(screen.getByText('Ingresar con PIN'));

    await waitFor(() => {
      expect(screen.getByText('Acceso a Padres')).toBeInTheDocument();
    });

    // Ingresar combinación errónea "9", "9", "9", "9"
    const digit9 = screen.getByRole('button', { name: '9' });
    fireEvent.click(digit9);
    fireEvent.click(digit9);
    fireEvent.click(digit9);
    fireEvent.click(digit9);

    // Entonces muestra mensaje de error y el usuario permanece en el modal
    await waitFor(() => {
      expect(screen.getByText(/PIN incorrecto\. Intenta de nuevo\./i)).toBeInTheDocument();
      expect(screen.getByText('Acceso a Padres')).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('Escenario 4: Alta de un nuevo hijo en el hogar [REQ-AUTH-006]', async () => {
    const handleClose = vi.fn();
    const ParentModeHelper = () => {
      const { setActiveRole } = useApp();
      React.useEffect(() => { setActiveRole('parent'); }, [setActiveRole]);
      return null;
    };

    render(
      <AppProvider>
        <ParentModeHelper />
        <HouseholdSettings onOpenAddChild={() => {}} onOpenAddTutor={() => {}} />
        <AddChildModal isOpen={true} onClose={handleClose} />
      </AppProvider>
    );

    const nameInput = screen.getByPlaceholderText(/Ej\.?\s*Lucas/i);
    fireEvent.change(nameInput, { target: { value: 'Lucas' } });

    const submitButton = screen.getByRole('button', { name: /Crear Perfil de Hijo/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Lucas')).toBeInTheDocument();
    });
  });

  it('Escenario 5: Solo opción de PIN habilitada en PinGateModal (WebAuthn diferido) [REQ-AUTH-003] [REQ-AUTH-009]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    fireEvent.click(screen.getByText('Ingresar con PIN'));
    await waitFor(() => {
      expect(screen.getByText('Acceso a Padres')).toBeInTheDocument();
    });

    expect(screen.queryByText(/¿Olvidaste tu PIN\? Desbloquear con Huella/i)).not.toBeInTheDocument();
  });

  it('Escenario 6: Onboarding limpio inicia tareas, rutinas y premios vacíos y respeta PIN propio [REQ-AUTH-011]', async () => {
    const { FamilyOnboarding } = await import('../../components/Auth/FamilyOnboarding');
    let ctx;
    const Harness = () => {
      ctx = useApp();
      return (
        <FamilyOnboarding
          authUser={{ uid: 'u-1', email: 'papa@ejemplo.com', displayName: 'Carlos' }}
          onComplete={ctx.completeOnboarding}
          onCancelSignOut={() => {}}
        />
      );
    };

    render(
      <AppProvider>
        <Harness />
      </AppProvider>
    );

    fireEvent.change(screen.getByLabelText(/Nombre de la familia/i), { target: { value: 'Familia Pérez' } });
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/i }));

    fireEvent.change(screen.getByLabelText(/PIN de 4 dígitos/i), { target: { value: '2468' } });
    fireEvent.change(screen.getByLabelText(/Confirma tu PIN/i), { target: { value: '2468' } });
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/i }));

    fireEvent.change(screen.getByLabelText(/Nombre del hijo/i), { target: { value: 'Lucas' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear mi Hogar/i }));

    await waitFor(() => {
      expect(ctx.data.family.name).toBe('Familia Pérez');
      expect(ctx.data.children).toHaveLength(1);
    });

    expect(ctx.data.children[0].name).toBe('Lucas');
    expect(ctx.data.children[0].currentPoints).toBe(0);
    expect(ctx.data.masterTasks).toEqual([]);
    expect(ctx.data.masterRoutines).toEqual([]);
    expect(ctx.data.todayAssignments).toEqual([]);
    expect(ctx.data.rewards).toEqual([]);
    expect(ctx.data.calendarHistory).toEqual({});
    expect(ctx.data.transactions).toEqual([]);

    let wrongRes;
    await act(async () => {
      wrongRes = await ctx.verifyPin('1234');
    });
    expect(wrongRes.ok).toBe(false);

    let okRes;
    await act(async () => {
      okRes = await ctx.verifyPin('2468');
    });
    expect(okRes.ok).toBe(true);
  });

  it('Escenario 7: FamilyOnboarding detecta código de invitación y llama onAcceptInvite [REQ-AUTH-012]', async () => {
    const { FamilyOnboarding } = await import('../../components/Auth/FamilyOnboarding');
    const onAcceptInvite = vi.fn().mockResolvedValue({ ok: true });

    render(
      <FamilyOnboarding
        authUser={{ uid: 'u-mama', email: 'mama@gmail.com', displayName: 'Elena' }}
        pendingInviteCode="KIDS-ABC123"
        onComplete={vi.fn()}
        onAcceptInvite={onAcceptInvite}
        onCancelSignOut={vi.fn()}
      />
    );

    expect(screen.getByText(/Unirme a una familia existente/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('KIDS-ABC123')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Unirme al Hogar/i }));

    await waitFor(() => {
      expect(onAcceptInvite).toHaveBeenCalledWith('KIDS-ABC123');
    });
  });

  it('Escenario: Bloqueo temporal tras 3 intentos fallidos de PIN [REQ-AUTH-005]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    fireEvent.click(screen.getByText('Ingresar con PIN'));
    await waitFor(() => {
      expect(screen.getByText('Acceso a Padres')).toBeInTheDocument();
    });

    const enterWrongPin = async () => {
      const digit9 = screen.getByRole('button', { name: '9' });
      fireEvent.click(digit9);
      fireEvent.click(digit9);
      fireEvent.click(digit9);
      fireEvent.click(digit9);
      await waitFor(() => expect(screen.queryAllByText(/PIN incorrecto|Demasiados intentos/i).length).toBeGreaterThan(0));
    };

    await enterWrongPin();
    await enterWrongPin();
    await enterWrongPin();

    await waitFor(() => {
      expect(screen.getByText(/Demasiados intentos\. Espera/i)).toBeInTheDocument();
    });
  });

  it('Escenario: Alta de tutor y actualización de PIN maestro [REQ-AUTH-007] [REQ-AUTH-008]', async () => {
    let ctx;
    const Inspector = () => {
      ctx = useApp();
      React.useEffect(() => { ctx.setActiveRole('parent'); }, []);
      return null;
    };

    render(
      <AppProvider>
        <Inspector />
        <HouseholdSettings onOpenAddChild={() => {}} onOpenAddTutor={() => {}} />
      </AppProvider>
    );

    await waitFor(() => {
      expect(ctx.activeRole).toBe('parent');
    });

    act(() => {
      ctx.saveTutor({ name: 'Abuela Rosa', role: 'tutor', email: 'abuela@familia.com' });
    });

    await waitFor(() => {
      expect(screen.getByText('Abuela Rosa')).toBeInTheDocument();
    });
    expect(ctx.data.tutors.find(t => t.name === 'Abuela Rosa')?.role).toBe('tutor');

    const pinInput = screen.getByPlaceholderText('••••');
    fireEvent.change(pinInput, { target: { value: '5678' } });
    fireEvent.click(screen.getByRole('button', { name: /Actualizar PIN/i }));

    await waitFor(() => {
      expect(screen.getByText(/¡PIN Guardado!/i)).toBeInTheDocument();
    });
  });
});
