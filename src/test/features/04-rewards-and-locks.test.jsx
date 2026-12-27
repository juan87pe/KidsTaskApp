import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react';
import { AppProvider, useApp } from '../../context/AppContext';
import { App } from '../../App';

describe('Feature 04: Premios, Costos y Bloqueos Temporales (BDD Scenarios)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  // Helper to unlock parent mode with PIN 1234 and go to specified tab
  const unlockParentMode = async (targetTab = 'rewards') => {
    const parentButton = screen.getByText('Ingresar con PIN');
    fireEvent.click(parentButton);

    ['1', '2', '3', '4'].forEach(digit => {
      const pinBtn = screen.getByRole('button', { name: digit });
      fireEvent.click(pinBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/Modo Padres/i)).toBeInTheDocument();
    });

    if (targetTab === 'rewards') {
      const rewardsTabBtn = screen.getAllByRole('button', { name: /Premios/i })[0];
      fireEvent.click(rewardsTabBtn);
      await waitFor(() => {
        expect(screen.getByText(/Catálogo de Recompensas/i)).toBeInTheDocument();
      });
    } else if (targetTab === 'approvals') {
      const approvalsBtn = screen.getAllByRole('button', { name: /Aprobaciones/i })[0];
      fireEvent.click(approvalsBtn);
      await waitFor(() => {
        expect(screen.getByText(/Centro de Aprobaciones/i)).toBeInTheDocument();
      });
    }
  };

  it('Escenario 1: Bloqueo temporal de un premio y visualización en la tienda del niño [REQ-REW-004] [REQ-REW-005]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Dado que el premio "30 mins de Consola" está disponible en el catálogo
    await unlockParentMode('rewards');
    expect(screen.getByText('30 mins de Consola')).toBeInTheDocument();

    // Cuando el padre abre "RewardLockModal" pulsando "Bloquear"
    const consolaTitle = screen.getByText('30 mins de Consola');
    const consolaCard = consolaTitle.closest('div[class*="border-2"]');
    const lockBtn = within(consolaCard).getByRole('button', { name: /Bloquear/i });
    fireEvent.click(lockBtn);

    // Modal RewardLockModal opens
    await waitFor(() => {
      expect(screen.getByText(/Bloqueo Temporal: 30 mins de Consola/i)).toBeInTheDocument();
    });

    // Selecciona duración "2 Días" y motivo "Descanso por exámenes"
    const durationBtn = screen.getByRole('button', { name: '2 Días' });
    fireEvent.click(durationBtn);

    const reasonInput = screen.getByPlaceholderText(/Descanso por semana de exámenes/i);
    fireEvent.change(reasonInput, { target: { value: 'Descanso por exámenes' } });

    // Y pulsa "Confirmar Bloqueo"
    const confirmBtn = screen.getByRole('button', { name: /Confirmar Bloqueo/i });
    fireEvent.click(confirmBtn);

    // Entonces el premio queda marcado como bloqueado
    await waitFor(() => {
      expect(within(consolaCard).getByText(/Bloqueo Temporal Activo/i)).toBeInTheDocument();
    });

    // Regresar al selector de perfil y entrar al perfil de Mateo
    const backBtn = screen.getByTitle('Volver a Selección de Perfil');
    fireEvent.click(backBtn);

    await waitFor(() => {
      expect(screen.getByText('Mateo')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Mateo'));

    // Navegar a la Tienda de Premios
    await waitFor(() => {
      expect(screen.getByText(/¡Hola,\s*Mateo!/i)).toBeInTheDocument();
    });
    const storeNavBtn = screen.getByRole('button', { name: /Premios 🎁/i });
    fireEvent.click(storeNavBtn);

    // Y al abrir la tienda del niño, "30 mins de Consola" muestra la insignia "🔒 Bloqueado por tus papás"
    await waitFor(() => {
      expect(screen.getByText('30 mins de Consola')).toBeInTheDocument();
    });

    const kidConsolaTitle = screen.getByText('30 mins de Consola');
    const kidConsolaCard = kidConsolaTitle.closest('div[class*="border-2"]');

    expect(within(kidConsolaCard).getByText(/🔒 Bloqueado por tus papás/i)).toBeInTheDocument();

    // Y muestra el texto "Disponible en: 2 días"
    expect(within(kidConsolaCard).getByText(/Disponible en:\s*2 días/i)).toBeInTheDocument();

    // Y el botón de canje queda deshabilitado para el niño
    const actionBtn = within(kidConsolaCard).getByRole('button');
    expect(actionBtn).toBeDisabled();
    expect(actionBtn).toHaveTextContent(/No disponible ahora 🔒/i);
  });

  it('Escenario 2: Canje exitoso de premio por el niño y autorización del padre [REQ-REW-006] [REQ-REW-007]', async () => {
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

    // Dado que Mateo tiene un saldo de 150 puntos ⭐
    fireEvent.click(screen.getByText('Mateo'));

    await waitFor(() => {
      expect(screen.getByText(/¡Hola,\s*Mateo!/i)).toBeInTheDocument();
      expect(screen.getByText('150')).toBeInTheDocument();
    });

    // Navegar a la tienda del niño
    const storeNavBtn = screen.getByRole('button', { name: /Premios 🎁/i });
    fireEvent.click(storeNavBtn);

    // Y el premio "Elegir el postre del domingo" cuesta 80 puntos ⭐
    await waitFor(() => {
      expect(screen.getByText('Elegir el postre del domingo')).toBeInTheDocument();
    });

    const postreTitle = screen.getByText('Elegir el postre del domingo');
    const postreCard = postreTitle.closest('div[class*="border-2"]');
    expect(within(postreCard).getByText(/⭐ 80/i)).toBeInTheDocument();

    // Cuando Mateo pulsa "¡Canjear Ahora! 🎁" en su tienda y confirma
    const redeemBtn = within(postreCard).getByRole('button', { name: /¡Canjear Ahora! 🎁/i });
    fireEvent.click(redeemBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sí, pedir cupón/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Sí, pedir cupón/i }));

    // Entonces se genera una solicitud en el "Centro de Aprobaciones"
    // Volvemos a selector de perfil y entramos como Padres
    act(() => {
      appContextValue.logoutToProfileSelect();
    });

    await waitFor(() => {
      expect(screen.getByText('Ingresar con PIN')).toBeInTheDocument();
    });

    await unlockParentMode('approvals');

    // Comprobar que en Solicitudes de Canje por Cupones aparece "Elegir el postre del domingo"
    await waitFor(() => {
      expect(screen.getByText(/Solicitudes de Canje por Cupones/i)).toBeInTheDocument();
      expect(screen.getByText('Elegir el postre del domingo')).toBeInTheDocument();
    });

    // Cuando el padre pulsa "Autorizar Cupón 🎟️"
    const authorizeBtn = screen.getByRole('button', { name: /Autorizar Cupón/i });
    fireEvent.click(authorizeBtn);

    // Entonces se emite una transacción de -80 puntos en el ledger
    await waitFor(() => {
      const redemptionTx = appContextValue.data.transactions.find(
        t => t.type === 'reward_redemption' && t.childId === 'child-mateo' && t.reason?.includes('Elegir el postre del domingo')
      );
      expect(redemptionTx).toBeDefined();
      expect(redemptionTx.points).toBe(-80);
    });

    // Y el nuevo saldo de Mateo es de 70 puntos ⭐
    const mateo = appContextValue.data.children.find(c => c.id === 'child-mateo');
    expect(mateo.currentPoints).toBe(70);
  });

  it('Escenario 3: Desbloqueo manual anticipado de una recompensa [REQ-REW-008]', async () => {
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

    // Dado que el premio "Salida al parque" se encuentra bloqueado
    await unlockParentMode('rewards');

    await waitFor(() => {
      expect(screen.getByText('Salida al parque')).toBeInTheDocument();
    });

    const parqueTitle = screen.getByText('Salida al parque');
    const parqueCard = parqueTitle.closest('div[class*="border-2"]');
    expect(within(parqueCard).getByText(/Bloqueo Temporal Activo/i)).toBeInTheDocument();

    // Cuando el padre pulsa el botón "[ 🔓 Desbloquear ]" en la gestión de premios
    const unlockBtn = within(parqueCard).getByRole('button', { name: /Desbloquear/i });
    fireEvent.click(unlockBtn);

    // Entonces el candado se retira inmediatamente
    await waitFor(() => {
      expect(within(parqueCard).queryByText(/Bloqueo Temporal Activo/i)).not.toBeInTheDocument();
    });

    // Y el premio vuelve a estar habilitado para canje en la tienda del niño
    const backBtn = screen.getByTitle('Volver a Selección de Perfil');
    fireEvent.click(backBtn);

    await waitFor(() => {
      expect(screen.getByText('Mateo')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Mateo'));

    const storeNavBtn = screen.getByRole('button', { name: /Premios 🎁/i });
    fireEvent.click(storeNavBtn);

    await waitFor(() => {
      expect(screen.getByText('Salida al parque')).toBeInTheDocument();
    });

    const kidParqueTitle = screen.getByText('Salida al parque');
    const kidParqueCard = kidParqueTitle.closest('div[class*="border-2"]');

    // No debe tener insignia de candado
    expect(within(kidParqueCard).queryByText(/🔒 Bloqueado por tus papás/i)).not.toBeInTheDocument();

    // Y el botón está habilitado o muestra puntos faltantes (no disabled por candado)
    expect(within(kidParqueCard).queryByText(/No disponible ahora 🔒/i)).not.toBeInTheDocument();
  });

  it('Prueba complementaria: Creación de recompensa con selector de costos en píldoras [REQ-REW-001] [REQ-REW-002]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentMode('rewards');

    // Abrir modal de nuevo premio
    const newRewardBtn = screen.getByRole('button', { name: /Nuevo Premio/i });
    fireEvent.click(newRewardBtn);

    await waitFor(() => {
      expect(screen.getByText(/Nueva Recompensa Familiar/i)).toBeInTheDocument();
    });

    // Título
    const titleInput = screen.getByPlaceholderText(/1 hora de piscina el sábado/i);
    fireEvent.change(titleInput, { target: { value: 'Tarde de bolos' } });

    // Elegir preset de 150 puntos
    const preset150Btn = screen.getByRole('button', { name: /⭐ 150/i });
    fireEvent.click(preset150Btn);

    // Guardar
    const submitBtn = screen.getByRole('button', { name: /Guardar Premio/i });
    fireEvent.click(submitBtn);

    // Verificar en catálogo
    await waitFor(() => {
      expect(screen.getByText('Tarde de bolos')).toBeInTheDocument();
      expect(screen.getByText(/⭐ 150 Puntos/i)).toBeInTheDocument();
    });
  });

  it('Escenario 4: Bloqueo indefinido (lockUntil: null) y estado deshabilitado por saldo insuficiente [REQ-REW-005] [REQ-REW-006]', async () => {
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

    await unlockParentMode('rewards');

    const consolaCard = screen.getByText('30 mins de Consola').closest('div[class*="border-2"]');
    const lockBtn = within(consolaCard).getByRole('button', { name: /Bloquear/i });
    fireEvent.click(lockBtn);

    await waitFor(() => {
      expect(screen.getByText(/Bloqueo Temporal: 30 mins de Consola/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Indefinido/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Bloqueo/i }));

    await waitFor(() => {
      const consola = appContextValue.data.rewards.find(r => r.id === 'rew-1');
      expect(consola.isLocked).toBe(true);
      expect(consola.lockUntil).toBeNull();
      expect(consola.lockDuration).toBe('Indefinido');
    });

    // Ir a la tienda de Mateo (150 pts) y verificar que un premio de 250 pts está deshabilitado por saldo insuficiente
    const backBtn = screen.getByTitle('Volver a Selección de Perfil');
    fireEvent.click(backBtn);

    await waitFor(() => {
      expect(screen.getByText('Mateo')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Mateo'));

    fireEvent.click(screen.getByRole('button', { name: /Premios 🎁/i }));

    await waitFor(() => {
      expect(screen.getByText('30 mins de Consola')).toBeInTheDocument();
    });

    const jugueteCard = screen.getByText('Comprar juguete o libro sorpresa').closest('div[class*="border-2"]');
    const insufficientBtn = within(jugueteCard).getByRole('button', { name: /Faltan 100 pts/i });
    expect(insufficientBtn).toBeDisabled();
  });

  it('Escenario 5: Cupones persistentes (inmunes al corte), control exclusivo parental y puntajes libres (3 pts) [REQ-REW-002] [REQ-REW-009]', async () => {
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

    act(() => {
      appContextValue.setActiveRole('parent');
    });

    // Crear premio con puntaje libre pequeño (3 puntos)
    act(() => {
      appContextValue.saveReward({
        title: 'Sticker brillante',
        pointsCost: 3,
        iconSvg: '✨',
        availableFor: 'all'
      });
    });

    const sticker = appContextValue.data.rewards.find(r => r.title === 'Sticker brillante');
    expect(sticker).toBeDefined();
    expect(sticker.pointsCost).toBe(3);

    // Otorgar cupón directo parental a Mateo
    let granted;
    act(() => {
      granted = appContextValue.grantCouponToChild('child-mateo', sticker.id, 'Compensación por error');
    });
    expect(granted.ok).toBe(true);
    expect(appContextValue.data.coupons.find(c => c.id === granted.coupon.id).status).toBe('active');

    // Cambiar a niño: no puede marcar ni eliminar cupones (control exclusivo parental)
    act(() => {
      appContextValue.selectChildProfile('child-mateo');
    });
    const kidAttempt = appContextValue.markCouponAsUsed(granted.coupon.id);
    expect(kidAttempt.ok).toBe(false);

    // Volver a padre y marcar como utilizado
    act(() => {
      appContextValue.setActiveRole('parent');
    });
    act(() => {
      appContextValue.markCouponAsUsed(granted.coupon.id);
    });
    expect(appContextValue.data.coupons.find(c => c.id === granted.coupon.id).status).toBe('used');
  });

  it('Escenario 6: Puntos apartados (Escrow) impiden doble gasto y sobreviven al cierre diario [REQ-REW-006] [REQ-REW-007]', async () => {
    let appContextValue;
    const TestInspector = () => {
      appContextValue = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestInspector />
      </AppProvider>
    );

    act(() => {
      appContextValue.setActiveRole('parent');
    });

    // Activar daily_reset con premio proporcional (20 pts = 20 min Tablet/TV)
    await act(async () => {
      await appContextValue.updateFamilySettings({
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

    // Crear premio de 20 pts y dar 20 pts hoy a Mateo
    act(() => {
      appContextValue.saveReward({ title: 'Helado de fresa', pointsCost: 20, iconSvg: '🍦', availableFor: 'all' });
      appContextValue.applyQuickPoints('child-mateo', 20, 'Tareas del día', true);
    });
    const helado = appContextValue.data.rewards.find(r => r.title === 'Helado de fresa');

    // Mateo pide el Helado (20 pts) -> puntos quedan apartados
    act(() => {
      appContextValue.selectChildProfile('child-mateo');
    });
    let req1;
    act(() => {
      req1 = appContextValue.requestRewardRedemption(helado.id);
    });
    expect(req1.ok).toBe(true);
    expect(appContextValue.getAvailablePointsForChild('child-mateo')).toBe(0);

    // Intentar pedirlo de nuevo (doble gasto) -> BLOQUEADO
    const req2 = appContextValue.requestRewardRedemption(helado.id);
    expect(req2.ok).toBe(false);

    // Llega la medianoche sin que el padre aprobara -> puntos apartados NO se convierten en TV
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    act(() => {
      appContextValue.executeDailyReset(todayStr);
    });

    const pendingHelado = appContextValue.data.pendingRedemptions.find(r => r.id === req1.redemption.id);
    expect(pendingHelado.reservedFromClosedCycle).toBe(true);
    // No debe haberse generado cupón de auto-liquidación de TV para hoy (todos los 20 pts estaban apartados)
    expect(appContextValue.data.coupons.find(c => c.id === `cpn-reset-child-mateo-${todayStr}`)).toBeUndefined();

    // Al día siguiente el padre autoriza el Helado -> entrega el Cupón del Helado aunque currentPoints sea 0
    act(() => {
      appContextValue.setActiveRole('parent');
    });
    let authRes;
    act(() => {
      authRes = appContextValue.authorizeRedemption(req1.redemption.id);
    });
    expect(authRes.ok).toBe(true);
    expect(appContextValue.data.coupons.find(c => c.rewardTitle === 'Helado de fresa' && c.status === 'active')).toBeDefined();
  });

  it('Escenario 7: Premio Especial ligado a tareas determinadas (costo 0 pts y alcance diario) [REQ-REW-002] [REQ-REW-006]', async () => {
    let appContextValue;
    const TestInspector = () => {
      appContextValue = useApp();
      return null;
    };

    render(
      <AppProvider>
        <TestInspector />
      </AppProvider>
    );

    act(() => {
      appContextValue.setActiveRole('parent');
    });

    // Crear premio especial de 0 pts que requiere completar 'mt-3' (Deberes escolares) en el día
    act(() => {
      appContextValue.saveReward({
        title: 'Jugar PlayStation',
        pointsCost: 0,
        iconSvg: '🎮',
        isSpecial: true,
        requiredMasterTaskIds: ['mt-3'],
        requirementScope: 'daily',
        availableFor: 'all'
      });
    });

    const specialRew = appContextValue.data.rewards.find(r => r.title === 'Jugar PlayStation');
    expect(specialRew.pointsCost).toBe(0);

    // En INITIAL_DATA Mateo tiene 'asg-3' (masterTaskId: 'mt-3') aún en 'pending' -> NO puede canjear
    act(() => {
      appContextValue.selectChildProfile('child-mateo');
    });
    const blocked = appContextValue.requestRewardRedemption(specialRew.id);
    expect(blocked.ok).toBe(false);
    expect(blocked.error).toMatch(/premio especial/i);

    // Padre aprueba 'asg-3'
    act(() => {
      appContextValue.setActiveRole('parent');
    });
    act(() => {
      appContextValue.approveTask('asg-3');
    });

    // Ahora Mateo sí puede canjear el premio especial de 0 pts
    act(() => {
      appContextValue.selectChildProfile('child-mateo');
    });
    let ok;
    act(() => {
      ok = appContextValue.requestRewardRedemption(specialRew.id);
    });
    expect(ok.ok).toBe(true);
  });

  it('Escenario 8: Edición completa de un premio existente preservando estado de bloqueo y sin duplicarlo [REQ-REW-001] [REQ-REW-002] [REQ-REW-003]', async () => {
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

    await unlockParentMode('rewards');
    const initialCount = appContextValue.data.rewards.length;

    // Abrir edición del premio bloqueado "Salida al parque"
    const editBtn = screen.getByRole('button', { name: /Editar premio Salida al parque/i });
    fireEvent.click(editBtn);

    await waitFor(() => {
      expect(screen.getByText('✏️ Editar Recompensa')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Salida al parque')).toBeInTheDocument();
    });

    // Modificar nombre, icono, puntaje, destinatario, modo especial y modo proporcional
    fireEvent.change(screen.getByDisplayValue('Salida al parque'), {
      target: { value: 'Tarde de Parque Acuático' }
    });
    fireEvent.change(screen.getByLabelText('Icono personalizado'), {
      target: { value: '🏊' }
    });
    fireEvent.change(screen.getByLabelText('Costo en puntos'), {
      target: { value: '75' }
    });
    fireEvent.change(screen.getByDisplayValue('Disponible para todos los hijos'), {
      target: { value: 'child-sofia' }
    });
    fireEvent.click(screen.getByLabelText('Premio especial por tareas'));
    fireEvent.click(screen.getByRole('button', { name: 'En la semana' }));
    fireEvent.click(screen.getByText(/Hacer la cama/i));

    fireEvent.click(screen.getByRole('button', { name: /Guardar Premio/i }));

    await waitFor(() => {
      expect(screen.queryByText('✏️ Editar Recompensa')).not.toBeInTheDocument();
      expect(screen.getByText('Tarde de Parque Acuático')).toBeInTheDocument();
    });

    // Verificar actualización en sitio sin duplicar y preservando bloqueo
    expect(appContextValue.data.rewards.length).toBe(initialCount);
    const updated = appContextValue.data.rewards.find(r => r.id === 'rew-3');
    expect(updated.title).toBe('Tarde de Parque Acuático');
    expect(updated.iconSvg).toBe('🏊');
    expect(updated.pointsCost).toBe(75);
    expect(updated.availableFor).toBe('child-sofia');
    expect(updated.isSpecial).toBe(true);
    expect(updated.requirementScope).toBe('weekly');
    expect(updated.requiredMasterTaskIds).toContain('mt-1');
    expect(updated.isLocked).toBe(true);
    expect(updated.lockReason).toBe('Descanso temporal');

    // Al abrir "Nuevo Premio" después de editar, el modal debe reiniciarse limpio
    fireEvent.click(screen.getByRole('button', { name: /Nuevo Premio/i }));
    await waitFor(() => {
      expect(screen.getByText('🎁 Nueva Recompensa Familiar')).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/1 hora de piscina el sábado/i)).toHaveValue('');
      expect(screen.getByLabelText('Costo en puntos')).toHaveValue(100);
    });
  });

  it('Escenario 9: Edición del premio proporcional activo del cierre sincroniza autoLiquidation e impide desactivar proporcional [REQ-REW-002]', async () => {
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

    act(() => {
      appContextValue.setActiveRole('parent');
    });

    await act(async () => {
      await appContextValue.updateFamilySettings({
        pointsRule: 'daily_reset',
        autoLiquidation: {
          enabled: true,
          rewardId: 'rew-prop-tv',
          rewardType: 'time_minutes',
          rewardTitle: 'Minutos de Tablet o TV',
          pointsPerUnitBase: 20,
          unitsPerBase: 20,
          unitLabel: 'min'
        }
      });
    });

    // Editar título y razón proporcional del premio activo -> debe sincronizar autoLiquidation
    let editRes;
    act(() => {
      editRes = appContextValue.saveReward({
        id: 'rew-prop-tv',
        title: 'Minutos de Consola o TV',
        pointsCost: 15,
        iconSvg: '📺',
        availableFor: 'all',
        isProportional: true,
        proportionalType: 'time_minutes',
        pointsPerUnitBase: 10,
        unitsPerBase: 15,
        unitLabel: 'min'
      });
    });
    expect(editRes.ok).toBe(true);
    expect(appContextValue.data.family.autoLiquidation.rewardTitle).toBe('Minutos de Consola o TV');
    expect(appContextValue.data.family.autoLiquidation.pointsPerUnitBase).toBe(10);
    expect(appContextValue.data.family.autoLiquidation.unitsPerBase).toBe(15);

    // Intentar desactivar isProportional mientras es el premio activo de daily_reset -> rechazado
    let blockedRes;
    act(() => {
      blockedRes = appContextValue.saveReward({
        id: 'rew-prop-tv',
        title: 'Minutos de Consola o TV',
        pointsCost: 15,
        iconSvg: '📺',
        availableFor: 'all',
        isProportional: false
      });
    });
    expect(blockedRes.ok).toBe(false);
    expect(blockedRes.error).toMatch(/premio proporcional obligatorio/i);
  });

  it('Escenario 10: Dar Cupón desde cada recompensa, sin formulario redundante ni Historial de Cupones en Premios, y toast Deshacer [REQ-REW-009]', async () => {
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

    await unlockParentMode('rewards');

    // Ya no debe existir el formulario inline "Otorgar Cupón Directo" ni "Historial de Cupones"
    expect(screen.queryByText(/Otorgar Cupón Directo/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Historial de Cupones/i)).not.toBeInTheDocument();

    // Pulsar "Dar Cupón" en "30 mins de Consola"
    fireEvent.click(screen.getByRole('button', { name: /Dar cupón 30 mins de Consola/i }));
    await waitFor(() => {
      expect(screen.getByText(/Asignar como Cupón/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirmar y Dar Cupón/i }));

    await waitFor(() => {
      expect(appContextValue.data.coupons.length).toBe(1);
      expect(screen.getByText(/entregado a Mateo/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Deshacer/i })).toBeInTheDocument();
    });

    // Probar Deshacer en el toast
    fireEvent.click(screen.getByRole('button', { name: /Deshacer/i }));
    await waitFor(() => {
      const cpn = appContextValue.data.coupons[0];
      expect(cpn.status).toBe('revoked');
    });
  });

  it('Escenario 11: Marcar cupón como utilizado mantiene la tarjeta en verde y muestra Revertir [REQ-REW-009]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const nowIso = new Date().toISOString();
    const todayStr = nowIso.slice(0, 10);

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      coupons: [
        {
          id: 'cpn-use-1',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-2',
          rewardTitle: 'Elegir el postre del domingo',
          iconSvg: '🍦',
          origin: 'parent_gift',
          pointsSpent: 0,
          status: 'active',
          issuedAt: nowIso,
          issuedDate: todayStr,
          issuedBy: 'Papá (Juan)'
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

    await unlockParentMode('rewards');

    const card = screen.getByTestId('coupon-card-cpn-use-1');
    expect(within(card).getByRole('button', { name: /Marcar Utilizado/i })).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: /Eliminar Cupón/i })).toBeInTheDocument();

    fireEvent.click(within(card).getByRole('button', { name: /Marcar Utilizado/i }));

    await waitFor(() => {
      expect(card).toHaveClass('bg-emerald-50/90');
      expect(within(card).queryByRole('button', { name: /Eliminar Cupón/i })).not.toBeInTheDocument();
      expect(within(card).getByRole('button', { name: /Revertir/i })).toBeInTheDocument();
      expect(appContextValue.data.coupons[0].status).toBe('used');
    });

    // Pulsar Revertir devuelve el cupón a activo
    fireEvent.click(within(card).getByRole('button', { name: /Revertir/i }));
    await waitFor(() => {
      expect(appContextValue.data.coupons[0].status).toBe('active');
      expect(within(card).getByRole('button', { name: /Marcar Utilizado/i })).toBeInTheDocument();
    });
  });

  it('Escenario 12: Eliminar cupón con costo pregunta explícitamente si reembolsar puntos [REQ-REW-009]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const nowIso = new Date().toISOString();
    const todayStr = nowIso.slice(0, 10);

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      coupons: [
        {
          id: 'cpn-paid-1',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-2',
          rewardTitle: 'Elegir el postre del domingo',
          iconSvg: '🍦',
          origin: 'redemption',
          pointsSpent: 80,
          status: 'active',
          issuedAt: nowIso,
          issuedDate: todayStr,
          issuedBy: 'Papá (Juan)'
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

    await unlockParentMode('rewards');
    const beforePoints = appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints;

    const card = screen.getByTestId('coupon-card-cpn-paid-1');
    fireEvent.click(within(card).getByRole('button', { name: /Eliminar Cupón/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Eliminar sin reembolsar/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Eliminar y devolver \+80 pts/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Eliminar y devolver \+80 pts/i }));

    await waitFor(() => {
      const cpn = appContextValue.data.coupons.find(c => c.id === 'cpn-paid-1');
      expect(cpn.status).toBe('revoked');
      expect(cpn.refundedPoints).toBe(80);
      const afterPoints = appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints;
      expect(afterPoints).toBe(beforePoints + 80);
    });
  });

  it('Escenario 13: Accesos rápidos compactos Dar Bono y Sanción en Premios reutilizan QuickPointsModal [REQ-GAM-001] [REQ-GAM-002]', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    await unlockParentMode('rewards');

    // Abrir QuickPointsModal en modo Bono desde Premios
    fireEvent.click(screen.getByRole('button', { name: /Dar Bono \(puntos\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/Otorgar Bono Rápido/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));

    // Abrir QuickPointsModal en modo Sanción desde Premios
    fireEvent.click(screen.getByRole('button', { name: /Sanción \(puntos\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/Aplicar Sanción de Puntos/i)).toBeInTheDocument();
    });
  });

  it('Escenario 14: Bloqueo múltiple con buscador desde Inicio 360° y protección de premios ya bloqueados [REQ-REW-004]', async () => {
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

    await unlockParentMode('parent_dash');

    // Abrir Bloquear Premio desde Inicio 360°
    fireEvent.click(screen.getByRole('button', { name: /Bloquear Premio/i }));
    await waitFor(() => {
      expect(screen.getByText(/🔒 Bloquear Premios/i)).toBeInTheDocument();
    });

    // El premio ya bloqueado ("Salida al parque") aparece deshabilitado con marca "Ya bloqueado"
    const alreadyLockedOption = screen.getByRole('checkbox', { name: /Salida al parque/i });
    expect(alreadyLockedOption).toBeDisabled();
    expect(within(alreadyLockedOption).getByText(/Ya bloqueado/i)).toBeInTheDocument();

    // Filtrar por texto y seleccionar "30 mins de Consola"
    const searchInput = screen.getByLabelText(/Buscar premio/i);
    fireEvent.change(searchInput, { target: { value: 'Consola' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /30 mins de Consola/i }));

    // Limpiar filtro y seleccionar también "Elegir el postre del domingo"
    fireEvent.change(searchInput, { target: { value: 'postre' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /Elegir el postre del domingo/i }));

    // Seleccionar duración y motivo, confirmar
    fireEvent.click(screen.getByRole('button', { name: '1 Semana' }));
    const reasonInput = screen.getByPlaceholderText(/Descanso por semana/i);
    fireEvent.change(reasonInput, { target: { value: 'Semana de exámenes' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Bloqueo \(2\)/i }));

    await waitFor(() => {
      expect(appContextValue.data.rewards.find(r => r.id === 'rew-1').isLocked).toBe(true);
      expect(appContextValue.data.rewards.find(r => r.id === 'rew-2').isLocked).toBe(true);
      // Salida al parque sigue bloqueado (nunca se desbloqueó por accidente)
      expect(appContextValue.data.rewards.find(r => r.id === 'rew-3').isLocked).toBe(true);
      expect(appContextValue.data.rewards.find(r => r.id === 'rew-1').lockReason).toBe('Semana de exámenes');
    });

    // Al reabrir el modal, duración y motivo vuelven limpios a sus valores por defecto
    fireEvent.click(screen.getByRole('button', { name: /Bloquear Premio/i }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Descanso por semana/i)).toHaveValue('');
    });
  });

  it('Escenario 15: Dar Cupón con buscador desde Inicio 360° y Premios excluyendo bloqueados y recalculando hijo [REQ-REW-009]', async () => {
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

    await unlockParentMode('parent_dash');

    // Crear un premio exclusivo para Sofía
    act(() => {
      appContextValue.saveReward({
        title: 'Clase especial de arte',
        iconSvg: '🎨',
        pointsCost: 25,
        availableFor: 'child-sofia'
      });
    });

    // Abrir Dar Cupón desde Inicio 360°
    fireEvent.click(screen.getByRole('button', { name: /Dar Cupón/i }));
    await waitFor(() => {
      expect(screen.getByText(/Busca y elige un premio desbloqueado/i)).toBeInTheDocument();
    });

    // Premio bloqueado ("Salida al parque") está deshabilitado con advertencia
    const lockedBtn = screen.getByRole('button', { name: /Salida al parque/i });
    expect(lockedBtn).toBeDisabled();
    expect(screen.getByText(/Los premios bloqueados no se pueden dar como cupón/i)).toBeInTheDocument();

    // Seleccionar primero un premio para todos y elegir Mateo dentro del modal
    const modalForm = screen.getByLabelText(/Buscar premio/i).closest('form');
    const searchInput = screen.getByLabelText(/Buscar premio/i);
    fireEvent.change(searchInput, { target: { value: 'Consola' } });
    fireEvent.click(within(modalForm).getByRole('button', { name: /30 mins de Consola/i }));
    fireEvent.click(within(modalForm).getByRole('button', { name: /Mateo/i }));

    // Cambiar a premio exclusivo de Sofía -> debe recalcular automáticamente a Sofía
    fireEvent.change(searchInput, { target: { value: 'arte' } });
    fireEvent.click(within(modalForm).getByRole('button', { name: /Clase especial de arte/i }));

    await waitFor(() => {
      expect(within(modalForm).queryByRole('button', { name: /^🦁\s*Mateo$/i })).not.toBeInTheDocument();
      expect(within(modalForm).getByRole('button', { name: /^🦄\s*Sofía$/i })).toBeInTheDocument();
    });

    fireEvent.click(within(modalForm).getByRole('button', { name: /Confirmar y Dar Cupón/i }));

    await waitFor(() => {
      const granted = appContextValue.data.coupons.find(
        c => c.rewardTitle === 'Clase especial de arte'
      );
      expect(granted).toBeDefined();
      expect(granted.childId).toBe('child-sofia');
    });

    // En Premios, el botón superior Dar Cupón también abre el selector y el de tarjetas bloqueadas está deshabilitado
    fireEvent.click(screen.getAllByRole('button', { name: /Premios/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Catálogo de Recompensas/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Dar cupón Salida al parque/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Dar Cupón \(buscar premio\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/Busca y elige un premio desbloqueado/i)).toBeInTheDocument();
    });
  });

  it('Escenario 16: Toast Deshacer al Revertir (preservando usedAt/usedBy) y al Eliminar cupón con reembolso append-only [REQ-REW-009]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const { getLocalDateFromIso } = await import('../../utils/dateFormat');
    const nowIso = new Date().toISOString();
    const todayStr = getLocalDateFromIso(nowIso);
    const originalUsedAt = new Date(Date.now() - 3600 * 1000).toISOString();

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      coupons: [
        {
          id: 'cpn-used-undo',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-2',
          rewardTitle: 'Postre ya usado',
          iconSvg: '🍦',
          origin: 'parent_gift',
          pointsSpent: 0,
          status: 'used',
          issuedAt: originalUsedAt,
          issuedDate: todayStr,
          issuedBy: 'Papá (Juan)',
          usedAt: originalUsedAt,
          usedBy: 'Mamá (Ana)'
        },
        {
          id: 'cpn-del-undo',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-1',
          rewardTitle: 'Consola pagada',
          iconSvg: '🎮',
          origin: 'redemption',
          pointsSpent: 50,
          status: 'active',
          issuedAt: nowIso,
          issuedDate: todayStr,
          issuedBy: 'Papá (Juan)'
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

    await unlockParentMode('rewards');
    const initialPoints = appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints;

    // 1. Revertir sin modal -> toast Deshacer restaura usedAt y usedBy originales
    const usedCard = screen.getByTestId('coupon-card-cpn-used-undo');
    fireEvent.click(within(usedCard).getByRole('button', { name: /Revertir/i }));

    await waitFor(() => {
      expect(appContextValue.data.coupons.find(c => c.id === 'cpn-used-undo').status).toBe('active');
      expect(screen.getByRole('button', { name: /Deshacer/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Deshacer/i }));

    await waitFor(() => {
      const restored = appContextValue.data.coupons.find(c => c.id === 'cpn-used-undo');
      expect(restored.status).toBe('used');
      expect(restored.usedAt).toBe(originalUsedAt);
      expect(restored.usedBy).toBe('Mamá (Ana)');
    });

    // 2. Eliminar cupón con reembolso -> toast Deshacer restaura cupón y deja ledger append-only
    const paidCard = screen.getByTestId('coupon-card-cpn-del-undo');
    fireEvent.click(within(paidCard).getByRole('button', { name: /Eliminar Cupón/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Eliminar y devolver \+50 pts/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Eliminar y devolver \+50 pts/i }));

    await waitFor(() => {
      expect(appContextValue.data.coupons.find(c => c.id === 'cpn-del-undo').status).toBe('revoked');
      expect(appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints).toBe(initialPoints + 50);
      expect(screen.getByRole('button', { name: /Deshacer/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Deshacer/i }));

    await waitFor(() => {
      const restoredPaid = appContextValue.data.coupons.find(c => c.id === 'cpn-del-undo');
      expect(restoredPaid.status).toBe('active');
      expect(restoredPaid.refundedPoints).toBe(0);
      expect(appContextValue.data.children.find(c => c.id === 'child-mateo').currentPoints).toBe(initialPoints);

      const refundTx = appContextValue.data.transactions.find(
        t => t.type === 'refund_reversal' && t.sourceRefId === 'cpn-del-undo'
      );
      expect(refundTx).toBeDefined();
      expect(refundTx.isReversed).toBe(true);

      const undoTx = appContextValue.data.transactions.find(
        t => t.type === 'retroactive_adjustment' && t.sourceRefId === refundTx.id && t.points === -50
      );
      expect(undoTx).toBeDefined();
    });
  });

  it('Escenario 17: Modo Niños Mis Cupones Ganados muestra activos + usados/eliminados de hoy y selector de fecha histórico [REQ-REW-009] [REQ-CAL-007]', async () => {
    const { INITIAL_DATA } = await import('../../data/initialData');
    const { getLocalDateFromIso, shiftDateStr } = await import('../../utils/dateFormat');
    const now = new Date();
    const nowIso = now.toISOString();
    const todayStr = getLocalDateFromIso(nowIso);
    const yesterdayStr = shiftDateStr(todayStr, -1);
    const [yy, ym, yd] = yesterdayStr.split('-').map(Number);
    const yesterdayIso = new Date(yy, ym - 1, yd, 14, 0, 0).toISOString();

    localStorage.setItem('kidstaskapp_state_v1', JSON.stringify({
      ...INITIAL_DATA,
      coupons: [
        {
          id: 'cpn-kid-active-old',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-1',
          rewardTitle: 'Cupón activo de ayer',
          iconSvg: '🎮',
          origin: 'parent_gift',
          pointsSpent: 0,
          status: 'active',
          issuedAt: yesterdayIso,
          issuedDate: yesterdayStr,
          issuedBy: 'Papá (Juan)'
        },
        {
          id: 'cpn-kid-used-today',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-2',
          rewardTitle: 'Helado disfrutado hoy',
          iconSvg: '🍦',
          origin: 'parent_gift',
          pointsSpent: 0,
          status: 'used',
          issuedAt: nowIso,
          issuedDate: todayStr,
          issuedBy: 'Papá (Juan)',
          usedAt: nowIso,
          usedBy: 'Papá (Juan)'
        },
        {
          id: 'cpn-kid-revoked-today',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-2',
          rewardTitle: 'Premio eliminado hoy',
          iconSvg: '🎟️',
          origin: 'redemption',
          pointsSpent: 40,
          refundedPoints: 40,
          status: 'revoked',
          issuedAt: nowIso,
          issuedDate: todayStr,
          issuedBy: 'Papá (Juan)',
          revokedAt: nowIso,
          revokedBy: 'Papá (Juan)'
        },
        {
          id: 'cpn-kid-used-yesterday',
          familyId: 'fam-rodriguez',
          childId: 'child-mateo',
          rewardId: 'rew-2',
          rewardTitle: 'Cupón ganado y usado ayer',
          iconSvg: '🍿',
          origin: 'parent_gift',
          pointsSpent: 0,
          status: 'used',
          issuedAt: yesterdayIso,
          issuedDate: yesterdayStr,
          issuedBy: 'Papá (Juan)',
          usedAt: yesterdayIso,
          usedBy: 'Mamá (Ana)'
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
      expect(screen.getByText(/¡Hola,\s*Mateo!/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Premios 🎁/i }));
    await waitFor(() => {
      expect(screen.getByText(/Mis Cupones Ganados/i)).toBeInTheDocument();
    });

    // Diferenciación explícita con Logros
    expect(screen.getByText(/Las tareas y estrellas diarias están en/i)).toBeInTheDocument();

    // En HOY se muestran: activo ganado ayer + usado hoy + eliminado hoy (NO el usado ayer)
    expect(screen.getByTestId('kid-coupon-card-cpn-kid-active-old')).toBeInTheDocument();
    expect(screen.getByTestId('kid-coupon-card-cpn-kid-used-today')).toBeInTheDocument();
    const revokedCard = screen.getByTestId('kid-coupon-card-cpn-kid-revoked-today');
    expect(revokedCard).toBeInTheDocument();
    expect(within(revokedCard).getByText(/Eliminado por papás/i)).toBeInTheDocument();
    expect(within(revokedCard).getByText(/\+40 pts/i)).toBeInTheDocument();
    expect(screen.queryByTestId('kid-coupon-card-cpn-kid-used-yesterday')).not.toBeInTheDocument();

    // Día siguiente está deshabilitado cuando se ve HOY
    expect(screen.getByRole('button', { name: /Día siguiente/i })).toBeDisabled();

    // Navegar al día anterior
    fireEvent.click(screen.getByRole('button', { name: /Día anterior/i }));

    await waitFor(() => {
      // Botón Hoy aparece y muestra sin duplicados los cupones de ayer
      expect(screen.getByRole('button', { name: /^Hoy$/i })).toBeInTheDocument();
      const oldActiveCard = screen.getByTestId('kid-coupon-card-cpn-kid-active-old');
      expect(within(oldActiveCard).getByText(/Ganado este día • Sigue activo/i)).toBeInTheDocument();
      const usedYestCard = screen.getByTestId('kid-coupon-card-cpn-kid-used-yesterday');
      expect(within(usedYestCard).getByText(/Ganado y usado este día/i)).toBeInTheDocument();
      expect(screen.queryByTestId('kid-coupon-card-cpn-kid-used-today')).not.toBeInTheDocument();
      expect(screen.queryByTestId('kid-coupon-card-cpn-kid-revoked-today')).not.toBeInTheDocument();
    });

    // Solo una tarjeta para "cpn-kid-used-yesterday" (sin duplicado)
    expect(screen.getAllByTestId('kid-coupon-card-cpn-kid-used-yesterday')).toHaveLength(1);

    // Volver a HOY con el botón rápido
    fireEvent.click(screen.getByRole('button', { name: /^Hoy$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('kid-coupon-card-cpn-kid-used-today')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Día siguiente/i })).toBeDisabled();
    });
  });
});
