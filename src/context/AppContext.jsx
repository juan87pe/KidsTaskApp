import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut
} from 'firebase/auth';
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { INITIAL_DATA, createEmptyHouseholdState } from '../data/initialData';
import { generateSalt, hashPin, verifyPinHash } from '../utils/pinCrypto';
import {
  calculateLevelFromTasks,
  calculateLevelFromPoints,
  projectChildFromLedger,
  getActiveCycleStartDate,
  hasCrossedWeeklyCycle,
  isValidProportionalConfig,
  computeProportionalReward
} from '../utils/ledger';

const AppContext = createContext();

const STORAGE_KEY = 'kidstaskapp_state_v1';
const LOCKOUT_STORAGE_KEY = 'kidstaskapp_pin_lockout_v1';
const PENDING_INVITE_KEY = 'kidstaskapp_pending_invite_v1';
const BACKOFF_SECONDS = [30, 120, 300];
const IS_TEST_ENV = import.meta.env.MODE === 'test';

function readInitialInviteCode() {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = (params.get('invite') || '').trim().toUpperCase();
    if (/^[A-Z0-9-]{4,32}$/.test(fromUrl)) {
      sessionStorage.setItem(PENDING_INVITE_KEY, fromUrl);
      return fromUrl;
    }
    return (sessionStorage.getItem(PENDING_INVITE_KEY) || '').trim().toUpperCase();
  } catch {
    return '';
  }
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `KIDS-${suffix}`;
}

function stripUndefinedDeep(value) {
  if (Array.isArray(value)) return value.map(stripUndefinedDeep);
  if (value && typeof value === 'object') {
    const clean = {};
    Object.keys(value).forEach((key) => {
      if (value[key] !== undefined) {
        clean[key] = stripUndefinedDeep(value[key]);
      }
    });
    return clean;
  }
  return value;
}

/**
 * Serialización JSON canónica (ordena claves recursivamente) para evitar
 * falsos positivos al comparar estado local con snapshots de Firestore.
 */
function canonicalStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalStringify).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined)
      .sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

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
  const readLocalSavedState = () => {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        const todayStr = getTodayStr();
        const pointsRule = parsed.family?.pointsRule || 'continuous';
        const transactions = parsed.transactions || [];
        return {
          ...parsed,
          coupons: parsed.coupons || [],
          scheduledTasks: parsed.scheduledTasks || [],
          children: (parsed.children || []).map(c =>
            projectChildFromLedger(c, transactions, pointsRule, todayStr)
          )
        };
      }
    } catch (e) {
      console.warn('Failed reading localStorage', e);
    }
    return null;
  };

  const [data, setData] = useState(() => {
    const localSaved = readLocalSavedState();
    if (localSaved) {
      if (IS_TEST_ENV || localSaved.family?.onboardingCompleted) {
        return localSaved;
      }
    }
    const todayStr = getTodayStr();
    if (IS_TEST_ENV) {
      const pointsRule = INITIAL_DATA.family?.pointsRule || 'continuous';
      return {
        ...INITIAL_DATA,
        coupons: INITIAL_DATA.coupons || [],
        scheduledTasks: INITIAL_DATA.scheduledTasks || [],
        lastResetDate: INITIAL_DATA.lastResetDate || todayStr,
        children: INITIAL_DATA.children.map(c =>
          projectChildFromLedger(c, INITIAL_DATA.transactions, pointsRule, todayStr)
        )
      };
    }
    return createEmptyHouseholdState({ todayStr });
  });

  // Cloud / Auth / Onboarding state
  const [authUser, setAuthUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [cloudFamilyId, setCloudFamilyId] = useState(null);
  const [pendingInviteCode, setPendingInviteCode] = useState(() => readInitialInviteCode());
  const [familyInvites, setFamilyInvites] = useState([]);
  const [authMode, setAuthMode] = useState(() => {
    if (IS_TEST_ENV) return 'ready';
    if (isFirebaseConfigured) return 'loading';
    const localSaved = readLocalSavedState();
    return localSaved?.family?.onboardingCompleted ? 'ready' : 'auth';
  });

  const lastCloudJsonRef = useRef('');
  const latestLocalJsonRef = useRef('');
  const isDirtyRef = useRef(false);
  const pendingWritesRef = useRef(0);
  const cloudSyncTimerRef = useRef(null);
  const familyUnsubRef = useRef(null);
  const usingLocalModeRef = useRef(false);
  const showToastRef = useRef(null);

  // Navigation & Role State ('profile_select' | 'child' | 'parent')
  const [activeRole, setActiveRole] = useState('profile_select');
  const [activeChildId, setActiveChildId] = useState(() => (IS_TEST_ENV ? 'child-mateo' : null));
  const [activeParentTab, setActiveParentTab] = useState('parent_dash');
  const [activeKidTab, setActiveKidTab] = useState('kid_home');

  // Modals & Overlays
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinCallbackTarget, setPinCallbackTarget] = useState(null);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);
  const [activeChildControlId, setActiveChildControlId] = useState(() => (IS_TEST_ENV ? 'child-mateo' : null));
  const [pinLockout, setPinLockout] = useState(() => loadLockoutState());
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(({ message, variant = 'info', onUndo = null, durationMs = 6000 }) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast({
      id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      message,
      variant,
      onUndo
    });
    if (durationMs > 0) {
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, durationMs);
    }
  }, []);

  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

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

  // Keep selected child ids valid whenever children list changes
  useEffect(() => {
    const firstId = data.children[0]?.id || null;
    if (!firstId) {
      if (activeChildId !== null) setActiveChildId(null);
      if (activeChildControlId !== null) setActiveChildControlId(null);
      return;
    }
    if (!data.children.some(c => c.id === activeChildId)) {
      setActiveChildId(firstId);
    }
    if (!data.children.some(c => c.id === activeChildControlId)) {
      setActiveChildControlId(firstId);
    }
  }, [data.children, activeChildId, activeChildControlId]);

  // Subscribe to a Firestore family document
  const subscribeToFamily = useCallback((familyId) => {
    if (!db || !familyId) return;
    if (familyUnsubRef.current) {
      familyUnsubRef.current();
      familyUnsubRef.current = null;
    }
    setCloudFamilyId(familyId);
    const famRef = doc(db, 'families', familyId);
    familyUnsubRef.current = onSnapshot(
      famRef,
      (snap) => {
        if (!snap.exists()) {
          setAuthMode('onboarding');
          return;
        }
        // Ignorar ecos locales pendientes o snapshots antiguos mientras hay cambios locales sin confirmar
        if (snap.metadata?.hasPendingWrites) {
          return;
        }
        if (isDirtyRef.current || pendingWritesRef.current > 0) {
          return;
        }
        const remote = snap.data();
        if (remote?.family?.id && remote.family.id !== familyId) {
          return;
        }
        const cleanRemote = stripUndefinedDeep(remote);
        const serialized = canonicalStringify(cleanRemote);
        if (serialized !== lastCloudJsonRef.current) {
          lastCloudJsonRef.current = serialized;
          const todayStr = getTodayStr();
          const pointsRule = cleanRemote.family?.pointsRule || 'continuous';
          const transactions = cleanRemote.transactions || [];
          const normalized = {
            ...cleanRemote,
            coupons: cleanRemote.coupons || [],
            scheduledTasks: cleanRemote.scheduledTasks || [],
            children: (cleanRemote.children || []).map(c =>
              projectChildFromLedger(c, transactions, pointsRule, todayStr)
            )
          };
          latestLocalJsonRef.current = canonicalStringify(stripUndefinedDeep(normalized));
          lastCloudJsonRef.current = latestLocalJsonRef.current;
          setData(normalized);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
          } catch {
            // ignore
          }
        }
        setAuthMode('ready');
      },
      (err) => {
        console.error('Error sincronizando Firestore:', err);
        setAuthError('No se pudo sincronizar con la nube. Verifica tu conexión o las reglas de Firestore.');
      }
    );
  }, []);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    if (IS_TEST_ENV || !isFirebaseConfigured || !auth) return undefined;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (familyUnsubRef.current) {
        familyUnsubRef.current();
        familyUnsubRef.current = null;
      }
      setAuthError('');
      if (!user) {
        setAuthUser(null);
        setCloudFamilyId(null);
        if (usingLocalModeRef.current) {
          const localSaved = readLocalSavedState();
          setAuthMode(localSaved?.family?.onboardingCompleted ? 'ready' : 'onboarding');
        } else {
          setAuthMode('auth');
        }
        return;
      }
      usingLocalModeRef.current = false;
      setAuthUser({
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || ''
      });
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (userSnap.exists() && userSnap.data()?.familyId) {
          subscribeToFamily(userSnap.data().familyId);
        } else {
          setAuthMode('onboarding');
        }
      } catch (err) {
        console.error('Error consultando usuario en Firestore:', err);
        setAuthError('No se pudo consultar tu cuenta en Firestore. Revisa tus reglas de seguridad.');
        setAuthMode('onboarding');
      }
    });
    return () => {
      unsub();
      if (familyUnsubRef.current) {
        familyUnsubRef.current();
        familyUnsubRef.current = null;
      }
      if (cloudSyncTimerRef.current) {
        clearTimeout(cloudSyncTimerRef.current);
      }
    };
  }, [subscribeToFamily]);

  // Sync to localStorage (only once ready in prod, always in test)
  useEffect(() => {
    if (!IS_TEST_ENV && authMode !== 'ready') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving state', e);
    }
  }, [data, authMode]);

  // Sync to Cloud Firestore when ready and authenticated
  useEffect(() => {
    if (IS_TEST_ENV || !isFirebaseConfigured || !db || !authUser || !cloudFamilyId || authMode !== 'ready') {
      return undefined;
    }
    if (data?.family?.id !== cloudFamilyId) {
      return undefined;
    }
    const cleanPayload = stripUndefinedDeep(data);
    const serialized = canonicalStringify(cleanPayload);
    latestLocalJsonRef.current = serialized;
    if (serialized === lastCloudJsonRef.current) {
      isDirtyRef.current = false;
      return undefined;
    }
    isDirtyRef.current = true;
    if (cloudSyncTimerRef.current) clearTimeout(cloudSyncTimerRef.current);
    cloudSyncTimerRef.current = setTimeout(() => {
      cloudSyncTimerRef.current = null;
      const payloadToSend = cleanPayload;
      const serializedToSend = serialized;
      pendingWritesRef.current += 1;
      setDoc(doc(db, 'families', cloudFamilyId), payloadToSend)
        .then(() => {
          lastCloudJsonRef.current = serializedToSend;
          if (latestLocalJsonRef.current === serializedToSend) {
            isDirtyRef.current = false;
          }
        })
        .catch((err) => {
          console.error('Error guardando en Firestore:', err);
          isDirtyRef.current = false;
          const code = err?.code || 'unknown';
          showToastRef.current?.({
            message: `Error al guardar en la nube (${code}). Revisa tu conexión o permisos.`,
            variant: 'warning',
            durationMs: 8000
          });
        })
        .finally(() => {
          pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
        });
    }, 150);
    return () => {
      if (cloudSyncTimerRef.current) {
        clearTimeout(cloudSyncTimerRef.current);
        cloudSyncTimerRef.current = null;
      }
    };
  }, [data, authUser, cloudFamilyId, authMode]);

  // Google Sign-In handler
  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      return { ok: false, error: 'Firebase aún no está configurado en este entorno.' };
    }
    setAuthError('');
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      return { ok: true };
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return { ok: true };
        } catch (redirectErr) {
          const msg = redirectErr?.message || 'No se pudo iniciar sesión con Google.';
          setAuthError(msg);
          return { ok: false, error: msg };
        }
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { ok: false, error: '' };
      }
      const msg = code === 'auth/unauthorized-domain'
        ? 'Este dominio no está autorizado en Firebase Auth. Agrégalo en Authentication > Settings > Authorized domains.'
        : (err?.message || 'Error al iniciar sesión con Google.');
      setAuthError(msg);
      return { ok: false, error: msg };
    } finally {
      setIsSigningIn(false);
    }
  };

  const startLocalMode = () => {
    usingLocalModeRef.current = true;
    const localSaved = readLocalSavedState();
    if (localSaved?.family?.onboardingCompleted) {
      setData(localSaved);
      setAuthMode('ready');
    } else {
      setAuthMode('onboarding');
    }
  };

  const signOutUser = async () => {
    if (familyUnsubRef.current) {
      familyUnsubRef.current();
      familyUnsubRef.current = null;
    }
    if (cloudSyncTimerRef.current) {
      clearTimeout(cloudSyncTimerRef.current);
      cloudSyncTimerRef.current = null;
    }
    lastCloudJsonRef.current = '';
    latestLocalJsonRef.current = '';
    isDirtyRef.current = false;
    pendingWritesRef.current = 0;
    setCloudFamilyId(null);
    usingLocalModeRef.current = false;
    setActiveRole('profile_select');
    if (isFirebaseConfigured && auth && authUser) {
      try {
        await firebaseSignOut(auth);
      } catch {
        // ignore
      }
    }
    setAuthUser(null);
    setAuthMode('auth');
  };

  const completeOnboarding = async ({
    familyName,
    tutorName,
    tutorAvatar,
    tutorEmail,
    pin,
    pointsRule = 'continuous',
    firstChild = null
  }) => {
    if (!/^\d{4}$/.test(String(pin || ''))) {
      return { ok: false, error: 'El PIN debe tener exactamente 4 dígitos.' };
    }
    const salt = generateSalt();
    const digest = await hashPin(pin, salt);
    const todayStr = getTodayStr();
    const familyId = `fam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newState = createEmptyHouseholdState({
      familyId,
      familyName,
      ownerUid: authUser?.uid || null,
      tutorName,
      tutorEmail: tutorEmail || authUser?.email || '',
      tutorAvatar,
      authProvider: authUser ? 'google' : 'local',
      pointsRule,
      masterPinHash: digest,
      masterPinSalt: salt,
      firstChild,
      todayStr
    });
    const finalized = {
      ...newState,
      family: {
        ...newState.family,
        onboardingCompleted: true
      }
    };

    if (isFirebaseConfigured && db && authUser) {
      try {
        const cleanPayload = stripUndefinedDeep(finalized);
        await setDoc(doc(db, 'families', familyId), cleanPayload);
        await setDoc(doc(db, 'users', authUser.uid), {
          familyId,
          email: authUser.email || '',
          displayName: tutorName || authUser.displayName || '',
          updatedAt: new Date().toISOString()
        });
        const canon = canonicalStringify(cleanPayload);
        lastCloudJsonRef.current = canon;
        latestLocalJsonRef.current = canon;
        isDirtyRef.current = false;
        pendingWritesRef.current = 0;
      } catch (err) {
        console.error('Error creando familia en Firestore:', err);
        return { ok: false, error: 'No se pudo guardar tu familia en Firebase. Verifica tu conexión y las reglas de Firestore.' };
      }
    }

    setData(finalized);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(finalized));
    } catch {
      // ignore
    }
    if (finalized.children[0]?.id) {
      setActiveChildId(finalized.children[0].id);
      setActiveChildControlId(finalized.children[0].id);
    }
    setAuthMode('ready');
    setActiveRole('parent');
    setActiveParentTab('parent_dash');
    if (isFirebaseConfigured && db && authUser) {
      subscribeToFamily(familyId);
    }
    return { ok: true };
  };

  // ----------------------------------------------------
  // CO-PARENT INVITATIONS (Gmail + Unique Code) [REQ-AUTH-012]
  // ----------------------------------------------------
  const clearPendingInviteCode = () => {
    setPendingInviteCode('');
    try {
      sessionStorage.removeItem(PENDING_INVITE_KEY);
      if (typeof window !== 'undefined' && window.location.search.includes('invite=')) {
        const url = new URL(window.location.href);
        url.searchParams.delete('invite');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // ignore
    }
  };

  const loadFamilyInvites = useCallback(async () => {
    if (IS_TEST_ENV || !isFirebaseConfigured || !db || !authUser || !cloudFamilyId) return [];
    try {
      const q = query(collection(db, 'invites'), where('createdByUid', '==', authUser.uid));
      const snap = await getDocs(q);
      const list = snap.docs
        .map(d => ({ code: d.id, ...d.data() }))
        .filter(inv => inv.familyId === cloudFamilyId)
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setFamilyInvites(list);
      return list;
    } catch (err) {
      console.error('Error cargando invitaciones:', err);
      return [];
    }
  }, [authUser, cloudFamilyId]);

  const createFamilyInvite = async ({ email, role = 'admin' }) => {
    if (activeRole !== 'parent') {
      return { ok: false, error: 'Se requiere Modo Padres para invitar tutores.' };
    }
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { ok: false, error: 'Ingresa un correo de Google válido.' };
    }
    if (!isFirebaseConfigured || !db || !authUser || !cloudFamilyId) {
      return { ok: false, error: 'Inicia sesión con Google en la nube para enviar invitaciones multidispositivo.' };
    }
    if (data.family?.ownerUid && data.family.ownerUid !== authUser.uid) {
      return { ok: false, error: 'Solo el creador principal del hogar puede generar invitaciones.' };
    }

    const code = generateInviteCode();
    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const normalizedRole = role === 'tutor' ? 'tutor' : 'admin';
    const invitePayload = {
      familyId: cloudFamilyId,
      familyName: data.family?.name || 'Mi Familia',
      invitedEmail: normalizedEmail,
      role: normalizedRole,
      createdByUid: authUser.uid,
      createdByName: activeTutor?.name || authUser.displayName || 'Padre / Madre',
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      status: 'pending',
      acceptedByUid: null,
      acceptedAt: null
    };

    try {
      await setDoc(doc(db, 'invites', code), invitePayload);
      const created = { code, ...invitePayload };
      setFamilyInvites(prev => [created, ...prev.filter(i => i.code !== code)]);
      return { ok: true, invite: created };
    } catch (err) {
      console.error('Error creando invitación:', err);
      return { ok: false, error: 'No se pudo guardar la invitación en Firebase. Verifica tu conexión.' };
    }
  };

  const revokeFamilyInvite = async (code) => {
    if (activeRole !== 'parent' || !isFirebaseConfigured || !db || !authUser) {
      return { ok: false };
    }
    try {
      await updateDoc(doc(db, 'invites', code), { status: 'revoked' });
      setFamilyInvites(prev => prev.map(i => (i.code === code ? { ...i, status: 'revoked' } : i)));
      return { ok: true };
    } catch (err) {
      console.error('Error revocando invitación:', err);
      return { ok: false, error: 'No se pudo revocar la invitación.' };
    }
  };

  const acceptFamilyInvite = async (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,32}$/.test(code)) {
      return { ok: false, error: 'Código de invitación inválido (ej. KIDS-ABC123).' };
    }
    if (!isFirebaseConfigured || !db || !authUser) {
      return { ok: false, error: 'Primero inicia sesión con la cuenta de Google invitada.' };
    }
    try {
      const inviteRef = doc(db, 'invites', code);
      const inviteSnap = await getDoc(inviteRef);
      if (!inviteSnap.exists()) {
        return { ok: false, error: 'No encontramos esa invitación o no corresponde a tu correo de Google.' };
      }
      const invite = inviteSnap.data();
      if (invite.status !== 'pending') {
        return { ok: false, error: 'Esta invitación ya fue utilizada o revocada.' };
      }
      if (invite.expiresAt && new Date(invite.expiresAt).getTime() < Date.now()) {
        return { ok: false, error: 'Esta invitación ha expirado. Pide una nueva.' };
      }
      const userEmail = (authUser.email || '').trim().toLowerCase();
      if (!userEmail || invite.invitedEmail !== userEmail) {
        return {
          ok: false,
          error: `Esta invitación es para ${invite.invitedEmail}, pero iniciaste sesión con ${userEmail || 'otro correo'}.`
        };
      }

      const nowIso = new Date().toISOString();
      const famRef = doc(db, 'families', invite.familyId);
      const displayName = (authUser.displayName || userEmail.split('@')[0] || 'Padre / Madre').slice(0, 100);
      const newTutorEntry = {
        id: `tutor-${authUser.uid}`,
        familyId: invite.familyId,
        uid: authUser.uid,
        name: displayName,
        role: invite.role === 'tutor' ? 'tutor' : 'admin',
        email: userEmail,
        avatar: '👤'
      };

      // Unión atómica SIN pre-leer families/{familyId} (el invitado aún no es miembro)
      const batch = writeBatch(db);
      batch.update(famRef, {
        'family.memberUids': arrayUnion(authUser.uid),
        'family.lastAcceptedInviteCode': code,
        tutors: arrayUnion(newTutorEntry)
      });
      batch.update(inviteRef, {
        status: 'accepted',
        acceptedByUid: authUser.uid,
        acceptedAt: nowIso
      });
      batch.set(doc(db, 'users', authUser.uid), {
        familyId: invite.familyId,
        email: authUser.email || '',
        displayName,
        updatedAt: nowIso
      });

      await batch.commit();
      clearPendingInviteCode();
      lastCloudJsonRef.current = '';
      latestLocalJsonRef.current = '';
      isDirtyRef.current = false;
      pendingWritesRef.current = 0;
      subscribeToFamily(invite.familyId);
      setAuthMode('ready');
      setActiveRole('parent');
      setActiveParentTab('parent_dash');
      return { ok: true };
    } catch (err) {
      console.error('Error aceptando invitación:', err);
      return {
        ok: false,
        error: 'No se pudo aceptar la invitación. Verifica que iniciaste sesión con el correo exacto invitado.'
      };
    }
  };

  // Helper getters
  const activeChild = data.children.find(c => c.id === activeChildId) || data.children[0] || null;
  const controlChild = data.children.find(c => c.id === activeChildControlId) || data.children[0] || null;
  const activeTutor = data.tutors.find(t => t.id === data.family.activeTutorId) || data.tutors[0] || null;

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
      const userId = new TextEncoder().encode(data.family?.id || 'fam-local');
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
  // HELPERS FOR POINTS, RESERVED BALANCE, MANDATORY TASKS, SPECIAL REWARDS & LEVELS
  // ----------------------------------------------------
  const calculateLevel = (completedTasksOrPoints) => calculateLevelFromTasks(completedTasksOrPoints);

  const getReservedPointsForChild = useCallback((childId, stateRef = data) => {
    return (stateRef.pendingRedemptions || [])
      .filter(r => r.childId === childId && r.status === 'pending' && !r.reservedFromClosedCycle)
      .reduce((sum, r) => sum + (Number(r.pointsCost) || 0), 0);
  }, [data]);

  const getAvailablePointsForChild = useCallback((childId, stateRef = data) => {
    const child = (stateRef.children || []).find(c => c.id === childId);
    if (!child) return 0;
    const reserved = getReservedPointsForChild(childId, stateRef);
    return Math.max(0, (child.currentPoints || 0) - reserved);
  }, [data, getReservedPointsForChild]);

  const getPendingMandatoryTasks = useCallback((childId, stateRef = data) => {
    return (stateRef.todayAssignments || []).filter(
      a => a.childId === childId && a.isMandatory && a.status !== 'approved'
    );
  }, [data]);

  const getSpecialRewardEligibility = useCallback((reward, childId, stateRef = data) => {
    const scope = reward?.requirementScope || 'daily';
    if (!reward?.isSpecial || !Array.isArray(reward.requiredMasterTaskIds) || reward.requiredMasterTaskIds.length === 0) {
      return { eligible: true, missingTasks: [], requiredTasksStatus: [], scope };
    }

    const todayStr = getTodayStr();
    const weekStart = getActiveCycleStartDate(todayStr, 'weekly_reset');
    const masterMap = new Map((stateRef.masterTasks || []).map(mt => [mt.id, mt]));

    // Collect approved tasks in scope
    const approvedInScope = [];
    (stateRef.todayAssignments || []).forEach(a => {
      if (a.childId === childId && a.status === 'approved') {
        approvedInScope.push(a);
      }
    });

    if (scope === 'weekly') {
      Object.entries(stateRef.calendarHistory || {}).forEach(([dateKey, byChild]) => {
        if (dateKey >= weekStart && dateKey <= todayStr) {
          const entry = byChild?.[childId];
          (entry?.tasks || []).forEach(t => {
            if (t.status === 'approved') approvedInScope.push(t);
          });
        }
      });
    } else {
      const todayHist = stateRef.calendarHistory?.[todayStr]?.[childId];
      (todayHist?.tasks || []).forEach(t => {
        if (t.status === 'approved') approvedInScope.push(t);
      });
    }

    const requiredTasksStatus = reward.requiredMasterTaskIds.map(reqId => {
      const master = masterMap.get(reqId);
      const masterTitle = master?.title?.toLowerCase().trim() || '';
      const completed = approvedInScope.some(
        t =>
          (t.masterTaskId && t.masterTaskId === reqId) ||
          (masterTitle && t.title?.toLowerCase().trim() === masterTitle)
      );
      return {
        id: reqId,
        title: master?.title || 'Tarea requerida',
        completed
      };
    });

    const missingTasks = requiredTasksStatus.filter(t => !t.completed);
    return {
      eligible: missingTasks.length === 0,
      missingTasks,
      requiredTasksStatus,
      scope
    };
  }, [data]);

  const getUnreviewedPastTasks = useCallback((stateRef = data) => {
    const result = [];
    const dates = Object.keys(stateRef.calendarHistory || {}).sort().reverse();
    dates.forEach(dateStr => {
      const byChild = stateRef.calendarHistory[dateStr] || {};
      Object.entries(byChild).forEach(([childId, dayEntry]) => {
        (dayEntry?.tasks || []).forEach(task => {
          if (task.status === 'unreviewed') {
            result.push({ dateStr, childId, task });
          }
        });
      });
    });
    return result;
  }, [data]);

  const getMissingPastTasks = useCallback((stateRef = data) => {
    const todayStr = getTodayStr();
    const result = [];
    const dates = Object.keys(stateRef.calendarHistory || {})
      .filter(d => d < todayStr)
      .sort()
      .reverse();
    dates.forEach(dateStr => {
      const byChild = stateRef.calendarHistory[dateStr] || {};
      Object.entries(byChild).forEach(([childId, dayEntry]) => {
        (dayEntry?.tasks || []).forEach(task => {
          if (task.status === 'unreviewed' || task.status === 'missed') {
            result.push({ dateStr, childId, task, status: task.status });
          }
        });
      });
    });
    return result;
  }, [data]);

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

  // Restore task back to 'requested' (used by Undo toast for approveTask / rejectTask / approveAll)
  const restoreTaskToRequested = (assignmentIds) => {
    if (activeRole !== 'parent') return;
    const ids = Array.isArray(assignmentIds) ? assignmentIds : [assignmentIds];
    const idSet = new Set(ids);

    setData(prev => {
      const todayStr = getTodayStr();
      const compensatingTxs = [];

      const updatedAssignments = prev.todayAssignments.map(asg => {
        if (!idSet.has(asg.id)) return asg;
        if (asg.status === 'approved') {
          if ((asg.points || 0) > 0) {
            compensatingTxs.push({
              id: `tx-undo-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              familyId: prev.family?.id || 'fam-1',
              childId: asg.childId,
              type: 'retroactive_adjustment',
              points: -asg.points,
              reason: `Deshacer aprobación de tarea: ${asg.title}`,
              date: todayStr,
              timestamp: new Date().toISOString(),
              actor: activeTutor?.name || 'Papás',
              isReversed: false,
              sourceRefId: asg.id
            });
          }
          return { ...asg, status: 'requested', approvedBy: null };
        }
        if (asg.status === 'pending') {
          return { ...asg, status: 'requested' };
        }
        return asg;
      });

      if (compensatingTxs.length === 0) {
        return { ...prev, todayAssignments: updatedAssignments };
      }

      return reconcileWithLedger({
        ...prev,
        todayAssignments: updatedAssignments,
        transactions: [...(prev.transactions || []), ...compensatingTxs]
      }, todayStr);
    });
  };

  // Parent direct toggle (check/uncheck on ChildDailyControlView)
  const toggleTaskDirectly = (assignmentId) => {
    if (activeRole !== 'parent') return { ok: false };
    const currentTask = (data.todayAssignments || []).find(a => a.id === assignmentId);
    if (!currentTask) return { ok: false };

    const wasApproved = currentTask.status === 'approved';
    const previousStatus = currentTask.status;
    const previousCompletedAt = currentTask.completedAt || null;
    const newStatus = wasApproved ? 'pending' : 'approved';
    const txId = `tx-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

    setData(prev => {
      const task = prev.todayAssignments.find(a => a.id === assignmentId);
      if (!task) return prev;

      const isApproved = task.status === 'approved';
      const pointsDiff = isApproved ? -task.points : task.points;
      const targetStatus = isApproved ? 'pending' : 'approved';
      const todayStr = getTodayStr();

      const updatedAssignments = prev.todayAssignments.map(asg =>
        asg.id === assignmentId
          ? {
              ...asg,
              status: targetStatus,
              approvedBy: isApproved ? null : (activeTutor?.name || 'Papás'),
              completedAt: isApproved ? null : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          : asg
      );

      const newTx = {
        id: txId,
        familyId: prev.family?.id || 'fam-1',
        childId: task.childId,
        type: isApproved ? 'retroactive_adjustment' : 'task_reward',
        points: pointsDiff,
        ...(isApproved ? { taskCountDelta: -1 } : {}),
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

    return {
      ok: true,
      previousStatus,
      previousCompletedAt,
      newStatus,
      taskTitle: currentTask.title,
      points: currentTask.points,
      txId
    };
  };

  // Append-only undo helper for direct approvals triggered in Día a Día
  const revertDirectApproval = (assignmentId, previousStatus = 'pending', previousCompletedAt = null, approvalTxId = null) => {
    if (activeRole !== 'parent') return { ok: false };
    setData(prev => {
      const task = prev.todayAssignments.find(a => a.id === assignmentId);
      if (!task || task.status !== 'approved') return prev;

      const todayStr = getTodayStr();
      const actorName = activeTutor?.name || 'Papás';
      const taskPoints = Math.max(0, Number(task.points) || 0);

      const updatedAssignments = prev.todayAssignments.map(asg =>
        asg.id === assignmentId
          ? {
              ...asg,
              status: previousStatus === 'requested' ? 'requested' : 'pending',
              approvedBy: null,
              completedAt: previousStatus === 'requested' ? previousCompletedAt : null
            }
          : asg
      );

      const updatedTransactions = (prev.transactions || []).map(tx =>
        approvalTxId && tx.id === approvalTxId
          ? { ...tx, isReversed: true, reversedBy: actorName }
          : tx
      );

      const undoTx = {
        id: `tx-undo-appr-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId: task.childId,
        type: 'retroactive_adjustment',
        points: -taskPoints,
        taskCountDelta: 0,
        reason: `Deshacer aprobación por error: ${task.title}`,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: actorName,
        isReversed: false,
        sourceRefId: approvalTxId || task.id
      };

      return reconcileWithLedger({
        ...prev,
        todayAssignments: updatedAssignments,
        transactions: [...updatedTransactions, undoTx]
      }, todayStr);
    });
    return { ok: true };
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
    setData(prev => {
      const target = prev.todayAssignments.find(a => a.id === assignmentId);
      if (!target) return prev;
      const nextPoints = updates.points !== undefined ? Math.max(0, Number(updates.points) || 0) : target.points;
      const pointsDiff = target.status === 'approved' ? nextPoints - target.points : 0;
      const todayStr = getTodayStr();

      const updatedAssignments = prev.todayAssignments.map(asg => {
        if (asg.id === assignmentId) {
          // Tasks linked to a master template keep their title locked to prevent drift/duplicate confusion
          const nextTitle = asg.masterTaskId
            ? asg.title
            : (updates.title !== undefined ? updates.title : asg.title);
          return {
            ...asg,
            title: nextTitle,
            points: nextPoints,
            note: updates.note !== undefined ? updates.note : asg.note,
            isMandatory: updates.isMandatory !== undefined ? Boolean(updates.isMandatory) : asg.isMandatory
          };
        }
        return asg;
      });

      if (pointsDiff !== 0) {
        const deltaTx = {
          id: `tx-edit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          familyId: prev.family?.id || 'fam-1',
          childId: target.childId,
          type: 'retroactive_adjustment',
          points: pointsDiff,
          reason: `Ajuste de puntaje en tarea aprobada: ${updates.title || target.title}`,
          date: todayStr,
          timestamp: new Date().toISOString(),
          actor: activeTutor?.name || 'Papás',
          isReversed: false,
          sourceRefId: target.id
        };
        return reconcileWithLedger({
          ...prev,
          todayAssignments: updatedAssignments,
          transactions: [...(prev.transactions || []), deltaTx]
        }, todayStr);
      }

      return { ...prev, todayAssignments: updatedAssignments };
    });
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

      const parsedPoints = taskData.points !== undefined && taskData.points !== '' ? Math.max(0, Number(taskData.points)) : 20;
      const newTask = {
        id: `asg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        masterTaskId: taskData.masterTaskId || null,
        date: todayStr,
        title: taskData.title,
        points: Number.isNaN(parsedPoints) ? 20 : parsedPoints,
        isMandatory: Boolean(taskData.isMandatory),
        isEphemeral: Boolean(taskData.isEphemeral || (!taskData.masterTaskId && !taskData.isRepairTask)),
        isRepairTask: Boolean(taskData.isRepairTask),
        repairSourceDate: taskData.repairSourceDate || null,
        repairSourceTaskId: taskData.repairSourceTaskId || null,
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

  // Pre-schedule a one-off task for a specific future date (or delegate to today if dateStr === todayStr)
  const scheduleTaskForDate = (childId, dateStr, taskData) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    if (!childId || !dateStr || !taskData?.title?.trim()) {
      return { ok: false, error: 'Faltan datos obligatorios para programar la tarea.' };
    }
    const todayStr = getTodayStr();
    if (dateStr < todayStr) {
      return { ok: false, error: 'No se pueden preprogramar tareas en fechas pasadas.' };
    }
    if (dateStr === todayStr) {
      addQuickTaskToChildDay(childId, {
        ...taskData,
        title: taskData.title.trim()
      });
      return { ok: true, mode: 'today' };
    }

    const parsedPoints = taskData.points !== undefined && taskData.points !== '' ? Math.max(0, Number(taskData.points)) : 20;
    const isMandatory = Boolean(taskData.isMandatory);
    const safePoints = Number.isNaN(parsedPoints)
      ? 20
      : Math.max(isMandatory ? 0 : 1, parsedPoints);

    const scheduledTask = {
      id: `sch-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      familyId: data.family?.id || 'fam-1',
      childId,
      date: dateStr,
      masterTaskId: taskData.masterTaskId || null,
      title: taskData.title.trim(),
      points: safePoints,
      isMandatory,
      approvalMode: taskData.approvalMode || 'kid_request',
      iconSvg: taskData.iconSvg?.trim() || '⭐',
      note: (taskData.note || '').trim(),
      createdAt: new Date().toISOString(),
      createdBy: activeTutor?.name || 'Papás'
    };

    setData(prev => ({
      ...prev,
      scheduledTasks: [...(prev.scheduledTasks || []), scheduledTask]
    }));

    return { ok: true, mode: 'future', task: scheduledTask };
  };

  const removeScheduledTask = (scheduledTaskId) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    setData(prev => ({
      ...prev,
      scheduledTasks: (prev.scheduledTasks || []).filter(st => st.id !== scheduledTaskId)
    }));
    return { ok: true };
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

  const injectRoutine = (childId, routineId, allowDuplicates = false, customSchedule = 'today', scheduleDetails = '') => {
    if (activeRole !== 'parent') return;
    const routine = data.masterRoutines.find(r => r.id === routineId);
    if (!routine) return;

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
    const shouldInjectToday = shouldScheduleApplyOnDate(assignmentRule, todayStr);

    setData(prev => {
      const matchedMasterIds = new Set();
      routine.tasks.forEach(t => {
        const matchedMaster = prev.masterTasks.find(
          mt => mt.id === t.masterTaskId || mt.title.toLowerCase().trim() === (t.title || '').toLowerCase().trim()
        );
        if (matchedMaster) matchedMasterIds.add(matchedMaster.id);
      });

      const updatedMasterTasks = customSchedule === 'today'
        ? prev.masterTasks
        : prev.masterTasks.map(mt => {
            if (!matchedMasterIds.has(mt.id)) return mt;
            const currentAssigned = mt.assignedChildren || [];
            const filtered = currentAssigned.filter(ac => (ac.childId || ac) !== childId);
            return { ...mt, assignedChildren: [...filtered, assignmentRule] };
          });

      if (!shouldInjectToday) {
        return { ...prev, masterTasks: updatedMasterTasks };
      }

      const existingForChild = prev.todayAssignments.filter(a => a.childId === childId);
      const existingTitles = existingForChild.map(a => a.title.toLowerCase().trim());
      const currentMaxOrder = existingForChild.reduce((max, a) => Math.max(max, a.orderIndex || 0), 0);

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
          isMandatory: Boolean(t.isMandatory || matchedMaster?.isMandatory),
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
        masterTasks: updatedMasterTasks,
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
        isMandatory: Boolean(masterTask.isMandatory),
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
      const parsedDefaultPts = taskData.defaultPoints !== undefined && taskData.defaultPoints !== ''
        ? Math.max(0, Number(taskData.defaultPoints))
        : 20;
      const safePoints = Number.isNaN(parsedDefaultPts) ? 20 : parsedDefaultPts;

      if (taskData.id) {
        return {
          ...prev,
          masterTasks: prev.masterTasks.map(mt =>
            mt.id === taskData.id
              ? { ...mt, ...taskData, defaultPoints: safePoints, isMandatory: Boolean(taskData.isMandatory) }
              : mt
          )
        };
      }
      const newTask = {
        ...taskData,
        id: `mt-${Date.now()}`,
        familyId: prev.family?.id || 'fam-1',
        defaultPoints: safePoints,
        isMandatory: Boolean(taskData.isMandatory),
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
        return { ...rt, masterTaskId: mId, orderIndex: idx + 1 };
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
  // REWARDS, RESERVED POINTS (ESCROW), COUPONS & LOCKOUTS
  // ----------------------------------------------------

  const requestRewardRedemption = (rewardId) => {
    const reward = data.rewards.find(r => r.id === rewardId);
    if (!reward) return { ok: false, error: 'Premio no encontrado.' };

    // Auto-unlock check if lockUntil expired
    if (reward.isLocked && (!reward.lockUntil || new Date(reward.lockUntil).getTime() > Date.now())) {
      return { ok: false, error: 'Este premio se encuentra bloqueado temporalmente.' };
    }

    // Check pending mandatory tasks (REQ-TASK-013)
    const pendingMandatory = getPendingMandatoryTasks(activeChildId);
    if (pendingMandatory.length > 0) {
      return {
        ok: false,
        error: `Primero debes completar tus tareas obligatorias: ${pendingMandatory.map(t => t.title).join(', ')}`
      };
    }

    // Check special reward required tasks (REQ-REW-002 / REQ-REW-006)
    const specialCheck = getSpecialRewardEligibility(reward, activeChildId);
    if (!specialCheck.eligible) {
      return {
        ok: false,
        error: `Para este premio especial faltan completar: ${specialCheck.missingTasks.map(t => t.title).join(', ')}`
      };
    }

    // Check FREE (non-reserved) balance (Escrow)
    const availablePts = getAvailablePointsForChild(activeChildId);
    if (availablePts < reward.pointsCost) {
      return {
        ok: false,
        error: `¡Te faltan ${reward.pointsCost - availablePts} puntos disponibles para este premio! 🚀`
      };
    }

    const todayStr = getTodayStr();
    const newRedemption = {
      id: `red-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      childId: activeChildId,
      rewardId: reward.id,
      rewardTitle: reward.title,
      pointsCost: Number(reward.pointsCost) || 0,
      iconSvg: reward.iconSvg,
      requestedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      requestedDate: todayStr,
      reservedFromClosedCycle: false,
      status: 'pending'
    };

    setData(prev => ({
      ...prev,
      pendingRedemptions: [...prev.pendingRedemptions, newRedemption]
    }));

    triggerConfetti();
    return { ok: true, redemption: newRedemption };
  };

  const authorizeRedemption = (redemptionId) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const targetRed = (data.pendingRedemptions || []).find(r => r.id === redemptionId);
    if (!targetRed) return { ok: false, error: 'Solicitud de canje no encontrada.' };
    const targetChild = (data.children || []).find(c => c.id === targetRed.childId);
    if (!targetRed.reservedFromClosedCycle && (targetChild?.currentPoints || 0) < (targetRed.pointsCost || 0)) {
      return { ok: false, error: 'Saldo insuficiente para autorizar el canje.' };
    }

    const todayStr = getTodayStr();
    const actorName = activeTutor?.name || 'Papás';
    const newCoupon = {
      id: `cpn-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      familyId: data.family?.id || 'fam-1',
      childId: targetRed.childId,
      rewardId: targetRed.rewardId || null,
      rewardTitle: targetRed.rewardTitle,
      iconSvg: targetRed.iconSvg || '🎁',
      origin: 'redemption',
      pointsSpent: Number(targetRed.pointsCost) || 0,
      proportionalAmount: null,
      status: 'active',
      issuedAt: new Date().toISOString(),
      issuedDate: todayStr,
      issuedBy: actorName,
      lockedUntil: null,
      usedAt: null,
      usedBy: null,
      revokedAt: null,
      revokedBy: null,
      revocationReason: null,
      sourceRefId: targetRed.id
    };

    setData(prev => {
      const red = prev.pendingRedemptions.find(r => r.id === redemptionId);
      if (!red) return prev;
      const updatedRedemptions = prev.pendingRedemptions.filter(r => r.id !== redemptionId);
      const nextTransactions = [...(prev.transactions || [])];

      if (!red.reservedFromClosedCycle && (red.pointsCost || 0) > 0) {
        nextTransactions.push({
          id: `tx-red-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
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
        });
      }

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
        pointsCost: Number(red.pointsCost) || 0,
        redeemedAt: red.requestedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isRefunded: false
      };

      return reconcileWithLedger({
        ...prev,
        pendingRedemptions: updatedRedemptions,
        coupons: [...(prev.coupons || []), newCoupon],
        transactions: nextTransactions,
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
    return { ok: true, coupon: newCoupon };
  };

  const denyRedemption = (redemptionId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const red = prev.pendingRedemptions.find(r => r.id === redemptionId);
      if (!red) return prev;
      const updatedPending = prev.pendingRedemptions.filter(r => r.id !== redemptionId);
      const todayStr = getTodayStr();
      const actorName = activeTutor?.name || 'Papás';

      // Si los puntos estaban apartados de un ciclo ya cerrado, convertirlos al premio proporcional en cupón
      if (red.reservedFromClosedCycle && (red.pointsCost || 0) > 0) {
        const autoLiq = prev.family?.autoLiquidation;
        const prop = computeProportionalReward(red.pointsCost, autoLiq);
        const linkedReward = prev.rewards.find(r => r.id === autoLiq?.rewardId);
        const isRewardLocked = Boolean(
          linkedReward?.isLocked && (!linkedReward.lockUntil || new Date(linkedReward.lockUntil).getTime() > Date.now())
        );

        if (prop) {
          const fallbackCoupon = {
            id: `cpn-deny-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            familyId: prev.family?.id || 'fam-1',
            childId: red.childId,
            rewardId: autoLiq?.rewardId || null,
            rewardTitle: prop.rewardTitle,
            iconSvg: linkedReward?.iconSvg || prop.iconSvg,
            origin: 'auto_liquidation',
            pointsSpent: red.pointsCost,
            proportionalAmount: prop.formattedAmount,
            status: 'active',
            issuedAt: new Date().toISOString(),
            issuedDate: red.requestedDate || todayStr,
            issuedBy: `Conversión tras rechazo (${actorName})`,
            lockedUntil: isRewardLocked ? (linkedReward.lockUntil || 'indefinite') : null,
            usedAt: null,
            usedBy: null,
            revokedAt: null,
            revokedBy: null,
            revocationReason: null,
            sourceRefId: red.id
          };
          return {
            ...prev,
            pendingRedemptions: updatedPending,
            coupons: [...(prev.coupons || []), fallbackCoupon]
          };
        }
      }

      return {
        ...prev,
        pendingRedemptions: updatedPending
      };
    });
  };

  // Exclusive Parental Coupon Controls (REQ-REW-009)
  const grantCouponToChild = (childId, rewardId, reason = '') => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const reward = data.rewards.find(r => r.id === rewardId);
    if (!reward) return { ok: false, error: 'Premio no encontrado en el catálogo.' };
    if (reward.isLocked) {
      return {
        ok: false,
        error: 'Este premio está bloqueado. Desbloquéalo primero en Premios para otorgarlo como cupón.'
      };
    }
    const todayStr = getTodayStr();
    const actorName = activeTutor?.name || 'Papás';

    const newCoupon = {
      id: `cpn-gift-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      familyId: data.family?.id || 'fam-1',
      childId,
      rewardId: reward.id,
      rewardTitle: reward.title,
      iconSvg: reward.iconSvg || '🎁',
      origin: 'parent_gift',
      pointsSpent: 0,
      proportionalAmount: null,
      status: 'active',
      issuedAt: new Date().toISOString(),
      issuedDate: todayStr,
      issuedBy: reason ? `${actorName} (${reason})` : actorName,
      lockedUntil: null,
      usedAt: null,
      usedBy: null,
      revokedAt: null,
      revokedBy: null,
      revocationReason: null,
      sourceRefId: null
    };

    setData(prev => ({
      ...prev,
      coupons: [...(prev.coupons || []), newCoupon]
    }));
    triggerConfetti();
    return { ok: true, coupon: newCoupon };
  };

  const markCouponAsUsed = (couponId, restoreMeta = null) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const actorName = activeTutor?.name || 'Papás';
    const nextUsedAt = restoreMeta?.usedAt || new Date().toISOString();
    const nextUsedBy = restoreMeta?.usedBy || actorName;
    setData(prev => ({
      ...prev,
      coupons: (prev.coupons || []).map(c =>
        c.id === couponId && c.status === 'active'
          ? { ...c, status: 'used', usedAt: nextUsedAt, usedBy: nextUsedBy }
          : c
      )
    }));
    return { ok: true };
  };

  const unmarkCouponAsUsed = (couponId) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const target = (data.coupons || []).find(c => c.id === couponId && c.status === 'used');
    setData(prev => ({
      ...prev,
      coupons: (prev.coupons || []).map(c => {
        if (c.id === couponId && c.status === 'used') {
          return { ...c, status: 'active', usedAt: null, usedBy: null };
        }
        return c;
      })
    }));
    return {
      ok: true,
      previousUsedAt: target?.usedAt || null,
      previousUsedBy: target?.usedBy || null
    };
  };

  const revokeCoupon = (couponId, reason = 'Eliminado por los padres', options = {}) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const shouldRefund = Boolean(options?.refundPoints);
    const actorName = activeTutor?.name || 'Papás';
    const target = (data.coupons || []).find(c => c.id === couponId && c.status === 'active');
    const spent = Number(target?.pointsSpent) || 0;
    const refundTxId = shouldRefund && spent > 0
      ? `tx-cpn-ref-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
      : null;

    setData(prev => {
      const todayStr = getTodayStr();
      let refundTx = null;

      const updatedCoupons = (prev.coupons || []).map(c => {
        if (c.id === couponId && c.status === 'active') {
          const prevSpent = Number(c.pointsSpent) || 0;
          if (shouldRefund && prevSpent > 0) {
            refundTx = {
              id: refundTxId || `tx-cpn-ref-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              familyId: prev.family?.id || 'fam-1',
              childId: c.childId,
              type: 'refund_reversal',
              points: prevSpent,
              reason: `Reembolso por cupón eliminado: ${c.rewardTitle}`,
              date: todayStr,
              timestamp: new Date().toISOString(),
              actor: actorName,
              isReversed: false,
              sourceRefId: c.id
            };
          }
          return {
            ...c,
            status: 'revoked',
            revokedAt: new Date().toISOString(),
            revokedBy: actorName,
            revocationReason: reason,
            refundedPoints: refundTx ? prevSpent : 0
          };
        }
        return c;
      });

      if (refundTx) {
        return reconcileWithLedger({
          ...prev,
          coupons: updatedCoupons,
          transactions: [...(prev.transactions || []), refundTx]
        }, todayStr);
      }

      return { ...prev, coupons: updatedCoupons };
    });

    return { ok: true, refundedPoints: shouldRefund ? spent : 0, refundTxId };
  };

  const restoreRevokedCoupon = (couponId, refundTxId = null) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const actorName = activeTutor?.name || 'Papás';

    setData(prev => {
      const currentTarget = (prev.coupons || []).find(c => c.id === couponId && c.status === 'revoked');
      if (!currentTarget) return prev;
      const todayStr = getTodayStr();
      const refundedAmt = Number(currentTarget.refundedPoints) || 0;

      const updatedCoupons = (prev.coupons || []).map(c =>
        c.id === couponId && c.status === 'revoked'
          ? {
              ...c,
              status: 'active',
              revokedAt: null,
              revokedBy: null,
              revocationReason: null,
              refundedPoints: 0
            }
          : c
      );

      if (refundedAmt > 0) {
        // Ledger inmutable (ADR-0002): marcar refund_reversal como revertida y emitir contra-asiento
        let matchedRefundTx = null;
        const updatedTransactions = (prev.transactions || []).map(tx => {
          const isMatch =
            (refundTxId && tx.id === refundTxId) ||
            (!refundTxId &&
              !matchedRefundTx &&
              tx.type === 'refund_reversal' &&
              !tx.isReversed &&
              tx.sourceRefId === couponId);
          if (isMatch) {
            matchedRefundTx = tx;
            return { ...tx, isReversed: true, reversedBy: actorName };
          }
          return tx;
        });

        const undoTx = {
          id: `tx-undo-cpn-ref-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          familyId: prev.family?.id || 'fam-1',
          childId: currentTarget.childId,
          type: 'retroactive_adjustment',
          points: -Math.abs(refundedAmt),
          reason: `Deshacer eliminación de cupón: ${currentTarget.rewardTitle}`,
          date: todayStr,
          timestamp: new Date().toISOString(),
          actor: actorName,
          isReversed: false,
          sourceRefId: matchedRefundTx?.id || couponId,
          affectsTotalEarned: false
        };

        return reconcileWithLedger({
          ...prev,
          coupons: updatedCoupons,
          transactions: [...updatedTransactions, undoTx]
        }, todayStr);
      }

      return { ...prev, coupons: updatedCoupons };
    });

    return { ok: true };
  };

  const saveReward = (rewardData) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const fam = data.family || {};
    const isResetActive = fam.pointsRule === 'daily_reset' || fam.pointsRule === 'weekly_reset';
    if (
      rewardData.id &&
      isResetActive &&
      fam.autoLiquidation?.rewardId === rewardData.id &&
      !Boolean(rewardData.isProportional)
    ) {
      return {
        ok: false,
        error: 'Este premio es el premio proporcional obligatorio del corte activo. Configura otro antes de quitarle el modo proporcional.'
      };
    }

    setData(prev => {
      const isSpecial = Boolean(rewardData.isSpecial);
      const rawCost = rewardData.pointsCost !== undefined && rewardData.pointsCost !== ''
        ? Number(rewardData.pointsCost)
        : (isSpecial ? 0 : 10);
      const safeCost = Number.isNaN(rawCost) ? (isSpecial ? 0 : 10) : Math.max(isSpecial ? 0 : 1, rawCost);

      const normalizedFields = {
        ...rewardData,
        pointsCost: safeCost,
        iconSvg: rewardData.iconSvg?.trim() || '🎁',
        isProportional: Boolean(rewardData.isProportional),
        proportionalType: rewardData.isProportional ? (rewardData.proportionalType || 'time_minutes') : null,
        pointsPerUnitBase: rewardData.isProportional ? Math.max(1, Number(rewardData.pointsPerUnitBase) || 1) : null,
        unitsPerBase: rewardData.isProportional ? Math.max(0.01, Number(rewardData.unitsPerBase) || 1) : null,
        unitLabel: rewardData.isProportional ? (rewardData.unitLabel || 'min') : null,
        isSpecial,
        requiredMasterTaskIds: isSpecial ? (rewardData.requiredMasterTaskIds || []) : [],
        requirementScope: isSpecial ? (rewardData.requirementScope || 'daily') : null
      };

      if (rewardData.id) {
        const shouldSyncAutoLiq =
          prev.family?.autoLiquidation?.rewardId === rewardData.id &&
          normalizedFields.isProportional;

        return {
          ...prev,
          family: shouldSyncAutoLiq
            ? {
                ...prev.family,
                autoLiquidation: {
                  ...prev.family.autoLiquidation,
                  rewardTitle: normalizedFields.title || prev.family.autoLiquidation.rewardTitle,
                  rewardType: normalizedFields.proportionalType || prev.family.autoLiquidation.rewardType,
                  pointsPerUnitBase: normalizedFields.pointsPerUnitBase,
                  unitsPerBase: normalizedFields.unitsPerBase,
                  unitLabel: normalizedFields.unitLabel
                }
              }
            : prev.family,
          rewards: prev.rewards.map(r => r.id === rewardData.id ? { ...r, ...normalizedFields } : r)
        };
      }
      const newReward = {
        ...normalizedFields,
        id: `rew-${Date.now()}`,
        familyId: prev.family?.id || 'fam-1',
        iconSvg: normalizedFields.iconSvg,
        isLocked: false,
        availableFor: rewardData.availableFor || 'all'
      };
      return {
        ...prev,
        rewards: [...prev.rewards, newReward]
      };
    });
    return { ok: true };
  };

  const deleteReward = (id) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const fam = data.family || {};
    const isResetActive = fam.pointsRule === 'daily_reset' || fam.pointsRule === 'weekly_reset';
    if (isResetActive && fam.autoLiquidation?.rewardId === id) {
      return {
        ok: false,
        error: 'Este premio es el premio proporcional obligatorio del corte activo. Configura otro antes de eliminarlo.'
      };
    }
    setData(prev => ({
      ...prev,
      rewards: prev.rewards.filter(r => r.id !== id)
    }));
    return { ok: true };
  };

  // Explicit non-toggling lock for one or multiple rewards (never unlocks already-locked items)
  const lockRewards = (rewardIds, lockConfig = {}) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const idSet = new Set(Array.isArray(rewardIds) ? rewardIds : [rewardIds]);
    if (idSet.size === 0) return { ok: false, error: 'Selecciona al menos un premio.' };
    const isIndefinite = lockConfig.lockUntil === null || lockConfig.lockDuration === 'Indefinido';
    const defaultUntil = new Date(Date.now() + 2 * 86400000).toISOString();
    let lockedCount = 0;

    setData(prev => ({
      ...prev,
      rewards: prev.rewards.map(r => {
        if (!idSet.has(r.id) || r.isLocked) return r;
        lockedCount += 1;
        return {
          ...r,
          isLocked: true,
          lockUntil: isIndefinite ? null : (lockConfig.lockUntil || defaultUntil),
          lockReason: lockConfig.lockReason || 'Restricción parental temporal',
          lockDuration: lockConfig.lockDuration || '2 días'
        };
      })
    }));
    return { ok: true, lockedCount };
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
        taskCountDelta: wasApproved ? -1 : 1,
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

  // Aprobación / Rechazo rápido de tareas marcadas por el niño que quedaron sin revisar al cierre (REQ-TASK-014)
  const approveUnreviewedPastTask = (dateStr, childId, taskId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const dayData = prev.calendarHistory?.[dateStr]?.[childId];
      if (!dayData) return prev;
      const targetTask = (dayData.tasks || []).find(t => t.id === taskId && t.status === 'unreviewed');
      if (!targetTask) return prev;

      const todayStr = getTodayStr();
      const actorName = activeTutor?.name || 'Papás';
      const updatedTasks = dayData.tasks.map(t =>
        t.id === taskId
          ? { ...t, status: 'approved', approvedBy: actorName, isRetroactivelyModified: true }
          : t
      );

      const allApproved = updatedTasks.every(t => t.status === 'approved');
      const anyApproved = updatedTasks.some(t => t.status === 'approved');
      const hasPenalties = ((dayData.penaltiesList?.length || 0) > 0) || ((dayData.penalties || 0) > 0);
      const newStatus = allApproved && !hasPenalties ? 'full' : anyApproved && !hasPenalties ? 'partial' : 'missed';

      const newTx = {
        id: `tx-unrev-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'retroactive_adjustment',
        points: targetTask.points || 0,
        taskCountDelta: 1,
        reason: `Aprobación rápida de tarea de ${dateStr}: ${targetTask.title}`,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: actorName,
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
              netPoints: (dayData.netPoints || 0) + (targetTask.points || 0)
            }
          }
        }
      }, todayStr);
    });
    triggerConfetti();
  };

  const rejectUnreviewedPastTask = (dateStr, childId, taskId) => {
    if (activeRole !== 'parent') return;
    setData(prev => {
      const dayData = prev.calendarHistory?.[dateStr]?.[childId];
      if (!dayData) return prev;
      const updatedTasks = (dayData.tasks || []).map(t =>
        t.id === taskId && t.status === 'unreviewed'
          ? { ...t, status: 'missed', isRetroactivelyModified: true }
          : t
      );
      const anyApproved = updatedTasks.some(t => t.status === 'approved');
      const hasPenalties = ((dayData.penaltiesList?.length || 0) > 0) || ((dayData.penalties || 0) > 0);
      const newStatus = anyApproved && !hasPenalties ? 'partial' : 'missed';

      return {
        ...prev,
        calendarHistory: {
          ...prev.calendarHistory,
          [dateStr]: {
            ...prev.calendarHistory[dateStr],
            [childId]: {
              ...dayData,
              status: newStatus,
              tasks: updatedTasks
            }
          }
        }
      };
    });
  };

  // Revocación Unificada de Tarea Mal Realizada o Incompleta (4 Opciones + Guarda Cero Saldo Negativo) [REQ-CAL-004]
  const revokeApprovedTask = ({
    scope = 'history',
    dateStr,
    childId,
    taskId,
    resolution = 'no_penalty',
    repairTaskTitle = '',
    repairMasterTaskId = null,
    couponIdToRevoke = null,
    reason = 'Tarea mal realizada o incompleta'
  }) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const todayStr = getTodayStr();
    const effectiveDate = dateStr || todayStr;
    const actorName = activeTutor?.name || 'Papás';

    // Locate target task first to perform synchronous validation before mutating
    const targetTask =
      scope === 'today'
        ? (data.todayAssignments || []).find(a => a.id === taskId && a.childId === childId && a.status === 'approved')
        : (data.calendarHistory?.[effectiveDate]?.[childId]?.tasks || []).find(
            t => t.id === taskId && t.status === 'approved'
          );

    if (!targetTask) {
      return { ok: false, error: 'La tarea no está aprobada o ya fue revocada.' };
    }

    const taskPoints = Math.max(0, Number(targetTask.points) || 0);
    const child = data.children.find(c => c.id === childId);
    const availablePts = getAvailablePointsForChild(childId);

    // Guarda estricta Opción 3: Cero Saldo Negativo
    if (resolution === 'deduct_points') {
      if (availablePts < taskPoints) {
        return {
          ok: false,
          error: `No se pueden descontar ${taskPoints} pts porque ${child?.name || 'el niño'} solo tiene ${availablePts} pts disponibles hoy (no se permite saldo negativo). Elige Tarea de Reparación, Eliminar Cupón o Solo Registro.`
        };
      }
    }

    // Guarda Opción 2: Cupón activo existente
    if (resolution === 'revoke_coupon') {
      const targetCoupon = (data.coupons || []).find(
        c => c.id === couponIdToRevoke && c.childId === childId && c.status === 'active'
      );
      if (!targetCoupon) {
        return { ok: false, error: 'Selecciona un cupón activo (sin utilizar) del niño para anular.' };
      }
    }

    const resolvedAt = new Date().toISOString();

    // Opción "Fue aprobada por error": devuelve a pending (hoy) o missed (historial) sin marcar incomplete_revoked
    if (resolution === 'approved_by_error') {
      const cleanReason = (reason && reason !== 'Tarea mal realizada o incompleta')
        ? reason
        : 'Aprobada por error';

      setData(prev => {
        let nextTodayAssignments = [...(prev.todayAssignments || [])];
        const nextTransactions = [...(prev.transactions || [])];

        if (scope === 'today') {
          nextTodayAssignments = nextTodayAssignments.map(a =>
            a.id === taskId
              ? {
                  ...a,
                  status: 'pending',
                  approvedBy: null,
                  completedAt: null,
                  isRetroactivelyModified: false,
                  revocationReason: null,
                  resolutionType: null
                }
              : a
          );
        }

        const existingDateObj = prev.calendarHistory?.[effectiveDate] || {};
        const existingChildDay = existingDateObj[childId];
        let nextCalendarHistory = prev.calendarHistory;

        if (existingChildDay) {
          const updatedHistTasks = (existingChildDay.tasks || []).map(t =>
            t.id === taskId
              ? {
                  ...t,
                  status: scope === 'today' ? 'pending' : 'missed',
                  approvedBy: null,
                  isRetroactivelyModified: scope !== 'today',
                  revocationReason: cleanReason,
                  resolutionType: 'approved_by_error',
                  resolvedAt,
                  resolvedBy: actorName
                }
              : t
          );
          const anyApproved = updatedHistTasks.some(t => t.status === 'approved');
          nextCalendarHistory = {
            ...prev.calendarHistory,
            [effectiveDate]: {
              ...existingDateObj,
              [childId]: {
                ...existingChildDay,
                status: anyApproved ? 'partial' : 'missed',
                tasks: updatedHistTasks,
                netPoints: Math.max(0, (existingChildDay.netPoints || 0) - taskPoints)
              }
            }
          };
        }

        const cycleStart = getActiveCycleStartDate(todayStr, prev.family?.pointsRule || 'continuous');
        const isClosedCycle = Boolean(cycleStart && effectiveDate < cycleStart);

        nextTransactions.push({
          id: `tx-rev-err-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          familyId: prev.family?.id || 'fam-1',
          childId,
          type: 'retroactive_adjustment',
          points: -taskPoints,
          taskCountDelta: -1,
          affectsTotalEarned: true,
          reason: `Aprobación deshecha por error: ${targetTask.title} (${effectiveDate})`,
          date: isClosedCycle ? effectiveDate : todayStr,
          timestamp: resolvedAt,
          actor: actorName,
          isReversed: false,
          sourceRefId: targetTask.id
        });

        return reconcileWithLedger({
          ...prev,
          todayAssignments: nextTodayAssignments,
          transactions: nextTransactions,
          calendarHistory: nextCalendarHistory
        }, todayStr);
      });

      return { ok: true, resolution: 'approved_by_error' };
    }

    const revocationMeta = {
      status: 'incomplete_revoked',
      isRetroactivelyModified: true,
      approvedBy: null,
      revocationReason: reason || 'Tarea mal realizada o incompleta',
      resolutionType: resolution,
      resolvedAt,
      resolvedBy: actorName
    };

    setData(prev => {
      let nextTodayAssignments = [...(prev.todayAssignments || [])];
      let nextCoupons = [...(prev.coupons || [])];
      const nextTransactions = [...(prev.transactions || [])];

      // 1) Update task in todayAssignments if scope === 'today'
      if (scope === 'today') {
        nextTodayAssignments = nextTodayAssignments.map(a =>
          a.id === taskId ? { ...a, ...revocationMeta } : a
        );
      }

      // 2) Always record in calendarHistory[effectiveDate][childId] (Invariante de Auditoría)
      const existingDateObj = prev.calendarHistory?.[effectiveDate] || {};
      const existingChildDay = existingDateObj[childId] || {
        status: 'missed',
        netPoints: 0,
        penalties: 0,
        tasks: [],
        bonuses: [],
        penaltiesList: [],
        redemptions: []
      };

      const taskExistsInHist = (existingChildDay.tasks || []).some(t => t.id === taskId);
      const updatedHistTasks = taskExistsInHist
        ? existingChildDay.tasks.map(t => (t.id === taskId ? { ...t, ...revocationMeta } : t))
        : [
            ...(existingChildDay.tasks || []),
            {
              id: targetTask.id,
              title: targetTask.title,
              points: taskPoints,
              completedAt: targetTask.completedAt || null,
              ...revocationMeta
            }
          ];

      const anyApproved = updatedHistTasks.some(t => t.status === 'approved');
      const updatedDayStatus = anyApproved ? 'partial' : 'missed';

      // 3) Apply selected resolution
      if (resolution === 'repair_task') {
        const childTasksToday = nextTodayAssignments.filter(a => a.childId === childId);
        const maxOrder = childTasksToday.reduce((m, a) => Math.max(m, a.orderIndex || 0), 0);
        const chosenTitle = (repairTaskTitle || '').trim() || `Reparar: ${targetTask.title}`;
        nextTodayAssignments.push({
          id: `asg-repair-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          familyId: prev.family?.id || 'fam-1',
          childId,
          masterTaskId: repairMasterTaskId || null,
          date: todayStr,
          title: chosenTitle,
          points: 0,
          isMandatory: true,
          isRepairTask: true,
          repairSourceDate: effectiveDate,
          repairSourceTaskId: targetTask.id,
          approvalMode: 'kid_request',
          iconSvg: '🛠️',
          orderIndex: maxOrder + 1,
          status: 'pending',
          note: `Tarea de reparación obligatoria (0 pts) por "${targetTask.title}" del ${effectiveDate}. Completar para habilitar canjes.`,
          completedAt: null,
          instanceTag: null
        });
      } else if (resolution === 'revoke_coupon' && couponIdToRevoke) {
        nextCoupons = nextCoupons.map(c =>
          c.id === couponIdToRevoke && c.status === 'active'
            ? {
                ...c,
                status: 'revoked',
                revokedAt: resolvedAt,
                revokedBy: actorName,
                revocationReason: `Tarea mal realizada/incompleta: ${targetTask.title} (${effectiveDate})`
              }
            : c
        );
      }

      // 4) Emit ledger entry
      const cycleStart = getActiveCycleStartDate(todayStr, prev.family?.pointsRule || 'continuous');
      const isClosedCycle = Boolean(cycleStart && effectiveDate < cycleStart);

      if (resolution === 'deduct_points' && taskPoints > 0) {
        nextTransactions.push({
          id: `tx-rev-deduct-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          familyId: prev.family?.id || 'fam-1',
          childId,
          type: 'retroactive_adjustment',
          points: -taskPoints,
          taskCountDelta: -1,
          reason: `Descuento por tarea mal realizada/incompleta: ${targetTask.title} (${effectiveDate})`,
          date: todayStr,
          timestamp: resolvedAt,
          actor: actorName,
          isReversed: false,
          sourceRefId: targetTask.id
        });
      } else {
        // Sin descuento del saldo actual; registra auditoría y ajuste histórico si el ciclo ya cerró
        nextTransactions.push({
          id: `tx-rev-audit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          familyId: prev.family?.id || 'fam-1',
          childId,
          type: 'retroactive_adjustment',
          points: isClosedCycle ? -taskPoints : 0,
          taskCountDelta: -1,
          affectsTotalEarned: isClosedCycle,
          reason: `Tarea mal realizada/incompleta (${resolution}): ${targetTask.title} (${effectiveDate})`,
          date: isClosedCycle ? effectiveDate : todayStr,
          timestamp: resolvedAt,
          actor: actorName,
          isReversed: false,
          sourceRefId: targetTask.id
        });
      }

      return reconcileWithLedger({
        ...prev,
        todayAssignments: nextTodayAssignments,
        coupons: nextCoupons,
        transactions: nextTransactions,
        calendarHistory: {
          ...prev.calendarHistory,
          [effectiveDate]: {
            ...existingDateObj,
            [childId]: {
              ...existingChildDay,
              status: updatedDayStatus,
              tasks: updatedHistTasks,
              netPoints: Math.max(0, (existingChildDay.netPoints || 0) - taskPoints)
            }
          }
        }
      }, todayStr);
    });

    return { ok: true };
  };

  const refundPastRedemption = (dateStr, childId, redemptionId) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    const currentDayData = data.calendarHistory?.[dateStr]?.[childId];
    const existing = (currentDayData?.redemptions || []).find(r => r.id === redemptionId);
    if (!existing || existing.isRefunded) return { ok: false, error: 'Canje no disponible para reembolso.' };

    const refundTxId = `tx-refund-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const revokedCouponIds = (data.coupons || [])
      .filter(c => c.sourceRefId === redemptionId && c.status === 'active')
      .map(c => c.id);
    const refundPoints = existing.pointsCost;
    const rewardTitle = existing.rewardTitle;

    setData(prev => {
      const dayData = prev.calendarHistory[dateStr]?.[childId];
      if (!dayData) return prev;

      const prevExisting = (dayData.redemptions || []).find(r => r.id === redemptionId);
      if (!prevExisting || prevExisting.isRefunded) return prev;

      const updatedRedemptions = (dayData.redemptions || []).map(r =>
        r.id === redemptionId ? { ...r, isRefunded: true } : r
      );

      const todayStr = getTodayStr();
      const actorName = activeTutor?.name || 'Papás';
      const refundTx = {
        id: refundTxId,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'refund_reversal',
        points: prevExisting.pointsCost,
        reason: `Reembolso de canje: ${prevExisting.rewardTitle} (${dateStr})`,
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
          tx.sourceRefId === redemptionId
        ) {
          return { ...tx, isReversed: true, reversedBy: actorName };
        }
        return tx;
      });

      // Si el canje generó un cupón aún activo, anularlo también para evitar doble uso
      const revokedIdSet = new Set(revokedCouponIds);
      const updatedCoupons = (prev.coupons || []).map(c =>
        (revokedIdSet.has(c.id) || (c.sourceRefId === redemptionId && c.status === 'active'))
          ? {
              ...c,
              status: 'revoked',
              revokedAt: new Date().toISOString(),
              revokedBy: actorName,
              revocationReason: 'Canje reembolsado desde el calendario'
            }
          : c
      );

      return reconcileWithLedger({
        ...prev,
        coupons: updatedCoupons,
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

    return { ok: true, refundTxId, revokedCouponIds, pointsCost: refundPoints, rewardTitle };
  };

  const undoRefundPastRedemption = (dateStr, childId, redemptionId, refundTxId, revokedCouponIds = []) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    setData(prev => {
      const dayData = prev.calendarHistory[dateStr]?.[childId];
      if (!dayData) return prev;

      const targetRedemption = (dayData.redemptions || []).find(r => r.id === redemptionId);
      if (!targetRedemption || !targetRedemption.isRefunded) return prev;

      const todayStr = getTodayStr();
      const actorName = activeTutor?.name || 'Papás';
      const revokedSet = new Set(revokedCouponIds || []);

      const updatedRedemptions = (dayData.redemptions || []).map(r =>
        r.id === redemptionId ? { ...r, isRefunded: false } : r
      );

      // Append-only: marcamos la tx de reembolso como revertida y emitimos asiento compensatorio
      const undoTx = {
        id: `tx-undo-refund-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'retroactive_adjustment',
        points: -Math.abs(targetRedemption.pointsCost || 0),
        reason: `Deshacer reembolso de canje: ${targetRedemption.rewardTitle} (${dateStr})`,
        date: todayStr,
        timestamp: new Date().toISOString(),
        actor: actorName,
        isReversed: false,
        sourceRefId: refundTxId || redemptionId,
        affectsTotalEarned: false
      };

      const updatedTransactions = (prev.transactions || []).map(tx => {
        if (refundTxId && tx.id === refundTxId) {
          return { ...tx, isReversed: true, reversedBy: actorName };
        }
        if (
          tx.childId === childId &&
          tx.type === 'reward_redemption' &&
          tx.isReversed &&
          tx.sourceRefId === redemptionId
        ) {
          return { ...tx, isReversed: false, reversedBy: null };
        }
        return tx;
      });

      const updatedCoupons = (prev.coupons || []).map(c =>
        revokedSet.has(c.id) && c.status === 'revoked'
          ? {
              ...c,
              status: 'active',
              revokedAt: null,
              revokedBy: null,
              revocationReason: null
            }
          : c
      );

      return reconcileWithLedger({
        ...prev,
        coupons: updatedCoupons,
        transactions: [...updatedTransactions, undoTx],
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

    return { ok: true };
  };

  const refundRedemption = (redemptionId, childId, dateStr) => {
    return refundPastRedemption(dateStr, childId, redemptionId);
  };

  const revertPastBonusOrPenalty = (dateStr, childId, itemId, itemType) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    if (itemType !== 'bonus' && itemType !== 'penalty') return { ok: false };

    const currentDayData = data.calendarHistory?.[dateStr]?.[childId];
    const sourceList = itemType === 'bonus' ? currentDayData?.bonuses : currentDayData?.penaltiesList;
    const currentItem = (sourceList || []).find(item => item.id === itemId);
    if (!currentItem || currentItem.isReversed) return { ok: false };

    const revertTxId = `tx-revert-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const pointDelta = itemType === 'bonus' ? -Math.abs(currentItem.points) : Math.abs(currentItem.points);
    const todayStr = getTodayStr();
    const txDate = itemType === 'bonus' ? dateStr : todayStr;
    const itemLabel = currentItem.reason || (itemType === 'bonus' ? 'Bono' : 'Sanción');

    setData(prev => {
      const dayData = prev.calendarHistory[dateStr]?.[childId];
      if (!dayData) return prev;

      let updatedBonuses = dayData.bonuses || [];
      let updatedPenaltiesList = dayData.penaltiesList || [];
      const actorName = activeTutor?.name || 'Papás';
      let reasonText = '';

      if (itemType === 'bonus') {
        const targetBonus = updatedBonuses.find(b => b.id === itemId);
        if (!targetBonus || targetBonus.isReversed) return prev;
        reasonText = `Anulación de bono: ${targetBonus.reason || 'Bono'} (${dateStr})`;
        updatedBonuses = updatedBonuses.map(b => b.id === itemId ? { ...b, isReversed: true, reversedBy: actorName } : b);
      } else {
        const targetPenalty = updatedPenaltiesList.find(p => p.id === itemId);
        if (!targetPenalty || targetPenalty.isReversed) return prev;
        reasonText = `Anulación de sanción: ${targetPenalty.reason || 'Sanción'} (${dateStr})`;
        updatedPenaltiesList = updatedPenaltiesList.map(p => p.id === itemId ? { ...p, isReversed: true, reversedBy: actorName } : p);
      }

      const revertTx = {
        id: revertTxId,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'retroactive_adjustment',
        points: pointDelta,
        reason: reasonText,
        date: txDate,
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

    return { ok: true, revertTxId, pointDelta, txDate, itemLabel };
  };

  const undoRevertPastBonusOrPenalty = (dateStr, childId, itemId, itemType, revertTxId, pointDelta, txDate) => {
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    if (itemType !== 'bonus' && itemType !== 'penalty') return { ok: false };

    setData(prev => {
      const dayData = prev.calendarHistory[dateStr]?.[childId];
      if (!dayData) return prev;

      const actorName = activeTutor?.name || 'Papás';
      let updatedBonuses = dayData.bonuses || [];
      let updatedPenaltiesList = dayData.penaltiesList || [];
      let restoredDelta = -pointDelta;

      if (itemType === 'bonus') {
        const target = updatedBonuses.find(b => b.id === itemId);
        if (!target || !target.isReversed) return prev;
        restoredDelta = Math.abs(target.points);
        updatedBonuses = updatedBonuses.map(b =>
          b.id === itemId ? { ...b, isReversed: false, reversedBy: null } : b
        );
      } else {
        const target = updatedPenaltiesList.find(p => p.id === itemId);
        if (!target || !target.isReversed) return prev;
        restoredDelta = -Math.abs(target.points);
        updatedPenaltiesList = updatedPenaltiesList.map(p =>
          p.id === itemId ? { ...p, isReversed: false, reversedBy: null } : p
        );
      }

      const todayStr = getTodayStr();
      const undoTx = {
        id: `tx-undo-revert-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: 'retroactive_adjustment',
        points: restoredDelta,
        reason: `Deshacer anulación de ${itemType === 'bonus' ? 'bono' : 'sanción'} (${dateStr})`,
        date: txDate || (itemType === 'bonus' ? dateStr : todayStr),
        timestamp: new Date().toISOString(),
        actor: actorName,
        isReversed: false,
        sourceRefId: revertTxId || itemId,
        affectsTotalEarned: itemType === 'bonus'
      };

      const updatedTransactions = (prev.transactions || []).map(tx =>
        revertTxId && tx.id === revertTxId
          ? { ...tx, isReversed: true, reversedBy: actorName }
          : tx
      );

      const remainingPenalties = updatedPenaltiesList
        .filter(p => !p.isReversed)
        .reduce((sum, p) => sum + Math.abs(p.points || 0), 0);

      const updatedHistoryDay = {
        ...dayData,
        bonuses: updatedBonuses,
        penaltiesList: updatedPenaltiesList,
        penalties: remainingPenalties,
        netPoints: (dayData.netPoints || 0) + restoredDelta
      };

      return reconcileWithLedger({
        ...prev,
        transactions: [...updatedTransactions, undoTx],
        calendarHistory: {
          ...prev.calendarHistory,
          [dateStr]: {
            ...prev.calendarHistory[dateStr],
            [childId]: updatedHistoryDay
          }
        }
      }, todayStr);
    });

    return { ok: true };
  };

  // ----------------------------------------------------
  // QUICK POINTS (BONUSES & PENALTIES) & GAMIFICATION
  // ----------------------------------------------------
  const applyQuickPoints = (childId, points, reason, isBonus = true) => {
    if (activeRole !== 'parent') return;
    const delta = isBonus ? Math.abs(points) : -Math.abs(points);
    const todayStr = getTodayStr();
    const actorName = activeTutor?.name || 'Papás';
    const nowIso = new Date().toISOString();

    setData(prev => {
      const txId = `tx-quick-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const cleanReason = reason || (isBonus ? 'Bono especial' : 'Sanción rápida');
      const newTx = {
        id: txId,
        familyId: prev.family?.id || 'fam-1',
        childId,
        type: isBonus ? 'bonus' : 'penalty',
        points: delta,
        reason: cleanReason,
        date: todayStr,
        timestamp: nowIso,
        actor: actorName,
        isReversed: false
      };

      // Sincronizar también en calendarHistory[todayStr][childId] para auditoría completa
      const existingDate = prev.calendarHistory?.[todayStr] || {};
      const existingChildDay = existingDate[childId] || {
        status: 'empty',
        netPoints: 0,
        penalties: 0,
        tasks: [],
        bonuses: [],
        penaltiesList: [],
        redemptions: []
      };

      const nextBonuses = isBonus
        ? [
            ...(existingChildDay.bonuses || []),
            { id: txId, points: Math.abs(points), reason: cleanReason, timestamp: nowIso, actor: actorName, isReversed: false }
          ]
        : existingChildDay.bonuses || [];

      const nextPenaltiesList = !isBonus
        ? [
            ...(existingChildDay.penaltiesList || []),
            { id: txId, points: -Math.abs(points), reason: cleanReason, timestamp: nowIso, actor: actorName, isReversed: false }
          ]
        : existingChildDay.penaltiesList || [];

      return reconcileWithLedger({
        ...prev,
        transactions: [...(prev.transactions || []), newTx],
        calendarHistory: {
          ...prev.calendarHistory,
          [todayStr]: {
            ...existingDate,
            [childId]: {
              ...existingChildDay,
              bonuses: nextBonuses,
              penaltiesList: nextPenaltiesList,
              penalties: (existingChildDay.penalties || 0) + (isBonus ? 0 : Math.abs(points)),
              netPoints: (existingChildDay.netPoints || 0) + delta
            }
          }
        }
      }, todayStr);
    });

    if (isBonus) triggerConfetti();
  };

  const addBonusOrPenalty = (childId, points, reason, type) => {
    applyQuickPoints(childId, points, reason, type === 'bonus');
  };

  // Rutina de Cierre de Jornada, Protección de Puntos Apartados y Auto-Canje Proporcional a Cupón (v2.2)
  const executeDailyReset = useCallback((dateStr = getTodayStr()) => {
    setData(prev => {
      const family = prev.family || {};
      const nextTodayStr = getTodayStr();
      const isDailyReset = family.pointsRule === 'daily_reset';
      const isWeeklyReset = family.pointsRule === 'weekly_reset';
      const targetDate = new Date(dateStr + 'T12:00:00');
      const isSunday = targetDate.getDay() === 0;
      const crossedWeek = isWeeklyReset && hasCrossedWeeklyCycle(dateStr, nextTodayStr);
      const shouldResetPoints = isDailyReset || (isWeeklyReset && (isSunday || crossedWeek));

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

        // Distinguir explícitamente tareas marcadas por el niño (requested -> unreviewed) de no iniciadas (pending -> missed)
        const childAssignments = (prev.todayAssignments || [])
          .filter(a => a.childId === child.id && (!a.date || a.date === dateStr))
          .map(t => {
            if (t.status === 'requested') return { ...t, status: 'unreviewed' };
            if (t.status === 'pending') return { ...t, status: 'missed' };
            return t;
          });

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
      const newCoupons = [];
      let nextPendingRedemptions = [...(prev.pendingRedemptions || [])];
      const autoLiq = family.autoLiquidation;

      if (shouldResetPoints) {
        prev.children.forEach(child => {
          const resetTxId = `tx-reset-${child.id}-${dateStr}`;
          if (existingTxIds.has(resetTxId)) return;

          const pointsAtClose = projectChildFromLedger(
            child,
            prev.transactions || [],
            family.pointsRule,
            dateStr
          ).currentPoints;

          if (pointsAtClose <= 0) return;

          // 1) Proteger puntos apartados en solicitudes pendientes de canje del ciclo que cierra
          let reservedFromClose = 0;
          nextPendingRedemptions = nextPendingRedemptions.map(red => {
            if (
              red.childId === child.id &&
              red.status === 'pending' &&
              !red.reservedFromClosedCycle &&
              (!red.requestedDate || red.requestedDate <= dateStr)
            ) {
              const cost = Number(red.pointsCost) || 0;
              if (reservedFromClose + cost <= pointsAtClose) {
                reservedFromClose += cost;
                if (cost > 0) {
                  newTransactions.push({
                    id: `tx-reserve-${red.id}-${dateStr}`,
                    familyId: family.id || 'fam-1',
                    childId: child.id,
                    type: 'points_reserved',
                    points: -cost,
                    reason: `Puntos apartados para solicitud pendiente: ${red.rewardTitle}`,
                    date: dateStr,
                    timestamp: new Date().toISOString(),
                    actor: 'Sistema (Apartado al Cierre)',
                    isReversed: false,
                    sourceRefId: red.id
                  });
                }
                return { ...red, reservedFromClosedCycle: true };
              }
            }
            return red;
          });

          // 2) Auto-canjear saldo libre sobrante a Cupón Proporcional (sin points_expiration)
          const freePointsToLiquidate = Math.max(0, pointsAtClose - reservedFromClose);
          if (freePointsToLiquidate <= 0) return;

          const prop = computeProportionalReward(freePointsToLiquidate, autoLiq);
          if (prop) {
            const linkedReward = (prev.rewards || []).find(r => r.id === autoLiq?.rewardId);
            const isRewardLocked = Boolean(
              linkedReward?.isLocked && (!linkedReward.lockUntil || new Date(linkedReward.lockUntil).getTime() > Date.now())
            );
            const reason = `Auto-canje por cierre de jornada: ${freePointsToLiquidate} pts = ${prop.formattedAmount} (${prop.baseTitle})`;

            newTransactions.push({
              id: resetTxId,
              familyId: family.id || 'fam-1',
              childId: child.id,
              type: 'reward_redemption',
              points: -freePointsToLiquidate,
              reason,
              date: dateStr,
              timestamp: new Date().toISOString(),
              actor: 'Sistema (Cierre Diario)',
              isReversed: false
            });

            newCoupons.push({
              id: `cpn-reset-${child.id}-${dateStr}`,
              familyId: family.id || 'fam-1',
              childId: child.id,
              rewardId: autoLiq?.rewardId || null,
              rewardTitle: prop.rewardTitle,
              iconSvg: linkedReward?.iconSvg || prop.iconSvg,
              origin: 'auto_liquidation',
              pointsSpent: freePointsToLiquidate,
              proportionalAmount: prop.formattedAmount,
              status: 'active',
              issuedAt: new Date().toISOString(),
              issuedDate: dateStr,
              issuedBy: 'Sistema (Cierre Automático)',
              lockedUntil: isRewardLocked ? (linkedReward.lockUntil || 'indefinite') : null,
              usedAt: null,
              usedBy: null,
              revokedAt: null,
              revokedBy: null,
              revocationReason: null,
              sourceRefId: resetTxId
            });

            // También visible en redemptions del calendario de esa fecha
            const childDayEntry = updatedCalendarHistory[dateStr]?.[child.id];
            if (childDayEntry) {
              updatedCalendarHistory[dateStr][child.id] = {
                ...childDayEntry,
                redemptions: [
                  ...(childDayEntry.redemptions || []),
                  {
                    id: resetTxId,
                    rewardTitle: `Auto-canje: ${prop.rewardTitle}`,
                    pointsCost: freePointsToLiquidate,
                    redeemedAt: '23:59',
                    isRefunded: false
                  }
                ]
              };
            }
          } else {
            // Respaldo defensivo solo si un estado legado carece de premio proporcional válido
            newTransactions.push({
              id: resetTxId,
              familyId: family.id || 'fam-1',
              childId: child.id,
              type: 'points_expiration',
              points: -freePointsToLiquidate,
              reason: `Expiración de puntos al cierre de ciclo (${dateStr})`,
              date: dateStr,
              timestamp: new Date().toISOString(),
              actor: 'Sistema (Cierre Diario)',
              isReversed: false
            });
          }
        });
      }

      let nextTodayAssignments = prev.todayAssignments;
      let nextScheduledTasks = prev.scheduledTasks || [];
      if (nextTodayStr > dateStr) {
        // Regenerar tareas del nuevo día desde masterTasks + tareas de reparación + preprogramadas para nextTodayStr
        const generated = [];
        prev.children.forEach(child => {
          let orderIdx = 1;

          // Arrastre de tareas de reparación pendientes (0 pts, obligatorias)
          const pendingRepairs = (prev.todayAssignments || []).filter(
            a => a.childId === child.id && a.isRepairTask && a.status !== 'approved'
          );
          pendingRepairs.forEach(rep => {
            generated.push({
              ...rep,
              date: nextTodayStr,
              orderIndex: orderIdx++
            });
          });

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
                isMandatory: Boolean(mt.isMandatory),
                isRepairTask: false,
                approvalMode: mt.defaultApprovalMode,
                iconSvg: mt.iconSvg,
                orderIndex: orderIdx++,
                status: 'pending',
                note: mt.description || '',
                completedAt: null
              });
            }
          });

          // Materializar tareas preprogramadas desde el calendario para nextTodayStr
          const scheduledForToday = nextScheduledTasks.filter(
            st => st.childId === child.id && st.date === nextTodayStr
          );
          scheduledForToday.forEach(st => {
            generated.push({
              id: `asg-${st.id}`,
              familyId: st.familyId || family.id || 'fam-1',
              childId: child.id,
              masterTaskId: st.masterTaskId || null,
              date: nextTodayStr,
              title: st.title,
              points: st.points,
              isMandatory: Boolean(st.isMandatory),
              isRepairTask: false,
              approvalMode: st.approvalMode || 'kid_request',
              iconSvg: st.iconSvg || '⭐',
              orderIndex: orderIdx++,
              status: 'pending',
              note: st.note || '',
              completedAt: null
            });
          });
        });
        nextTodayAssignments = generated;
        nextScheduledTasks = nextScheduledTasks.filter(st => st.date !== nextTodayStr);
      }

      const nextState = {
        ...prev,
        lastResetDate: nextTodayStr,
        todayAssignments: nextTodayAssignments,
        scheduledTasks: nextScheduledTasks,
        pendingRedemptions: nextPendingRedemptions,
        coupons: [...(prev.coupons || []), ...newCoupons],
        transactions: [...(prev.transactions || []), ...newTransactions],
        calendarHistory: updatedCalendarHistory
      };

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
      const rawPts = Number(childData.currentPoints);
      const initialPts = Math.max(0, Number.isFinite(rawPts) ? rawPts : 0);
      const childId = `child-${Date.now()}`;
      const todayStr = getTodayStr();
      const newChild = {
        ...childData,
        id: childId,
        familyId: prev.family?.id || 'fam-1',
        currentPoints: initialPts,
        totalPointsEarned: initialPts,
        baseCompletedTasks: 0,
        level: calculateLevelFromPoints(initialPts),
        avatar: childData.avatar || '⭐',
        colorTheme: childData.colorTheme || '#3B82F6',
        bgColor: childData.bgColor || '#EFF6FF',
        borderColor: childData.borderColor || '#BFDBFE'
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
    if (activeRole !== 'parent') return { ok: false, error: 'Se requiere Modo Padres.' };
    let processedSettings = { ...newSettings };
    if (processedSettings.masterPin) {
      const salt = generateSalt();
      const digest = await hashPin(processedSettings.masterPin, salt);
      delete processedSettings.masterPin;
      processedSettings.masterPinHash = digest;
      processedSettings.masterPinSalt = salt;
    }

    const nextRule = processedSettings.pointsRule || data.family?.pointsRule || 'continuous';
    const nextAutoLiq = processedSettings.autoLiquidation !== undefined
      ? processedSettings.autoLiquidation
      : data.family?.autoLiquidation;

    // Guarda obligatoria: no se puede activar daily_reset o weekly_reset sin premio proporcional válido
    if ((nextRule === 'daily_reset' || nextRule === 'weekly_reset') && !isValidProportionalConfig(nextAutoLiq)) {
      return {
        ok: false,
        error: 'Para activar el corte diario o semanal debes configurar primero un premio proporcional obligatorio (ej. minutos de Tablet/TV o dinero).'
      };
    }

    const todayStr = getTodayStr();
    const actorName = activeTutor?.name || 'Papás';

    setData(prev => {
      const prevRule = prev.family?.pointsRule || 'continuous';
      const switchingFromContinuousToReset =
        (prevRule === 'continuous' || prevRule === 'cumulative') &&
        (nextRule === 'daily_reset' || nextRule === 'weekly_reset');

      const conversionTxs = [];
      const conversionCoupons = [];

      // Al pasar de continuo a corte diario/semanal, convertir saldo libre acumulado en Cupón proporcional
      if (switchingFromContinuousToReset && isValidProportionalConfig(nextAutoLiq)) {
        const linkedReward = (prev.rewards || []).find(r => r.id === nextAutoLiq?.rewardId);
        const isRewardLocked = Boolean(
          linkedReward?.isLocked && (!linkedReward.lockUntil || new Date(linkedReward.lockUntil).getTime() > Date.now())
        );

        (prev.children || []).forEach(child => {
          const reserved = (prev.pendingRedemptions || [])
            .filter(r => r.childId === child.id && r.status === 'pending' && !r.reservedFromClosedCycle)
            .reduce((s, r) => s + (Number(r.pointsCost) || 0), 0);
          const freePts = Math.max(0, (child.currentPoints || 0) - reserved);
          if (freePts <= 0) return;

          const prop = computeProportionalReward(freePts, nextAutoLiq);
          if (!prop) return;

          const txId = `tx-switch-${child.id}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
          conversionTxs.push({
            id: txId,
            familyId: prev.family?.id || 'fam-1',
            childId: child.id,
            type: 'reward_redemption',
            points: -freePts,
            reason: `Conversión automática al activar ${nextRule === 'daily_reset' ? 'corte diario' : 'corte semanal'}: ${freePts} pts = ${prop.formattedAmount} (${prop.baseTitle})`,
            date: todayStr,
            timestamp: new Date().toISOString(),
            actor: actorName,
            isReversed: false
          });

          conversionCoupons.push({
            id: `cpn-switch-${child.id}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            familyId: prev.family?.id || 'fam-1',
            childId: child.id,
            rewardId: nextAutoLiq?.rewardId || null,
            rewardTitle: prop.rewardTitle,
            iconSvg: linkedReward?.iconSvg || prop.iconSvg,
            origin: 'auto_liquidation',
            pointsSpent: freePts,
            proportionalAmount: prop.formattedAmount,
            status: 'active',
            issuedAt: new Date().toISOString(),
            issuedDate: todayStr,
            issuedBy: `Conversión por cambio de política (${actorName})`,
            lockedUntil: isRewardLocked ? (linkedReward.lockUntil || 'indefinite') : null,
            usedAt: null,
            usedBy: null,
            revokedAt: null,
            revokedBy: null,
            revocationReason: null,
            sourceRefId: txId
          });
        });
      }

      const nextState = {
        ...prev,
        family: { ...prev.family, ...processedSettings },
        coupons: [...(prev.coupons || []), ...conversionCoupons],
        transactions: [...(prev.transactions || []), ...conversionTxs]
      };

      const projected = reconcileWithLedger(nextState, todayStr);
      if (switchingFromContinuousToReset) {
        return {
          ...projected,
          children: projected.children.map(c => ({ ...c, currentPoints: 0 }))
        };
      }
      return projected;
    });

    return { ok: true };
  };

  const resetAllData = () => {
    if (activeRole !== 'parent') return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LOCKOUT_STORAGE_KEY);
    const todayStr = getTodayStr();
    if (IS_TEST_ENV) {
      setData(reconcileWithLedger({ ...INITIAL_DATA, lastResetDate: todayStr }, todayStr));
      setActiveRole('profile_select');
      return;
    }
    setData(createEmptyHouseholdState({
      ownerUid: authUser?.uid || null,
      tutorEmail: authUser?.email || '',
      authProvider: authUser ? 'google' : 'local',
      todayStr
    }));
    setActiveRole('profile_select');
    setAuthMode('onboarding');
  };

  return (
    <AppContext.Provider
      value={{
        data,
        authMode,
        authUser,
        authError,
        isSigningIn,
        isFirebaseConfigured,
        cloudFamilyId,
        signInWithGoogle,
        startLocalMode,
        signOutUser,
        completeOnboarding,
        pendingInviteCode,
        familyInvites,
        loadFamilyInvites,
        createFamilyInvite,
        revokeFamilyInvite,
        acceptFamilyInvite,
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
        getTodayStr,
        getReservedPointsForChild,
        getAvailablePointsForChild,
        getPendingMandatoryTasks,
        getSpecialRewardEligibility,
        getUnreviewedPastTasks,
        getMissingPastTasks,
        markTaskAsRequestedByKid,
        approveTask,
        rejectTask,
        restoreTaskToRequested,
        toggleTaskDirectly,
        revertDirectApproval,
        approveAllPendingTasks,
        moveTaskOrder,
        reorderTasks,
        editDailyTask,
        removeTaskFromDay,
        addQuickTaskToChildDay,
        scheduleTaskForDate,
        removeScheduledTask,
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
        grantCouponToChild,
        markCouponAsUsed,
        unmarkCouponAsUsed,
        revokeCoupon,
        restoreRevokedCoupon,
        toast,
        showToast,
        dismissToast,
        saveReward,
        deleteReward,
        lockRewards,
        toggleRewardLock,
        modifyPastTaskValidation,
        revokeApprovedTask,
        approveUnreviewedPastTask,
        rejectUnreviewedPastTask,
        refundPastRedemption,
        undoRefundPastRedemption,
        retroactiveValidateTask,
        retroactiveRevokeTask,
        refundRedemption,
        revertPastBonusOrPenalty,
        undoRevertPastBonusOrPenalty,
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
