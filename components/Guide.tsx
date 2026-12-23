import React from 'react';
import { Button } from './Button';
import { Icon } from './Icon';
import { Page } from './Page';

interface GuideProps {
  onBack: () => void;
}

export const Guide: React.FC<GuideProps> = ({ onBack }) => {
  return (
    <Page title="Panduan" onBack={onBack}>
      <ol className="steps">
        <li>
          <h2>Tempel dua versi</h2>
          <div className="pair">
            <p className="card"><b className="card-label">Draf awal</b>Proyek ini harus selesai hari Senin.</p>
            <p className="card"><b className="card-label">Revisi</b>Proyek ini harus selesai hari Rabu.</p>
          </div>
        </li>
        <li>
          <h2>Pilih yang benar</h2>
          <div className="choices" aria-hidden="true">
            <span className="choice">Senin</span>
            <span className="choice chosen">Rabu<Icon name="check" /></span>
          </div>
          <p>Mau pakai dua-duanya? Buka titik tiga di sebelahnya, lalu pilih urutannya.</p>
        </li>
        <li>
          <h2>Salin hasilnya</h2>
          <p className="card">Proyek ini harus selesai hari Rabu.</p>
          <p>Hasilnya masih bisa disunting sebelum disalin.</p>
        </li>
      </ol>
      <Button onClick={onBack}>Mulai</Button>
    </Page>
  );
};
