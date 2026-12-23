'use client';

import React, { useState } from 'react';
import { RESET_LABELS, clamp } from '@/lib/dnd';
import type {
  CharacterSheetData,
  FeatureEntry,
  MulticlassEntry,
} from '@/types/api';
import TagListEditor from './TagListEditor';

interface CharacterSheetTraitsTabProps {
  sheet: CharacterSheetData;
  onChange: (updater: (prev: CharacterSheetData) => CharacterSheetData) => void;
  canEdit: boolean;
}

type FeatureBucket = 'class_features' | 'racial_traits' | 'feats';

const BUCKET_META: { key: FeatureBucket; title: string; empty: string }[] = [
  {
    key: 'class_features',
    title: 'Características de Classe',
    empty: 'Nenhuma característica de classe registrada.',
  },
  {
    key: 'racial_traits',
    title: 'Traços Raciais',
    empty: 'Nenhum traço racial registrado.',
  },
  {
    key: 'feats',
    title: 'Talentos (Feats)',
    empty: 'Nenhum talento adquirido.',
  },
];

export default function CharacterSheetTraitsTab({
  sheet,
  onChange,
  canEdit,
}: CharacterSheetTraitsTabProps) {
  const [activeBucketForm, setActiveBucketForm] =
    useState<FeatureBucket | null>(null);
  const [newFeature, setNewFeature] = useState<FeatureEntry>({
    name: '',
    source: '',
    description: '',
    reset_on: 'PASSIVE',
  });

  const [showMulticlassForm, setShowMulticlassForm] = useState(false);
  const [newMulticlass, setNewMulticlass] = useState<MulticlassEntry>({
    class: '',
    subclass: '',
    level: 1,
    hit_die_type: 'd8',
  });

  const handleAddFeature = (bucket: FeatureBucket, e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeature.name.trim()) return;
    onChange((prev) => ({
      ...prev,
      [bucket]: [
        ...(prev[bucket] ?? []),
        { ...newFeature, name: newFeature.name.trim() },
      ],
    }));
    setNewFeature({
      name: '',
      source: '',
      description: '',
      reset_on: 'PASSIVE',
    });
    setActiveBucketForm(null);
  };

  const handleAddMulticlass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMulticlass.class.trim()) return;
    onChange((prev) => ({
      ...prev,
      multiclass: [
        ...(prev.multiclass ?? []),
        {
          ...newMulticlass,
          class: newMulticlass.class.trim(),
          level: clamp(Math.floor(newMulticlass.level || 1), 1, 20),
        },
      ],
    }));
    setNewMulticlass({ class: '', subclass: '', level: 1, hit_die_type: 'd8' });
    setShowMulticlassForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Características de Classe, Raça & Talentos */}
      {BUCKET_META.map((bucket) => {
        const list = sheet[bucket.key] ?? [];
        const isFormOpen = activeBucketForm === bucket.key;

        return (
          <section
            key={bucket.key}
            className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
              <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
                {bucket.title} ({list.length})
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveBucketForm(isFormOpen ? null : bucket.key)
                  }
                  className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
                >
                  {isFormOpen ? 'Fechar' : '+ Adicionar'}
                </button>
              )}
            </div>

            {isFormOpen && canEdit && (
              <form
                onSubmit={(e) => handleAddFeature(bucket.key, e)}
                className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    placeholder="Nome *"
                    value={newFeature.name}
                    onChange={(e) =>
                      setNewFeature((p) => ({ ...p, name: e.target.value }))
                    }
                    className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                  />
                  <input
                    type="text"
                    placeholder="Origem (ex: Guerreiro Nv. 2)"
                    value={newFeature.source ?? ''}
                    onChange={(e) =>
                      setNewFeature((p) => ({ ...p, source: e.target.value }))
                    }
                    className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                  />
                  <select
                    value={newFeature.reset_on ?? 'PASSIVE'}
                    onChange={(e) =>
                      setNewFeature((p) => ({ ...p, reset_on: e.target.value }))
                    }
                    className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                  >
                    <option value="PASSIVE">Passivo</option>
                    <option value="SHORT_REST">Descanso Curto</option>
                    <option value="LONG_REST">Descanso Longo</option>
                    <option value="DAWN">Ao Amanhecer</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="Descrição..."
                  value={newFeature.description ?? ''}
                  onChange={(e) =>
                    setNewFeature((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            )}

            {list.length > 0 ? (
              <div className="space-y-2.5">
                {list.map((feat, idx) => (
                  <div
                    key={`${feat.name}-${idx}`}
                    className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-serif text-sm font-bold text-[#e4e4e7]">
                          {feat.name}
                        </h4>
                        {feat.source && (
                          <span className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-2 py-0.5 text-[10px] text-[#c8aa6e]">
                            {feat.source}
                          </span>
                        )}
                        {feat.reset_on && feat.reset_on !== 'PASSIVE' && (
                          <span className="text-[10px] text-[#e4e4e7]/50">
                            • {RESET_LABELS[feat.reset_on] ?? feat.reset_on}
                          </span>
                        )}
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              [bucket.key]: (prev[bucket.key] ?? []).filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="text-xs text-[#e4e4e7]/40 hover:text-red-400"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    {feat.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#e4e4e7]/75">
                        {feat.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-3 text-center text-xs italic text-[#e4e4e7]/45">
                {bucket.empty}
              </p>
            )}
          </section>
        );
      })}

      {/* Multiclasse */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
            Multiclasse
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowMulticlassForm((p) => !p)}
              className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              {showMulticlassForm ? 'Fechar' : '+ Multiclasse'}
            </button>
          )}
        </div>

        {showMulticlassForm && canEdit && (
          <form
            onSubmit={handleAddMulticlass}
            className="grid grid-cols-1 gap-3 rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 sm:grid-cols-4"
          >
            <input
              type="text"
              required
              placeholder="Classe *"
              value={newMulticlass.class}
              onChange={(e) =>
                setNewMulticlass((p) => ({ ...p, class: e.target.value }))
              }
              className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
            />
            <input
              type="text"
              placeholder="Subclasse"
              value={newMulticlass.subclass ?? ''}
              onChange={(e) =>
                setNewMulticlass((p) => ({ ...p, subclass: e.target.value }))
              }
              className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
            />
            <input
              type="number"
              min={1}
              max={20}
              value={newMulticlass.level}
              onChange={(e) =>
                setNewMulticlass((p) => ({
                  ...p,
                  level: clamp(Number(e.target.value) || 1, 1, 20),
                }))
              }
              className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
            />
            <button
              type="submit"
              className="rounded bg-[#c8aa6e] px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
            >
              Adicionar
            </button>
          </form>
        )}

        {(sheet.multiclass ?? []).length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {(sheet.multiclass ?? []).map((mc, idx) => (
              <div
                key={`${mc.class}-${idx}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#c8aa6e]/40 bg-[#09090b] px-3 py-1 text-xs text-[#e4e4e7]"
              >
                <span className="font-serif font-bold text-[#c8aa6e]">
                  Nv. {mc.level}
                </span>
                <span>
                  {mc.class}
                  {mc.subclass ? ` (${mc.subclass})` : ''}
                </span>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        multiclass: (prev.multiclass ?? []).filter(
                          (_, i) => i !== idx
                        ),
                      }))
                    }
                    className="text-[#e4e4e7]/50 hover:text-red-400"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs italic text-[#e4e4e7]/45">
            Classe única (sem multiclasse).
          </p>
        )}
      </section>

      {/* Proficiências & Idiomas */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <h3 className="border-b border-[#c8aa6e]/20 pb-2.5 font-serif text-base font-bold text-[#e4e4e7]">
          Proficiências &amp; Idiomas
        </h3>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TagListEditor
            label="Armaduras"
            items={sheet.armor_proficiencies ?? []}
            onChange={(next) =>
              onChange((prev) => ({ ...prev, armor_proficiencies: next }))
            }
            suggestions={['Leves', 'Médias', 'Pesadas', 'Escudos']}
            disabled={!canEdit}
            tone="neutral"
          />
          <TagListEditor
            label="Armas"
            items={sheet.weapon_proficiencies ?? []}
            onChange={(next) =>
              onChange((prev) => ({ ...prev, weapon_proficiencies: next }))
            }
            suggestions={['Simples', 'Marciais', 'Espadas Longas', 'Arcos']}
            disabled={!canEdit}
            tone="neutral"
          />
          <TagListEditor
            label="Ferramentas"
            items={sheet.tool_proficiencies ?? []}
            onChange={(next) =>
              onChange((prev) => ({ ...prev, tool_proficiencies: next }))
            }
            placeholder="Ex: Ferramentas de Ladrão, Kit de Herbalismo..."
            disabled={!canEdit}
            tone="neutral"
          />
          <TagListEditor
            label="Idiomas"
            items={sheet.languages ?? []}
            onChange={(next) =>
              onChange((prev) => ({ ...prev, languages: next }))
            }
            suggestions={[
              'Comum',
              'Élfico',
              'Anão',
              'Abissal',
              'Infernal',
              'Dracônico',
              'Subcomum',
            ]}
            disabled={!canEdit}
            tone="gold"
          />
        </div>
      </section>
    </div>
  );
}
