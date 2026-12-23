import React, { useRef } from 'react';
import { Icon } from './Icon';

interface MenuProps {
  label: string;
  className?: string;
  children: React.ReactNode;
}

// Three-dot button with a dialog: popover on wide screens, bottom sheet on phones
export const Menu: React.FC<MenuProps> = ({ label, className = '', children }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = (e: React.MouseEvent<HTMLButtonElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const box = e.currentTarget.getBoundingClientRect();
    dialog.showModal();
    const top = Math.max(8, Math.min(box.bottom + 8, window.innerHeight - dialog.offsetHeight - 16));
    dialog.style.setProperty('--menu-top', `${Math.round(top)}px`);
    dialog.style.setProperty('--menu-right', `${Math.round(window.innerWidth - box.right)}px`);
  };

  // Close on the backdrop and after an action; switches keep the menu open
  const handleClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const row = (e.target as HTMLElement).closest('.menu-row');
    if (e.target === dialogRef.current || (row && row.getAttribute('role') !== 'switch')) {
      dialogRef.current?.close();
    }
  };

  return (
    <>
      <button type="button" className={`btn btn-icon ${className}`} aria-label={label} aria-haspopup="dialog" onClick={open}>
        <Icon name="dots" />
      </button>
      <dialog ref={dialogRef} className="menu" aria-label={label} onClick={handleClick}>
        <div className="menu-body">{children}</div>
      </dialog>
    </>
  );
};
