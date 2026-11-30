'use client';

import React, { useState } from 'react';

interface AvatarProps {
  src?: string | null;
  name: string;
  className?: string;
}

const getInitials = (name: string): string => {
  const parts = (name || 'U').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const BG_PALETTES = [
  'bg-slate-100 text-slate-700 border-slate-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-blue-50 text-blue-700 border-blue-200',
  'bg-amber-50 text-amber-700 border-amber-200',
  'bg-violet-50 text-violet-700 border-violet-200',
];

export const Avatar: React.FC<AvatarProps> = ({ src, name, className = 'h-8 w-8 text-[11px]' }) => {
  const [hasError, setHasError] = useState(false);

  const colorIdx = (name || '')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % BG_PALETTES.length;

  if (!src || hasError) {
    return (
      <div
        title={name}
        className={`inline-flex items-center justify-center rounded-full border font-semibold select-none shrink-0 ${BG_PALETTES[colorIdx]} ${className}`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setHasError(true)}
      className={`rounded-full object-cover ring-1 ring-slate-200 shrink-0 ${className}`}
    />
  );
};
