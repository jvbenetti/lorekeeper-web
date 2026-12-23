'use client';

import React, { useState } from 'react';

interface TagListEditorProps {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  disabled?: boolean;
  tone?: 'gold' | 'danger' | 'emerald' | 'neutral';
}

const TONE_CLASSES: Record<
  NonNullable<TagListEditorProps['tone']>,
  string
> = {
  gold: 'border-[#c8aa6e]/40 bg-[#c8aa6e]/10 text-[#c8aa6e]',
  danger: 'border-red-500/40 bg-red-950/40 text-red-300',
  emerald: 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300',
  neutral: 'border-[#c8aa6e]/25 bg-[#09090b] text-[#e4e4e7]/85',
};

export default function TagListEditor({
  label,
  items,
  onChange,
  placeholder = 'Digite e pressione Enter...',
  suggestions,
  disabled = false,
  tone = 'gold',
}: TagListEditorProps) {
  const [draft, setDraft] = useState('');

  const addValue = (raw: string) => {
    const val = raw.trim();
    if (!val) return;
    if (items.some((item) => item.toLowerCase() === val.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...items, val]);
    setDraft('');
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2">
      <label className="block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
        {label}
      </label>

      {items.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs ${TONE_CLASSES[tone]}`}
            >
              <span>{item}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label={`Remover ${item}`}
                  className="opacity-65 transition hover:opacity-100"
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs italic text-[#e4e4e7]/40">Nenhum registro.</p>
      )}

      {!disabled && (
        <div className="space-y-2">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addValue(draft);
                }
              }}
              placeholder={placeholder}
              className="flex-1 rounded border border-[#c8aa6e]/30 bg-[#09090b] px-3 py-1.5 text-xs text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addValue(draft)}
              className="rounded border border-[#c8aa6e]/40 bg-[#09090b] px-3 py-1.5 text-xs font-medium text-[#c8aa6e] transition hover:border-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              +
            </button>
          </div>

          {suggestions && suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {suggestions
                .filter(
                  (s) =>
                    !items.some((i) => i.toLowerCase() === s.toLowerCase())
                )
                .slice(0, 8)
                .map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addValue(s)}
                    className="rounded border border-[#c8aa6e]/20 bg-[#09090b]/70 px-2 py-0.5 text-[10px] text-[#e4e4e7]/60 transition hover:border-[#c8aa6e]/50 hover:text-[#c8aa6e]"
                  >
                    + {s}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
