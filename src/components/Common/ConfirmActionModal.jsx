import React from 'react';
import { Modal } from './Modal';
import { ChunkyButton } from './ChunkyButton';

export const ConfirmActionModal = ({
  isOpen,
  onClose,
  title = '¿Confirmar acción?',
  description = '',
  confirmLabel = 'Confirmar',
  confirmVariant = 'coral',
  secondaryLabel = null,
  secondaryVariant = 'gold',
  cancelLabel = 'Cancelar',
  onConfirm,
  onSecondary = null,
  children = null
}) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {description && (
          <p className="text-sm font-medium text-slate-600 leading-relaxed">
            {description}
          </p>
        )}

        {children}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100 transition"
          >
            {cancelLabel}
          </button>

          {secondaryLabel && onSecondary && (
            <ChunkyButton
              variant={secondaryVariant}
              size="sm"
              type="button"
              onClick={() => {
                onSecondary();
                onClose();
              }}
              className="text-xs font-bold"
            >
              {secondaryLabel}
            </ChunkyButton>
          )}

          <ChunkyButton
            variant={confirmVariant}
            size="sm"
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose();
            }}
            className="text-xs font-bold"
          >
            {confirmLabel}
          </ChunkyButton>
        </div>
      </div>
    </Modal>
  );
};
