import React from 'react';
import { Icon } from './Icon';

interface PageProps {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
}

// Reading page with a back button (Panduan, Cara kerja)
export const Page: React.FC<PageProps> = ({ title, onBack, children }) => (
  <div className="screen">
    <header className="topbar">
      <button type="button" className="btn btn-icon btn-plain" aria-label="Kembali" onClick={onBack}>
        <Icon name="back" />
      </button>
      <h1>{title}</h1>
    </header>
    <main className="page">{children}</main>
  </div>
);
