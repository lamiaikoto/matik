import { useEffect } from 'react';

/**
 * Comportement clavier commun aux fenêtres modales : la touche Échap ferme la
 * fenêtre. À appeler en haut du composant, avant tout retour anticipé, pour
 * respecter les règles des hooks.
 */
export const useModalDismiss = (isOpen: boolean, onClose: () => void): void => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);
};
