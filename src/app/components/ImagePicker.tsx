import { useState } from 'react';
import type { ChangeEvent } from 'react';

import { readImage } from './images.ts';
import { IconUpload } from './Icons.tsx';

export default function ImagePicker({ label, square = false, onPick }: { label: string; square?: boolean; onPick: (url: string) => void }) {
  const [error, setError] = useState('');
  const take = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      onPick(await readImage(file, { square }));
      setError('');
    } catch (err) {
      setError((err as Error).message);
    }
    input.value = '';
  };
  return (
    <>
      <label className="btn">
        <IconUpload /> {label}
        <input type="file" accept="image/*" className="visually-hidden" onChange={take} />
      </label>
      {error && <span className="bad">{error}</span>}
    </>
  );
}
