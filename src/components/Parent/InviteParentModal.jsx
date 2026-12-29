import React, { useState, useEffect } from 'react';
import { Copy, Check, Mail, Link2, Trash2, AlertCircle, Share2 } from 'lucide-react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { useApp } from '../../context/AppContext';

export const InviteParentModal = ({ isOpen, onClose }) => {
  const {
    createFamilyInvite,
    familyInvites,
    loadFamilyInvites,
    revokeFamilyInvite
  } = useApp();

  const [email, setEmail] = useState('');
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createdInvite, setCreatedInvite] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setEmail('');
    setRole('admin');
    setError('');
    setCreatedInvite(null);
    setCopiedKey('');
    loadFamilyInvites?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const buildInviteUrl = (code) => {
    if (typeof window === 'undefined') return `?invite=${code}`;
    return `${window.location.origin}/?invite=${code}`;
  };

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setCopiedKey('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError('Ingresa un correo de Google válido (ej. mama@gmail.com).');
      return;
    }

    setIsCreating(true);
    try {
      const res = await createFamilyInvite({ email: normalized, role });
      if (!res?.ok) {
        setError(res?.error || 'No se pudo generar la invitación.');
        return;
      }
      setCreatedInvite(res.invite);
      setEmail('');
    } finally {
      setIsCreating(false);
    }
  };

  const pendingInvites = (familyInvites || []).filter(inv => inv.status === 'pending');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🔗 Invitar segundo padre / tutor"
      subtitle="Comparte un enlace o código para que se una con su propio Gmail"
    >
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="invite-email" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
              Correo de Google del padre/madre o tutor:
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="invite-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ej. mama@gmail.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-bold text-[#1E3A5F] focus:border-[#4A90E2] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="invite-role" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
              Rol en el hogar:
            </label>
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-bold text-slate-700"
            >
              <option value="admin">Administrador (Padre / Madre)</option>
              <option value="tutor">Cuidador / Tutor</option>
            </select>
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 p-2.5 rounded-squircle-sm bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100"
            >
              Cerrar
            </button>
            <ChunkyButton
              variant="sky"
              size="sm"
              type="submit"
              disabled={isCreating}
              className="text-xs font-extrabold"
            >
              <Link2 size={14} />
              <span>{isCreating ? 'Generando...' : 'Generar Invitación'}</span>
            </ChunkyButton>
          </div>
        </form>

        {createdInvite && (
          <div className="p-3.5 rounded-squircle-md bg-emerald-50 border-2 border-emerald-200 space-y-2.5">
            <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-extrabold">
              <Share2 size={15} />
              <span>¡Invitación lista para {createdInvite.invitedEmail}!</span>
            </div>
            <p className="text-[11px] font-medium text-emerald-900">
              Envía este enlace o código por WhatsApp. Solo podrá aceptarla quien inicie sesión con ese correo de Google.
            </p>

            <div className="flex items-center justify-between gap-2 bg-white border border-emerald-200 rounded-squircle-sm px-3 py-2">
              <span className="font-mono font-black text-base text-[#1E3A5F] tracking-wider">
                {createdInvite.code}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(createdInvite.code, `code-${createdInvite.code}`)}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
              >
                {copiedKey === `code-${createdInvite.code}` ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedKey === `code-${createdInvite.code}` ? 'Copiado' : 'Copiar código'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(buildInviteUrl(createdInvite.code), `url-${createdInvite.code}`)}
              className="w-full py-2 px-3 rounded-squircle-sm bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
            >
              {copiedKey === `url-${createdInvite.code}` ? <Check size={14} /> : <Link2 size={14} />}
              <span>{copiedKey === `url-${createdInvite.code}` ? '¡Enlace copiado!' : 'Copiar enlace para compartir'}</span>
            </button>
          </div>
        )}

        {pendingInvites.length > 0 && (
          <div className="pt-3 border-t border-slate-200 space-y-2">
            <h4 className="text-xs font-extrabold text-slate-500 uppercase">
              Invitaciones pendientes ({pendingInvites.length})
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {pendingInvites.map(inv => (
                <div
                  key={inv.code}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-squircle-sm bg-slate-50 border border-slate-200 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#1E3A5F] block truncate">{inv.invitedEmail}</span>
                    <span className="font-mono text-[11px] font-bold text-slate-500">{inv.code}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(buildInviteUrl(inv.code), `list-${inv.code}`)}
                      className="p-1.5 rounded bg-white border border-slate-200 text-sky-700 hover:bg-sky-50"
                      title="Copiar enlace"
                    >
                      {copiedKey === `list-${inv.code}` ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => revokeFamilyInvite(inv.code)}
                      className="p-1.5 rounded bg-white border border-slate-200 text-rose-600 hover:bg-rose-50"
                      title="Revocar invitación"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
