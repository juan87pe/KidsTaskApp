import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { INITIAL_DATA } from '../data/initialData';
import { generateSalt, hashPin, verifyPinHash } from '../utils/pinCrypto';
import { calculateLevelFromPoints, projectChildFromLedger } from '../utils/ledger';

const AppContext = createContext();

const STORAGE_KEY = 'kidstaskapp_state_v1';
const LOCKOUT_STORAGE_KEY = 'kidstaskapp_pin_lockout_v1';
const BACKOFF_SECONDS = [30, 120, 300];

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadLockoutState() {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { failedAttempts: 0, lockedUntil: null, lockoutTier: 0 };
}

function saveLockoutState(state) {
  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export const AppProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        const todayStr = getTodayStr();
        const pointsRule = parsed.family?.pointsRule || 'continuous';
        const transactions = parsed.transactions || [];
        return {
          ...parsed,
          children: (parsed.children || []).map(c =>
            projectChildFromLedger(c, transactions, pointsRule, todayStr)
          )
        };
      }
    } catch (e) {
      console.warn('Failed reading localStorage, using initial seed data', e);
    }
    const todayStr = getTodayStr();
    const pointsRule = INITIAL_DATA.family?.pointsRule || 'continuous';
    return {
      ...INITIAL_DATA,
      lastResetDate: INITIAL_DATA.lastResetDate || todayStr,
      children: INITIAL_DATA.children.map(c =>
        projectChildFromLedger(c, INITIAL_DATA.transactions, pointsRule, todayStr)
      )
    };
  });

  // Navigation & Role State ('profile_select' | 'child' | 'parent')
  const [activeRole, setActiveRole] = useState('profile_select');
  const [activeChildId, setActiveChildId] = useState('child-mateo');
  const [activeParentTab, setActiveParentTab] = useState('parent_dash');
  const [activeKidTab, setActiveKidTab] = useState('kid_home');

  // Modals & Overlays
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinCallbackTarget, setPinCallbackTarget] = useState(null);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState('2026-08-25');
  const [activeChildControlId, setActiveChildControlId] = useState('child-mateo');
  const [pinLockout, setPinLockout] = useState(() => loadLockoutState());

  // Reconcile children balances from transactions ledger (Hybrid Model E-5)
  const reconcileWithLedger = useCallback((nextState, todayStr = getTodayStr()) => {
    const pointsRule = nextState.family?.pointsRule || 'continuous';
    const transactions = nextState.transactions || [];
    return {
      ...nextState,
      children: (nextState.children || []).map(c =>
        projectChildFromLedger(c, transactions, pointsRule, todayStr)
      )
    };
  }, []);

  // Migrate legacy plaintext masterPin to salted SHA-256 hash on mount
  useEffect(() => {
    let cancelled = false;
    const fam = data.family || {};
    if (!fam.masterPinHash && fam.masterPin) {
      const salt = generateSalt();
      hashPin(fam.masterPin, salt).then((digest) => {
        if (cancelled) return;
        setData(prev => {
          if (prev.family?.masterPinHash) return prev;
          const { masterPin: _removed, ...restFamily } = prev.family || {};
          return {
            ...prev,
            family: {
              ...restFamily,
              masterPinHash: digest,
              masterPinSalt: salt
            }
          };
        });
      });
    }
    return () => {
      cancelled = true;
    };
  }, [data.family?.masterPinHash, data.family?.masterPin]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving state', e);
    }
  }, [data]);

  // Helper getters
  const activeChild = data.children.find(c => c.id === activeChildId) || data.children[0];
  const controlChild = data.children.find(c => c.id === activeChildControlId) || data.children[0];
  const activeTutor = data.tutors.find(t => t.id === data.family.activeTutorId) || data.tutors[0];

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // safe fallback
    }
  };

  // Switch to Child Profile
  const selectChildProfile = (childId) => {
    setActiveChildId(childId);
    setActiveChildControlId(childId);
    setActiveRole('child');
    setActiveKidTab('kid_home');
  };

  // Request PIN to enter Parent Mode
  const openParentGate = (targetTab = 'parent_dash') => {
    setPinCallbackTarget(targetTab);
    setIsPinModalOpen(true);
  };

  const getRemainingLockoutSeconds = useCallback(() => {
    if (!pinLockout?.lockedUntil) return 0;
    const diff = Math.ceil((pinLockout.lockedUntil - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  }, [pinLockout]);

  const verifyPin = async (enteredPin) => {
    const remaining = getRemainingLockoutSeconds();
    if (remaining > 0) {
      return { ok: false, lockedSeconds: remaining };
    }

    const fam = data.family || {};
    let isMatch = false;
    if (fam.masterPinHash && fam.masterPinSalt) {
      isMatch = await verifyPinHash(enteredPin, fam.masterPinHash, fam.masterPinSalt);
    } else if (fam.masterPin) {
      isMatch = String(enteredPin) === String(fam.masterPin);
    }

    if (isMatch) {
      const cleared = { failedAttempts: 0, lockedUntil: null, lockoutTier: 0 };
      setPinLockout(cleared);
      saveLockoutState(cleared);
      setIsPinModalOpen(false);
      setActiveRole('parent');
      if (pinCallbackTarget) {
        setActiveParentTab(pinCallbackTarget);
      }
      return { ok: true, lockedSeconds: 0 };
    }

    const nextAttempts = (pinLockout.failedAttempts || 0) + 1;
    let nextLockout = { ...pinLockout, failedAttempts: nextAttempts };
    if (nextAttempts >= 3) {
      const tier = pinLockout.lockoutTier || 0;
      const secs = BACKOFF_SECONDS[Math.min(tier, BACKOFF_SECONDS.length - 1)];
      nextLockout = {
        failedAttempts: 0,
        lockedUntil: Date.now() + secs * 1000,
        lockoutTier: tier + 1
      };
    }
    setPinLockout(nextLockout);
    saveLockoutState(nextLockout);
    const secsLeft = nextLockout.lockedUntil
      ? Math.max(0, Math.ceil((nextLockout.lockedUntil - Date.now()) / 1000))
      : 0;
    return { ok: false, lockedSeconds: secsLeft };
  };

  const resetMasterPinAndUnlock = async (newPin) => {
    const salt = generateSalt();
    const digest = await hashPin(newPin, salt);
    setData(prev => {
      const { masterPin: _removed, ...restFamily } = prev.family || {};
      return {
        ...prev,
        family: {
          ...restFamily,
          masterPinHash: digest,
          masterPinSalt: salt
        }
      };
    });
    const cleared = { failedAttempts: 0, lockedUntil: null, lockoutTier: 0 };
    setPinLockout(cleared);
    saveLockoutState(cleared);
    setIsPinModalOpen(false);
    setActiveRole('parent');
    if (pinCallbackTarget) {
      setActiveParentTab(pinCallbackTarget);
    }
    return true;
  };

  // Real WebAuthn registration & verification (REQ-AUTH-009)
  const registerWebAuthn = async () => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    if (typeof navigator === 'undefined' || !navigator.credentials?.create || typeof window.PublicKeyCredential === 'undefined') {
      return { ok: false, error: 'Este navegador no soporta autenticación biométrica WebAuthn.' };
    }
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const userId = new TextEncoder().encode(data.family?.id || 'fam-rodriguez');
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'KidsTaskApp' },
          user: { id: userId, name: 'parent@kidstaskapp.local', displayName: activeTutor?.name || 'Padres' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
          timeout: 60000
        }
      });
      if (!cred) return { ok: false, error: 'No se completó el registro biométrico.' };
      const rawId = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
      setData(prev => ({
        ...prev,
        family: { ...prev.family, webAuthnCredentialId: rawId }
      }));
      return { ok: true, credentialId: rawId };
    } catch (err) {
      return { ok: false, error: err?.message || 'Error al registrar biometría.' };
    }
  };

  const verifyWebAuthn = async () => {
    const credId = data.family?.webAuthnCredentialId;
    if (!credId) {
      return { ok: false, error: 'No hay credencial biométrica registrada en Ajustes del Hogar.' };
    }
    if (typeof navigator === 'undefined' || !navigator.credentials?.get) {
      return { ok: false, error: 'Este navegador no soporta WebAuthn.' };
    }
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const rawIdBytes = Uint8Array.from(atob(credId), c => c.charCodeAt(0));
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ id: rawIdBytes, type: 'public-key' }],
          userVerification: 'required',
          timeout: 60000
        }
      });
      if (!assertion) return { ok: false, error: 'Verificación biométrica cancelada.' };
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Falló la verificación biométrica.' };
    }
  };

  const logoutToProfileSelect = () => {
    setActiveRole('profile_select');
  };

  // ----------------------------------------------------
  // HELPERS FOR POINTS, LEVELS & TEMPORAL SCHEDULING
  // ----------------------------------------------------
  const calculateLevel = (totalPoints) => calculateLevelFromPoints(totalPoints);

  const isAssignmentPausedNow = (assignment, targetDateStr = getTodayStr()) => {
    return Boolean(assignment?.isPaused && assignment?.pausedUntil && assignment.pausedUntil > targetDateStr);
  };

  const isAssignmentSkippedOnDate = (assignment, targetDateStr = getTodayStr()) => {
    return assignment?.skippedDate === targetDateStr;
  };

  const shouldScheduleApplyOnDate = (assignment, targetDateStr) => {
    if (!assignment) return false;
    if (isAssignmentSkippedOnDate(assignment, targetDateStr)) return false;
    if (isAssignmentPausedNow(assignment, targetDateStr)) return false;
    const type = assignment.scheduleType || 'daily';
    if (type === 'daily') return true;
    if (type === 'today') {
      return !assignment.scheduleDetails || assignment.scheduleDetails === targetDateStr;
    }
    const targetDate = new Date(targetDateStr + 'T12:00:00');
    const dayOfWeek = targetDate.getDay();
    if (type === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
    if (type === 'weekly') {
      const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const dayName = dayNames[dayOfWeek];
      const details = assignment.scheduleDetails || '';
      return Array.isArray(details) ? details.includes(dayName) : details.includes(dayName);
    }
    if (type === 'specific_date') {
      return assignment.scheduleDetails === targetDateStr;
    }
    if (type === 'date_range') {
      if (typeof assignment.scheduleDetails === 'object' && assignment.scheduleDetails !== null) {
        const { start, end } = assignment.scheduleDetails;
        return (!start || targetDateStr >= start) && (!end || targetDateStr <= end);
      }
      const parts = String(assignment.scheduleDetails || '').split(' al ');
      if (parts.length === 2) {
        return targetDateStr >= parts[0].trim() && targetDateStr <= parts[1].trim();
      }
      return true;
    }
    return true;
  };

  // ----------------------------------------------------
  // TASK ASSIGNMENTS & REORDERING
  // ----------------------------------------------------

  // Child marks "¡Ya la hice! 🚀"
  const markTaskAsRequestedByKid = (assignmentId) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setData(prev => ({
      ...prev,
      todayAssignments: prev.todayAssignments.map(asg => {
        if (asg.id === assignmentId && asg.approvalMode !== 'parent_only') {
          return {
            ...asg,
            status: 'requested',
            completedAt: timeStr
          };
        }
        return asg;
      })
    }));

    triggerConfetti();
  };

  // Parent approves single task
  const approveTask = (assignmentId) => {
    if (activeRole !== 'parent') return;

    setData(prev => {
      const task = prev.todayAssignments.find(a => a.id === assignmentId);
      if (!task || task.status === 'approved') return prev;
      const todayStr = getTodayStr();

      const updatedAssignments = prev.todayAssignments.map(asg =>
        asg.id === assignmentId
          ? {
              ...asg,
              status: 'approved',
              completedAt: asg.completedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              approvedBy: activeTutor?.name || 'Papás'
            }
          : asg
      );

      const newTx = {
        id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId: task.childId,
        type: 'task_reward',
        points: task.points,
        reason: `Aprobación de tarea: ${task.title}`,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: activeTutor?.name || 'Papás',
        isReversed: false,
        sourceRefId: task.id
      };

      return reconcileWithLedger({
        ...prev,
        todayAssignments: updatedAssignments,
        transactions: [...(prev.transactions || []), newTx]
      }, todayStr);
    });

    triggerConfetti();
  };

  // Parent rejects single task
  const rejectTask = (assignmentId) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      todayAssignments: prev.todayAssignments.map(asg =>
        asg.id === assignmentId ? { ...asg, status: 'pending' } : asg
      )
    }));
  };

  // Parent direct toggle (check/uncheck on ChildDailyControlView)
  const toggleTaskDirectly = (assignmentId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const task = prev.todayAssignments.find(a => a.id === assignmentId);
      if (!task) return prev;

      const isApproved = task.status === 'approved';
      const pointsDiff = isApproved ? -task.points : task.points;
      const newStatus = isApproved ? 'pending' : 'approved';
      const todayStr = getTodayStr();

      const updatedAssignments = prev.todayAssignments.map(asg =>
        asg.id === assignmentId
          ? {
              ...asg,
              status: newStatus,
              approvedBy: isApproved ? null : (activeTutor?.name || 'Papás'),
              completedAt: isApproved ? null : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          : asg
      );

      const newTx = {
        id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId: task.childId,
        type: isApproved ? 'retroactive_adjustment' : 'task_reward',
        points: pointsDiff,
        reason: isApproved ? `Reversión de tarea: ${task.title}` : `Validación directa: ${task.title}`,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: activeTutor?.name || 'Papás',
        isReversed: false,
        sourceRefId: task.id
      };

      return reconcileWithLedger({
        ...prev,
        todayAssignments: updatedAssignments,
        transactions: [...(prev.transactions || []), newTx]
      }, todayStr);
    });
  };

  // Approve all pending tasks
  const approveAllPendingTasks = () => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const newTransactions = [];
      const todayStr = getTodayStr();

      const updatedAssignments = prev.todayAssignments.map(asg => {
        if (asg.status === 'requested') {
          newTransactions.push({
            id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            familyId: prev.family?.id || 'fam-1',
            childId: asg.childId,
            type: 'task_reward',
            points: asg.points,
            reason: `Aprobación masiva: ${asg.title}`,
            date: todayStr,
            timestamp: new Date().toISOString(),
            actor: activeTutor?.name || 'Papás',
            isReversed: false,
            sourceRefId: asg.id
          });
          return {
            ...asg,
            status: 'approved',
            approvedBy: activeTutor?.name || 'Papás'
          };
        }
        return asg;
      });

      return reconcileWithLedger({
        ...prev,
        todayAssignments: updatedAssignments,
        transactions: [...(prev.transactions || []), ...newTransactions]
      }, todayStr);
    });

    triggerConfetti();
  };

  // Reorder task within child's day (arrow buttons)
  const moveTaskOrder = (assignmentId, direction) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const targetTask = prev.todayAssignments.find(a => a.id === assignmentId);
      const targetChildId = targetTask?.childId || activeChildControlId;
      const childTasks = prev.todayAssignments
        .filter(a => a.childId === targetChildId)
        .sort((a, b) => a.orderIndex - b.orderIndex);

      const index = childTasks.findIndex(a => a.id === assignmentId);
      if (index < 0) return prev;

      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= childTasks.length) return prev;

      const swapped = [...childTasks];
      const [moved] = swapped.splice(index, 1);
      swapped.splice(targetIndex, 0, moved);

      const reindexed = swapped.map((t, idx) => ({ ...t, orderIndex: idx + 1 }));

      const updatedAssignments = prev.todayAssignments.map(asg => {
        const matched = reindexed.find(ct => ct.id === asg.id);
        return matched || asg;
      });

      return { ...prev, todayAssignments: updatedAssignments };
    });
  };

  // Reorder tasks by ordered array of IDs (Drag & Drop REQ-TASK-002)
  const reorderTasks = (childId, orderedTaskIds) => {
    if (activeRole !== 'parent') return;
    if (!Array.isArray(orderedTaskIds) || orderedTaskIds.length === 0) return;
    setData(prev => {
      const orderMap = new Map(orderedTaskIds.map((id, idx) => [id, idx + 1]));
      return {
        ...prev,
        todayAssignments: prev.todayAssignments.map(asg => {
          if (asg.childId === childId && orderMap.has(asg.id)) {
            return { ...asg, orderIndex: orderMap.get(asg.id) };
          }
          return asg;
        })
      };
    });
  };

  // Quick inline edit of a daily task without mutating masterTasks (REQ-TASK-009)
  const editDailyTask = (assignmentId, updates) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      todayAssignments: prev.todayAssignments.map(asg => {
        if (asg.id === assignmentId) {
          return {
            ...asg,
            title: updates.title !== undefined ? updates.title : asg.title,
            points: updates.points !== undefined ? Math.max(0, Number(updates.points) || 0) : asg.points,
            note: updates.note !== undefined ? updates.note : asg.note
          };
        }
        return asg;
      })
    }));
  };

  // Delete task from child's day and renormalize orderIndex (1..N)
  const removeTaskFromDay = (assignmentId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const taskToRemove = prev.todayAssignments.find(a => a.id === assignmentId);
      const filtered = prev.todayAssignments.filter(a => a.id !== assignmentId);
      if (!taskToRemove) return { ...prev, todayAssignments: filtered };

      const childTasks = filtered
        .filter(a => a.childId === taskToRemove.childId)
        .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

      const reindexedChildTasks = childTasks.map((t, idx) => ({ ...t, orderIndex: idx + 1 }));

      const updatedAssignments = filtered.map(a => {
        if (a.childId === taskToRemove.childId) {
          const matched = reindexedChildTasks.find(ct => ct.id === a.id);
          return matched || a;
        }
        return a;
      });

      return { ...prev, todayAssignments: updatedAssignments };
    });
  };

  // Add a quick one-off task directly to child's day
  const addQuickTaskToChildDay = (childId, taskData) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const childTasks = prev.todayAssignments.filter(a => a.childId === childId);
      const currentMax = childTasks.reduce((max, a) => Math.max(max, a.orderIndex || 0), 0);
      const nextOrder = currentMax + 1;
      const todayStr = getTodayStr();

      const newTask = {
        id: `asg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        masterTaskId: taskData.masterTaskId || null,
        date: todayStr,
        title: taskData.title,
        points: Number(taskData.points) || 20,
        approvalMode: taskData.approvalMode || 'kid_request',
        iconSvg: taskData.iconSvg || '⭐',
        orderIndex: nextOrder,
        status: 'pending',
        note: taskData.note || '',
        completedAt: null,
        instanceTag: taskData.instanceTag || null
      };

      return {
        ...prev,
        todayAssignments: [...prev.todayAssignments, newTask]
      };
    });
  };

  // ----------------------------------------------------
  // ROUTINE & LIBRARY INJECTION WITH DUPLICATE DETECTION
  // ----------------------------------------------------

  const checkDuplicatesForRoutine = (childId, routineId) => {
    const routine = data.masterRoutines.find(r => r.id === routineId);
    if (!routine) return [];

    const existingTitles = data.todayAssignments
      .filter(a => a.childId === childId)
      .map(a => a.title.toLowerCase().trim());

    return routine.tasks.filter(t => existingTitles.includes(t.title.toLowerCase().trim()));
  };

  const checkDuplicateForMasterTask = (childId, masterTaskId) => {
    const masterTask = data.masterTasks.find(mt => mt.id === masterTaskId);
    if (!masterTask) return false;
    const taskTitle = masterTask.title.toLowerCase().trim();
    return data.todayAssignments.some(a =>
      a.childId === childId &&
      ((a.masterTaskId && a.masterTaskId === masterTaskId) ||
       (a.title && a.title.toLowerCase().trim() === taskTitle))
    );
  };

  const injectRoutine = (childId, routineId, allowDuplicates = false) => {
    if (activeRole !== 'parent') return;
    const routine = data.masterRoutines.find(r => r.id === routineId);
    if (!routine) return;

    setData(prev => {
      const existingForChild = prev.todayAssignments.filter(a => a.childId === childId);
      const existingTitles = existingForChild.map(a => a.title.toLowerCase().trim());
      const currentMaxOrder = existingForChild.reduce((max, a) => Math.max(max, a.orderIndex || 0), 0);

      const todayStr = getTodayStr();
      let addedCount = 0;
      const newAssignments = [];

      routine.tasks.forEach((t, i) => {
        const matchCount = existingTitles.filter(et => et === t.title.toLowerCase().trim()).length;
        if (matchCount > 0 && !allowDuplicates) {
          return;
        }

        const matchedMaster = prev.masterTasks.find(
          mt => mt.id === t.masterTaskId || mt.title.toLowerCase().trim() === t.title.toLowerCase().trim()
        );

        addedCount++;
        newAssignments.push({
          id: `asg-${Date.now()}-${i}`,
          familyId: prev.family?.id || 'fam-1',
          childId,
          masterTaskId: t.masterTaskId || matchedMaster?.id || null,
          date: todayStr,
          title: t.title,
          points: t.points,
          approvalMode: matchedMaster?.defaultApprovalMode || 'kid_request',
          iconSvg: t.iconSvg || '🌟',
          orderIndex: currentMaxOrder + addedCount,
          status: 'pending',
          note: `De rutina: ${routine.title}`,
          completedAt: null,
          instanceTag: matchCount > 0 ? `instance_${matchCount + 1}` : null
        });
      });

      return {
        ...prev,
        todayAssignments: [...prev.todayAssignments, ...newAssignments]
      };
    });
  };

  // Assign master task directly
  const assignMasterTaskToChild = (childId, masterTaskId, customSchedule = 'today', scheduleDetails = '', allowDuplicate = true) => {
    if (activeRole !== 'parent') return;
    const masterTask = data.masterTasks.find(mt => mt.id === masterTaskId);
    if (!masterTask) return;

    let scheduleText = 'Para el Día Actual (Hoy)';
    if (customSchedule === 'daily') scheduleText = 'Diaria continua';
    else if (customSchedule === 'weekdays') scheduleText = 'Lunes a Viernes';
    else if (customSchedule === 'weekly') scheduleText = scheduleDetails ? `Semanal (${scheduleDetails})` : 'Semanal (Días Fijos)';
    else if (customSchedule === 'specific_date') scheduleText = `Fecha (${scheduleDetails})`;
    else if (customSchedule === 'date_range') scheduleText = `Período (${scheduleDetails})`;

    const todayStr = getTodayStr();
    const effectiveDetails = customSchedule === 'today' && !scheduleDetails ? todayStr : scheduleDetails;
    const assignmentRule = {
      childId,
      scheduleType: customSchedule,
      scheduleText,
      scheduleDetails: effectiveDetails,
      isPaused: false,
      pausedUntil: null,
      skippedDate: null
    };

    setData(prev => {
      const updatedMasterTasks = prev.masterTasks.map(mt => {
        if (mt.id === masterTaskId) {
          const currentAssigned = mt.assignedChildren || [];
          const filtered = currentAssigned.filter(ac => (ac.childId || ac) !== childId);
          return {
            ...mt,
            assignedChildren: [...filtered, assignmentRule]
          };
        }
        return mt;
      });

      return { ...prev, masterTasks: updatedMasterTasks };
    });

    if (allowDuplicate && shouldScheduleApplyOnDate(assignmentRule, todayStr)) {
      const existingCount = data.todayAssignments.filter(
        a => a.childId === childId && a.title.toLowerCase().trim() === masterTask.title.toLowerCase().trim()
      ).length;
      addQuickTaskToChildDay(childId, {
        title: masterTask.title,
        points: masterTask.defaultPoints,
        approvalMode: masterTask.defaultApprovalMode,
        iconSvg: masterTask.iconSvg,
        note: masterTask.description,
        masterTaskId: masterTask.id,
        instanceTag: existingCount > 0 ? `instance_${existingCount + 1}` : null
      });
    }
  };

  const unassignChildFromTask = (masterTaskId, childId, options = {}) => {
    if (activeRole !== 'parent') return;
    const scope = options.scope || 'permanent';
    const pauseDays = options.pauseDays || 3;
    const pausedUntil = options.pausedUntil || options.pauseUntil || '';

    setData(prev => {
      const masterTask = prev.masterTasks.find(mt => mt.id === masterTaskId);
      const taskTitle = masterTask ? masterTask.title : '';

      const removeTodayUnapproved = (assignments) => {
        return assignments.filter(asg => {
          const isTargetChild = asg.childId === childId;
          const isTargetTask = (asg.masterTaskId && asg.masterTaskId === masterTaskId) ||
                               (taskTitle && asg.title?.toLowerCase() === taskTitle.toLowerCase());
          if (isTargetChild && isTargetTask && asg.status !== 'approved') {
            return false;
          }
          return true;
        });
      };

      if (scope === 'permanent') {
        const updatedMasterTasks = prev.masterTasks.map(mt => {
          if (mt.id === masterTaskId) {
            return {
              ...mt,
              assignedChildren: (mt.assignedChildren || []).filter(ac => (ac.childId || ac) !== childId)
            };
          }
          return mt;
        });

        return {
          ...prev,
          masterTasks: updatedMasterTasks,
          todayAssignments: removeTodayUnapproved(prev.todayAssignments)
        };
      }

      if (scope === 'today') {
        const todayStr = getTodayStr();
        const updatedMasterTasks = prev.masterTasks.map(mt => {
          if (mt.id === masterTaskId) {
            return {
              ...mt,
              assignedChildren: (mt.assignedChildren || []).map(ac => {
                if ((ac.childId || ac) === childId) {
                  return typeof ac === 'object'
                    ? { ...ac, skippedDate: todayStr }
                    : { childId: ac, skippedDate: todayStr };
                }
                return ac;
              })
            };
          }
          return mt;
        });

        return {
          ...prev,
          masterTasks: updatedMasterTasks,
          todayAssignments: removeTodayUnapproved(prev.todayAssignments)
        };
      }

      if (scope === 'pause') {
        const updatedMasterTasks = prev.masterTasks.map(mt => {
          if (mt.id === masterTaskId) {
            return {
              ...mt,
              assignedChildren: (mt.assignedChildren || []).map(ac => {
                if ((ac.childId || ac) === childId) {
                  const base = typeof ac === 'object' ? ac : { childId: ac };
                  return {
                    ...base,
                    isPaused: true,
                    pausedUntil,
                    pauseDays
                  };
                }
                return ac;
              })
            };
          }
          return mt;
        });

        return {
          ...prev,
          masterTasks: updatedMasterTasks,
          todayAssignments: removeTodayUnapproved(prev.todayAssignments)
        };
      }

      return prev;
    });
  };

  // Master Tasks CRUD
  const saveMasterTask = (taskData) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      if (taskData.id) {
        return {
          ...prev,
          masterTasks: prev.masterTasks.map(mt => mt.id === taskData.id ? { ...mt, ...taskData } : mt)
        };
      }
      const newTask = {
        ...taskData,
        id: `mt-${Date.now()}`,
        familyId: prev.family?.id || 'fam-1',
        defaultPoints: Number(taskData.defaultPoints) || 20,
        defaultApprovalMode: taskData.defaultApprovalMode || 'kid_request',
        iconSvg: taskData.iconSvg || '🎯',
        category: taskData.category || 'Hogar',
        description: taskData.description || '',
        assignedChildren: []
      };
      return {
        ...prev,
        masterTasks: [...prev.masterTasks, newTask]
      };
    });
  };

  const deleteMasterTask = (id) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      masterTasks: prev.masterTasks.filter(mt => mt.id !== id)
    }));
  };

  // Master Routines CRUD (preserves masterTaskId!)
  const saveMasterRoutine = (routineData) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const existingMap = new Map(
        prev.masterTasks.map(mt => [mt.title.toLowerCase().trim(), mt.id])
      );
      const newMasterTasksToAdd = [];

      const normalizedRoutineTasks = (routineData.tasks || []).map((rt, idx) => {
        const key = rt.title.toLowerCase().trim();
        let mId = rt.masterTaskId || existingMap.get(key);
        if (!mId) {
          mId = `mt-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`;
          existingMap.set(key, mId);
          newMasterTasksToAdd.push({
            id: mId,
            familyId: prev.family?.id || 'fam-1',
            title: rt.title,
            defaultPoints: rt.points || 15,
            defaultApprovalMode: 'kid_request',
            iconSvg: rt.iconSvg || '🎯',
            category: 'Rutinas',
            description: `Tarea creada para la rutina: ${routineData.title}`,
            assignedChildren: []
          });
        }
        return { ...rt, masterTaskId: mId, orderIndex: rt.orderIndex || idx + 1 };
      });

      const updatedMasterTasks = [...prev.masterTasks, ...newMasterTasksToAdd];

      if (routineData.id) {
        return {
          ...prev,
          masterTasks: updatedMasterTasks,
          masterRoutines: prev.masterRoutines.map(r =>
            r.id === routineData.id ? { ...r, ...routineData, tasks: normalizedRoutineTasks } : r
          )
        };
      }
      const newRoutine = {
        ...routineData,
        id: `mr-${Date.now()}`,
        familyId: prev.family?.id || 'fam-1',
        icon: routineData.icon || '🚀',
        tasks: normalizedRoutineTasks,
        assignedChildren: routineData.assignedChildren || prev.children.map(c => c.id),
        scheduleType: routineData.scheduleType || 'daily'
      };
      return {
        ...prev,
        masterTasks: updatedMasterTasks,
        masterRoutines: [...prev.masterRoutines, newRoutine]
      };
    });
  };

  const deleteMasterRoutine = (id) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      masterRoutines: prev.masterRoutines.filter(r => r.id !== id)
    }));
  };

  // ----------------------------------------------------
  // REWARDS & REDEMPTIONS & LOCKOUTS
  // ----------------------------------------------------

  const requestRewardRedemption = (rewardId) => {
    const reward = data.rewards.find(r => r.id === rewardId);
    if (!reward) return;

    // Auto-unlock check if lockUntil expired
    if (reward.isLocked && (!reward.lockUntil || new Date(reward.lockUntil).getTime() > Date.now())) {
      return;
    }

    if (activeChild.currentPoints < reward.pointsCost) {
      alert(`¡Te faltan ${reward.pointsCost - activeChild.currentPoints} puntos para este premio! 🚀`);
      return;
    }

    const newRedemption = {
      id: `red-${Date.now()}`,
      childId: activeChildId,
      rewardId: reward.id,
      rewardTitle: reward.title,
      pointsCost: reward.pointsCost,
      iconSvg: reward.iconSvg,
      requestedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending'
    };

    setData(prev => ({
      ...prev,
      pendingRedemptions: [...prev.pendingRedemptions, newRedemption]
    }));

    triggerConfetti();
  };

  const authorizeRedemption = (redemptionId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const red = prev.pendingRedemptions.find(r => r.id === redemptionId);
      if (!red) return prev;
      const todayStr = getTodayStr();
      const actorName = activeTutor?.name || 'Papás';

      const updatedRedemptions = prev.pendingRedemptions.filter(r => r.id !== redemptionId);

      const redemptionTx = {
        id: `tx-red-${Date.now()}`,
        familyId: prev.family?.id || 'fam-1',
        childId: red.childId,
        type: 'reward_redemption',
        points: -Math.abs(red.pointsCost),
        reason: `Canje de premio: ${red.rewardTitle}`,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: actorName,
        isReversed: false,
        sourceRefId: red.id
      };

      const existingDate = prev.calendarHistory?.[todayStr] || {};
      const existingChildDay = existingDate[red.childId] || {
        status: 'empty',
        netPoints: 0,
        penalties: 0,
        tasks: [],
        bonuses: [],
        penaltiesList: [],
        redemptions: []
      };

      const historyRedemption = {
        id: red.id,
        rewardTitle: red.rewardTitle,
        pointsCost: red.pointsCost,
        redeemedAt: red.requestedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isRefunded: false
      };

      return reconcileWithLedger({
        ...prev,
        pendingRedemptions: updatedRedemptions,
        transactions: [...(prev.transactions || []), redemptionTx],
        calendarHistory: {
          ...prev.calendarHistory,
          [todayStr]: {
            ...existingDate,
            [red.childId]: {
              ...existingChildDay,
              redemptions: [...(existingChildDay.redemptions || []), historyRedemption]
            }
          }
        }
      }, todayStr);
    });

    triggerConfetti();
  };

  const denyRedemption = (redemptionId) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      pendingRedemptions: prev.pendingRedemptions.filter(r => r.id !== redemptionId)
    }));
  };

  const saveReward = (rewardData) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      if (rewardData.id) {
        return {
          ...prev,
          rewards: prev.rewards.map(r => r.id === rewardData.id ? { ...r, ...rewardData } : r)
        };
      }
      const newReward = {
        ...rewardData,
        id: `rew-${Date.now()}`,
        familyId: prev.family?.id || 'fam-1',
        pointsCost: Number(rewardData.pointsCost) || 100,
        iconSvg: rewardData.iconSvg || '🎁',
        isLocked: false,
        availableFor: rewardData.availableFor || ['all']
      };
      return {
        ...prev,
        rewards: [...prev.rewards, newReward]
      };
    });
  };

  const deleteReward = (id) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      rewards: prev.rewards.filter(r => r.id !== id)
    }));
  };

  // Lock / Unlock Reward (preserves null for indefinite locks)
  const toggleRewardLock = (rewardId, lockConfig = {}) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      rewards: prev.rewards.map(r => {
        if (r.id === rewardId) {
          const isCurrentlyLocked = r.isLocked;
          if (isCurrentlyLocked) {
            return { ...r, isLocked: false, lockUntil: null, lockReason: null, lockDuration: null };
          }
          const isIndefinite = lockConfig.lockUntil === null || lockConfig.lockDuration === 'Indefinido';
          const defaultUntil = new Date(Date.now() + 2 * 86400000).toISOString();
          return {
            ...r,
            isLocked: true,
            lockUntil: isIndefinite ? null : (lockConfig.lockUntil || defaultUntil),
            lockReason: lockConfig.lockReason || 'Restricción parental temporal',
            lockDuration: lockConfig.lockDuration || '2 días'
          };
        }
        return r;
      })
    }));
  };

  // ----------------------------------------------------
  // CALENDAR AUDIT & RETROACTIVE CORRECTIONS (E-1, E-5)
  // ----------------------------------------------------

  const modifyPastTaskValidation = (dateStr, childId, taskId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const dayData = prev.calendarHistory[dateStr]?.[childId];
      if (!dayData) return prev;

      let pointChange = 0;
      let targetTask = null;
      let wasApproved = false;

      const updatedTasks = (dayData.tasks || []).map(t => {
        if (t.id === taskId) {
          targetTask = t;
          wasApproved = t.status === 'approved';
          pointChange = wasApproved ? -t.points : t.points;
          return {
            ...t,
            status: wasApproved ? 'missed' : 'approved',
            isRetroactivelyModified: true,
            approvedBy: wasApproved ? null : (activeTutor?.name || 'Papás')
          };
        }
        return t;
      });

      if (!targetTask) return prev;

      const allApproved = updatedTasks.every(t => t.status === 'approved');
      const anyApproved = updatedTasks.some(t => t.status === 'approved');
      const hasPenalties = ((dayData.penaltiesList?.length || 0) > 0) || ((dayData.penalties || 0) > 0);
      let newStatus = 'missed';
      if (allApproved && !hasPenalties && updatedTasks.length > 0) {
        newStatus = 'full';
      } else if (anyApproved && !hasPenalties) {
        newStatus = 'partial';
      }

      const todayStr = getTodayStr();
      // E-1 Caso A: Revocación usa fecha histórica `dateStr` (aislada si el ciclo cerró);
      // Opción B2 Bono de Justicia: Validación olvidada usa `todayStr` para premiar en ciclo activo.
      const txDate = wasApproved ? dateStr : todayStr;

      const newTx = {
        id: `tx-retro-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'retroactive_adjustment',
        points: pointChange,
        reason: wasApproved
          ? `Revocación retroactiva de tarea: ${targetTask.title} (${dateStr})`
          : `Bono de justicia: tarea validada (${targetTask.title} - ${dateStr})`,
        date: txDate,
        timestamp: new Date().toISOString(),
        actor: activeTutor?.name || 'Papás',
        isReversed: false,
        sourceRefId: targetTask.id
      };

      return reconcileWithLedger({
        ...prev,
        transactions: [...(prev.transactions || []), newTx],
        calendarHistory: {
          ...prev.calendarHistory,
          [dateStr]: {
            ...prev.calendarHistory[dateStr],
            [childId]: {
              ...dayData,
              status: newStatus,
              tasks: updatedTasks,
              netPoints: (dayData.netPoints || 0) + pointChange
            }
          }
        }
      }, todayStr);
    });
  };

  const retroactiveValidateTask = (taskId, childId, dateStr) => {
    modifyPastTaskValidation(dateStr, childId, taskId);
  };

  const retroactiveRevokeTask = (taskId, childId, dateStr) => {
    modifyPastTaskValidation(dateStr, childId, taskId);
  };

  const refundPastRedemption = (dateStr, childId, redemptionId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const dayData = prev.calendarHistory[dateStr]?.[childId];
      if (!dayData) return prev;

      const existing = (dayData.redemptions || []).find(r => r.id === redemptionId);
      if (!existing || existing.isRefunded) return prev;

      let refundPoints = 0;
      let targetRedemption = null;
      const updatedRedemptions = (dayData.redemptions || []).map(r => {
        if (r.id === redemptionId) {
          targetRedemption = r;
          refundPoints = r.pointsCost;
          return { ...r, isRefunded: true };
        }
        return r;
      });

      const todayStr = getTodayStr();
      const actorName = activeTutor?.name || 'Papás';
      const refundTx = {
        id: `tx-refund-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'refund_reversal',
        points: refundPoints,
        reason: `Reembolso de canje: ${targetRedemption.rewardTitle} (${dateStr})`,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: actorName,
        isReversed: false,
        sourceRefId: redemptionId
      };

      const updatedTransactions = (prev.transactions || []).map(tx => {
        if (
          tx.childId === childId &&
          tx.type === 'reward_redemption' &&
          !tx.isReversed &&
          (tx.sourceRefId === redemptionId || tx.reason?.includes(targetRedemption.rewardTitle))
        ) {
          return { ...tx, isReversed: true, reversedBy: actorName };
        }
        return tx;
      });

      return reconcileWithLedger({
        ...prev,
        transactions: [...updatedTransactions, refundTx],
        calendarHistory: {
          ...prev.calendarHistory,
          [dateStr]: {
            ...prev.calendarHistory[dateStr],
            [childId]: {
              ...dayData,
              redemptions: updatedRedemptions
            }
          }
        }
      }, todayStr);
    });
  };

  const refundRedemption = (redemptionId, childId, dateStr) => {
    refundPastRedemption(dateStr, childId, redemptionId);
  };

  const revertPastBonusOrPenalty = (dateStr, childId, itemId, itemType) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const dayData = prev.calendarHistory[dateStr]?.[childId];
      if (!dayData) return prev;

      let pointDelta = 0;
      let reasonText = '';
      let updatedBonuses = dayData.bonuses || [];
      let updatedPenaltiesList = dayData.penaltiesList || [];
      const actorName = activeTutor?.name || 'Papás';

      if (itemType === 'bonus') {
        const targetBonus = updatedBonuses.find(b => b.id === itemId);
        if (!targetBonus || targetBonus.isReversed) return prev;
        pointDelta = -Math.abs(targetBonus.points);
        reasonText = `Anulación de bono: ${targetBonus.reason || 'Bono'} (${dateStr})`;
        updatedBonuses = updatedBonuses.map(b => b.id === itemId ? { ...b, isReversed: true, reversedBy: actorName } : b);
      } else if (itemType === 'penalty') {
        const targetPenalty = updatedPenaltiesList.find(p => p.id === itemId);
        if (!targetPenalty || targetPenalty.isReversed) return prev;
        pointDelta = Math.abs(targetPenalty.points);
        reasonText = `Anulación de sanción: ${targetPenalty.reason || 'Sanción'} (${dateStr})`;
        updatedPenaltiesList = updatedPenaltiesList.map(p => p.id === itemId ? { ...p, isReversed: true, reversedBy: actorName } : p);
      } else {
        return prev;
      }

      const todayStr = getTodayStr();
      const revertTx = {
        id: `tx-revert-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'retroactive_adjustment',
        points: pointDelta,
        reason: reasonText,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: actorName,
        isReversed: false,
        sourceRefId: itemId,
        affectsTotalEarned: itemType === 'bonus'
      };

      const remainingPenalties = updatedPenaltiesList
        .filter(p => !p.isReversed)
        .reduce((sum, p) => sum + Math.abs(p.points || 0), 0);

      const updatedHistoryDay = {
        ...dayData,
        bonuses: updatedBonuses,
        penaltiesList: updatedPenaltiesList,
        penalties: remainingPenalties,
        netPoints: (dayData.netPoints || 0) + pointDelta
      };

      return reconcileWithLedger({
        ...prev,
        transactions: [...(prev.transactions || []), revertTx],
        calendarHistory: {
          ...prev.calendarHistory,
          [dateStr]: {
            ...prev.calendarHistory[dateStr],
            [childId]: updatedHistoryDay
          }
        }
      }, todayStr);
    });
  };

  // ----------------------------------------------------
  // QUICK POINTS (BONUSES & PENALTIES) & GAMIFICATION
  // ----------------------------------------------------
  const applyQuickPoints = (childId, points, reason, isBonus = true) => {
    if (activeRole !== 'parent') return;
    const delta = isBonus ? Math.abs(points) : -Math.abs(points);
    const todayStr = getTodayStr();

    setData(prev => {
      const newTx = {
        id: `tx-quick-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: isBonus ? 'bonus' : 'penalty',
        points: delta,
        reason: reason || (isBonus ? 'Bono especial' : 'Sanción rápida'),
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: activeTutor?.name || 'Papás',
        isReversed: false
      };

      return reconcileWithLedger({
        ...prev,
        transactions: [...(prev.transactions || []), newTx]
      }, todayStr);
    });

    if (isBonus) triggerConfetti();
  };

  const addBonusOrPenalty = (childId, points, reason, type) => {
    applyQuickPoints(childId, points, reason, type === 'bonus');
  };

  // Rutina de Cierre de Jornada, Expiración y Auto-Liquidación (23:59:59 / Catch-Up)
  const executeDailyReset = useCallback((dateStr = getTodayStr()) => {
    setData(prev => {
      const family = prev.family || {};
      const isDailyReset = family.pointsRule === 'daily_reset';
      const isWeeklyReset = family.pointsRule === 'weekly_reset';
      const targetDate = new Date(dateStr + 'T12:00:00');
      const isSunday = targetDate.getDay() === 0;
      const shouldResetPoints = isDailyReset || (isWeeklyReset && isSunday);

      const updatedCalendarHistory = { ...prev.calendarHistory };
      const currentHistoryDate = updatedCalendarHistory[dateStr] || {};
      const newHistoryDate = { ...currentHistoryDate };

      prev.children.forEach(child => {
        const existingChildHistory = currentHistoryDate[child.id] || {
          bonuses: [],
          penaltiesList: [],
          redemptions: []
        };

        // Evitar duplicar archivado/netPoints si ya se procesó este cierre
        if (existingChildHistory._resetProcessed) {
          newHistoryDate[child.id] = existingChildHistory;
          return;
        }

        const childAssignments = (prev.todayAssignments || [])
          .filter(a => a.childId === child.id && (!a.date || a.date === dateStr))
          .map(t => (t.status === 'pending' || t.status === 'requested' ? { ...t, status: 'missed' } : t));

        const allApproved = childAssignments.length > 0 && childAssignments.every(t => t.status === 'approved');
        const anyApproved = childAssignments.some(t => t.status === 'approved');
        const hasPenalties = ((existingChildHistory.penaltiesList?.length || 0) > 0) || ((existingChildHistory.penalties || 0) > 0);

        let status = 'empty';
        if (childAssignments.length === 0 && !hasPenalties) {
          status = 'empty';
        } else if (allApproved && !hasPenalties) {
          status = 'full';
        } else if (anyApproved && !hasPenalties) {
          status = 'partial';
        } else {
          status = 'missed';
        }

        const taskPoints = childAssignments
          .filter(t => t.status === 'approved')
          .reduce((sum, t) => sum + (t.points || 0), 0);

        newHistoryDate[child.id] = {
          ...existingChildHistory,
          status,
          tasks: childAssignments,
          netPoints: (existingChildHistory.netPoints || 0) + taskPoints,
          isClosed: shouldResetPoints,
          _resetProcessed: true
        };
      });

      updatedCalendarHistory[dateStr] = newHistoryDate;

      const existingTxIds = new Set((prev.transactions || []).map(tx => tx.id));
      const newTransactions = [];
      const autoLiq = family.autoLiquidation;

      if (shouldResetPoints) {
        prev.children.forEach(child => {
          const resetTxId = `tx-reset-${child.id}-${dateStr}`;
          const pointsAtClose = projectChildFromLedger(
            child,
            prev.transactions || [],
            family.pointsRule,
            dateStr
          ).currentPoints;
          if (pointsAtClose <= 0 || existingTxIds.has(resetTxId)) return;

          const pointsToLiquidate = pointsAtClose;
          if (autoLiq?.enabled) {
            let reason = '';
            if (autoLiq.rewardType === 'money_allowance') {
              const moneyAmount = (pointsToLiquidate * (autoLiq.conversionRate || 0.1)).toFixed(2);
              reason = `Auto-canje por cierre de jornada: ${pointsToLiquidate} pts = ${autoLiq.currencySymbol || '$'}${moneyAmount}`;
            } else {
              reason = `Auto-canje por cierre de jornada: ${pointsToLiquidate} pts -> Premio: ${autoLiq.customRewardTitle || 'Premio automático'}`;
            }

            newTransactions.push({
              id: resetTxId,
              familyId: family.id || 'fam-1',
              childId: child.id,
              type: 'reward_redemption',
              points: -pointsToLiquidate,
              reason,
              date: dateStr,
              timestamp: new Date().toISOString(),
              actor: 'Sistema (Cierre Diario)',
              isReversed: false
            });
          } else {
            newTransactions.push({
              id: resetTxId,
              familyId: family.id || 'fam-1',
              childId: child.id,
              type: 'points_expiration',
              points: -pointsToLiquidate,
              reason: `Expiración de puntos al cierre de ciclo (${dateStr})`,
              date: dateStr,
              timestamp: new Date().toISOString(),
              actor: 'Sistema (Cierre Diario)',
              isReversed: false
            });
          }
        });
      }

      const nextTodayStr = getTodayStr();
      let nextTodayAssignments = prev.todayAssignments;
      if (nextTodayStr > dateStr) {
        // Regenerar tareas del nuevo día desde masterTasks
        const generated = [];
        prev.children.forEach(child => {
          let orderIdx = 1;
          (prev.masterTasks || []).forEach(mt => {
            const rule = (mt.assignedChildren || []).find(ac => (ac.childId || ac) === child.id);
            if (rule && shouldScheduleApplyOnDate(rule, nextTodayStr)) {
              generated.push({
                id: `asg-${nextTodayStr}-${child.id}-${mt.id}`,
                familyId: family.id || 'fam-1',
                childId: child.id,
                masterTaskId: mt.id,
                date: nextTodayStr,
                title: mt.title,
                points: mt.defaultPoints,
                approvalMode: mt.defaultApprovalMode,
                iconSvg: mt.iconSvg,
                orderIndex: orderIdx++,
                status: 'pending',
                note: mt.description || '',
                completedAt: null
              });
            }
          });
        });
        nextTodayAssignments = generated;
      }

      const nextState = {
        ...prev,
        lastResetDate: nextTodayStr,
        todayAssignments: nextTodayAssignments,
        transactions: [...(prev.transactions || []), ...newTransactions],
        calendarHistory: updatedCalendarHistory
      };

      // Si cerramos la misma fecha dateStr en una prueba unitaria manual sin cambiar de día,
      // proyectar usando el nuevo saldo (0 si se liquidó/expiró)
      const projected = reconcileWithLedger(nextState, nextTodayStr);
      if (shouldResetPoints && dateStr === nextTodayStr) {
        return {
          ...projected,
          children: projected.children.map(c => ({ ...c, currentPoints: 0 }))
        };
      }
      return projected;
    });
  }, [reconcileWithLedger]);

  // Lazy Catch-Up automático al montar + temporizador 23:59:59 (REQ-GAM-008)
  useEffect(() => {
    const todayStr = getTodayStr();
    if (data.lastResetDate && data.lastResetDate < todayStr) {
      executeDailyReset(data.lastResetDate);
    }

    const now = new Date();
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 500);
    const msUntilEndOfDay = Math.max(1000, endOfDay.getTime() - now.getTime());
    const timer = setTimeout(() => {
      executeDailyReset(getTodayStr());
    }, msUntilEndOfDay);

    return () => clearTimeout(timer);
  }, [data.lastResetDate, executeDailyReset]);

  // ----------------------------------------------------
  // HOUSEHOLD SETTINGS (CHILDREN, TUTORS, PIN, RULES)
  // ----------------------------------------------------
  const saveChild = (childData) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      if (childData.id) {
        return {
          ...prev,
          children: prev.children.map(c => c.id === childData.id ? { ...c, ...childData } : c)
        };
      }
      const initialPts = Math.max(0, Number(childData.currentPoints) || 50);
      const childId = `child-${Date.now()}`;
      const todayStr = getTodayStr();
      const newChild = {
        ...childData,
        id: childId,
        familyId: prev.family?.id || 'fam-1',
        currentPoints: initialPts,
        totalPointsEarned: initialPts,
        level: calculateLevelFromPoints(initialPts),
        avatar: childData.avatar || '⭐',
        colorTheme: childData.colorTheme || '#3B82F6',
        bgColor: '#EFF6FF',
        borderColor: '#BFDBFE'
      };
      const seedTx = initialPts > 0
        ? [{
            id: `tx-init-${childId}`,
            familyId: prev.family?.id || 'fam-1',
            childId,
            type: 'bonus',
            points: initialPts,
            reason: 'Saldo inicial de bienvenida',
            date: todayStr,
            timestamp: new Date().toISOString(),
            actor: activeTutor?.name || 'Papás',
            isReversed: false
          }]
        : [];
      return reconcileWithLedger({
        ...prev,
        children: [...prev.children, newChild],
        transactions: [...(prev.transactions || []), ...seedTx]
      }, todayStr);
    });
  };

  const deleteChild = (childId) => {
    if (activeRole !== 'parent') return;
    setData(prev => ({
      ...prev,
      children: prev.children.filter(c => c.id !== childId)
    }));
  };

  const saveTutor = (tutorData) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const normalizedRole =
        tutorData.role === 'Cuidador / Tutor' || tutorData.role === 'tutor' ? 'tutor' : 'admin';
      if (tutorData.id) {
        return {
          ...prev,
          tutors: prev.tutors.map(t =>
            t.id === tutorData.id ? { ...t, ...tutorData, role: normalizedRole } : t
          )
        };
      }
      const newTutor = {
        ...tutorData,
        id: `tutor-${Date.now()}`,
        familyId: prev.family?.id || 'fam-1',
        role: normalizedRole,
        avatar: tutorData.avatar || '👤'
      };
      return {
        ...prev,
        tutors: [...prev.tutors, newTutor]
      };
    });
  };

  const updateFamilySettings = async (newSettings) => {
    if (activeRole !== 'parent') return;
    let processedSettings = { ...newSettings };
    if (processedSettings.masterPin) {
      const salt = generateSalt();
      const digest = await hashPin(processedSettings.masterPin, salt);
      delete processedSettings.masterPin;
      processedSettings.masterPinHash = digest;
      processedSettings.masterPinSalt = salt;
    }
    const todayStr = getTodayStr();
    setData(prev => reconcileWithLedger({
      ...prev,
      family: { ...prev.family, ...processedSettings }
    }, todayStr));
  };

  const resetAllData = () => {
    if (activeRole !== 'parent') return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LOCKOUT_STORAGE_KEY);
    const todayStr = getTodayStr();
    setData(reconcileWithLedger({ ...INITIAL_DATA, lastResetDate: todayStr }, todayStr));
    setActiveRole('profile_select');
  };

  return (
    <AppContext.Provider
      value={{
        data,
        activeRole,
        setActiveRole,
        activeChildId,
        setActiveChildId,
        activeChild,
        controlChild,
        activeChildControlId,
        setActiveChildControlId,
        activeParentTab,
        setActiveParentTab,
        activeKidTab,
        setActiveKidTab,
        activeTutor,
        isPinModalOpen,
        setIsPinModalOpen,
        pinLockout,
        getRemainingLockoutSeconds,
        selectedCalendarDate,
        setSelectedCalendarDate,
        selectChildProfile,
        selectKidProfile: selectChildProfile,
        openParentGate,
        verifyPin,
        resetMasterPinAndUnlock,
        registerWebAuthn,
        verifyWebAuthn,
        logoutToProfileSelect,
        isAssignmentPausedNow,
        isAssignmentSkippedOnDate,
        shouldScheduleApplyOnDate,
        markTaskAsRequestedByKid,
        approveTask,
        rejectTask,
        toggleTaskDirectly,
        approveAllPendingTasks,
        moveTaskOrder,
        reorderTasks,
        editDailyTask,
        removeTaskFromDay,
        addQuickTaskToChildDay,
        checkDuplicateForMasterTask,
        checkDuplicatesForRoutine,
        injectRoutine,
        assignMasterTaskToChild,
        unassignChildFromTask,
        unassignOrPauseChildTask: unassignChildFromTask,
        saveMasterTask,
        deleteMasterTask,
        saveMasterRoutine,
        deleteMasterRoutine,
        requestRewardRedemption,
        authorizeRedemption,
        denyRedemption,
        saveReward,
        deleteReward,
        toggleRewardLock,
        modifyPastTaskValidation,
        refundPastRedemption,
        retroactiveValidateTask,
        retroactiveRevokeTask,
        refundRedemption,
        revertPastBonusOrPenalty,
        revertBonusOrPenalty: revertPastBonusOrPenalty,
        applyQuickPoints,
        addBonusOrPenalty,
        executeDailyReset,
        processEndOfDay: executeDailyReset,
        saveChild,
        deleteChild,
        saveTutor,
        updateFamilySettings,
        resetAllData,
        triggerConfetti
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
