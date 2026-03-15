import React from 'react';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: 'default' | 'danger';
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = React.createContext<ConfirmFn | null>(null);

export const ConfirmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const resolverRef = React.useRef<((value: boolean) => void) | null>(null);
  const [dialog, setDialog] = React.useState<ConfirmOptions | null>(null);

  const closeDialog = React.useCallback((result: boolean) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    setDialog(null);
  }, []);

  const confirm = React.useCallback<ConfirmFn>((options) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setDialog(options);
    });
  }, []);

  React.useEffect(() => {
    if (!dialog) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDialog(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeDialog, dialog]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div className="confirm-overlay" role="presentation" onClick={() => closeDialog(false)}>
          <div
            className="confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="confirm-modal__eyebrow">Logica</div>
            <h2 id="confirm-title" className="confirm-modal__title">{dialog.title}</h2>
            <p className="confirm-modal__message">{dialog.message}</p>
            <div className="confirm-modal__actions">
              <button className="btn-launch-secondary confirm-modal__button" onClick={() => closeDialog(false)}>
                {dialog.cancelLabel}
              </button>
              <button
                className={`btn-launch-primary confirm-modal__button ${dialog.tone === 'danger' ? 'confirm-modal__button--danger' : ''}`}
                onClick={() => closeDialog(true)}
              >
                <span className="btn-launch-glow" />
                <span className="btn-launch-text">{dialog.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
};

export const useConfirm = (): ConfirmFn => {
  const ctx = React.useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used inside <ConfirmProvider>');
  }
  return ctx;
};
