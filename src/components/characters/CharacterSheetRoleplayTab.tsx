'use client';

import React, { useState } from 'react';
import { DND_ALIGNMENTS } from '@/lib/dnd';
import type {
  CharacterSheetData,
  CompanionEntry,
  SessionNote,
} from '@/types/api';
import TagListEditor from './TagListEditor';

interface CharacterSheetRoleplayTabProps {
  sheet: CharacterSheetData;
  onChange: (updater: (prev: CharacterSheetData) => CharacterSheetData) => void;
  canEdit: boolean;
}

export default function CharacterSheetRoleplayTab({
  sheet,
  onChange,
  canEdit,
}: CharacterSheetRoleplayTabProps) {
  const appearance = sheet.appearance ?? {};
  const companions = sheet.companions ?? [];
  const sessionNotes = sheet.session_notes ?? [];

  const [showCompanionForm, setShowCompanionForm] = useState(false);
  const [newCompanion, setNewCompanion] = useState<CompanionEntry>({
    name: '',
    type: 'Familiar',
    armor_class: 12,
    max_hp: 10,
    current_hp: 10,
    speed: '30 ft.',
    notes: '',
  });

  const [showNoteForm, setShowNoteForm] = useState(false);
  const [newNote, setNewNote] = useState<SessionNote>({
    title: '',
    date: '',
    content: '',
  });

  const handleAddCompanion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanion.name.trim()) return;
    onChange((prev) => ({
      ...prev,
      companions: [
        ...(prev.companions ?? []),
        { ...newCompanion, name: newCompanion.name.trim() },
      ],
    }));
    setNewCompanion({
      name: '',
      type: 'Familiar',
      armor_class: 12,
      max_hp: 10,
      current_hp: 10,
      speed: '30 ft.',
      notes: '',
    });
    setShowCompanionForm(false);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.title.trim() || !newNote.content.trim()) return;
    onChange((prev) => ({
      ...prev,
      session_notes: [
        {
          title: newNote.title.trim(),
          date: newNote.date?.trim() || undefined,
          content: newNote.content.trim(),
        },
        ...(prev.session_notes ?? []),
      ],
    }));
    setNewNote({ title: '', date: '', content: '' });
    setShowNoteForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Personalidade (4 Pilares) */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="border-b border-[#c8aa6e]/20 pb-3">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
            Interpretação
          </span>
          <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
            Personalidade, Ideais, Vínculos &amp; Defeitos
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(
            [
              {
                key: 'personality_traits',
                label: 'Traços de Personalidade',
                placeholder: 'Como o personagem se porta e reage ao mundo...',
              },
              {
                key: 'ideals',
                label: 'Ideais',
                placeholder: 'Princípios e crenças inegociáveis...',
              },
              {
                key: 'bonds',
                label: 'Vínculos',
                placeholder: 'Pessoas, juramentos, lugares ou relíquias...',
              },
              {
                key: 'flaws',
                label: 'Defeitos & Fraquezas',
                placeholder: 'Medos, vícios ou segredos perigosos...',
              },
            ] as const
          ).map((field) => (
            <div key={field.key}>
              <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                {field.label}
              </label>
              <textarea
                rows={3}
                disabled={!canEdit}
                value={sheet[field.key] ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    [field.key]: e.target.value,
                  }))
                }
                placeholder={field.placeholder}
                className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs leading-relaxed text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Identidade Detalhada & Aparência */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <h3 className="border-b border-[#c8aa6e]/20 pb-2.5 font-serif text-base font-bold text-[#e4e4e7]">
          Detalhes &amp; Aparência
        </h3>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-wider text-[#c8aa6e]">
              Antecedente
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={sheet.background ?? ''}
              onChange={(e) =>
                onChange((p) => ({ ...p, background: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-2.5 py-1.5 text-xs text-[#e4e4e7]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-wider text-[#c8aa6e]">
              Alinhamento
            </label>
            <input
              list="sheet-alignments"
              type="text"
              disabled={!canEdit}
              value={sheet.alignment ?? ''}
              onChange={(e) =>
                onChange((p) => ({ ...p, alignment: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-2.5 py-1.5 text-xs text-[#e4e4e7]"
            />
            <datalist id="sheet-alignments">
              {DND_ALIGNMENTS.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-wider text-[#c8aa6e]">
              Fé / Devoção
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={sheet.faith ?? ''}
              onChange={(e) =>
                onChange((p) => ({ ...p, faith: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-2.5 py-1.5 text-xs text-[#e4e4e7]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-wider text-[#c8aa6e]">
              XP
            </label>
            <input
              type="number"
              min={0}
              disabled={!canEdit}
              value={sheet.xp ?? 0}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  xp: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-2.5 py-1.5 text-xs text-[#e4e4e7]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              { key: 'age', label: 'Idade' },
              { key: 'height', label: 'Altura' },
              { key: 'weight', label: 'Peso' },
              { key: 'eyes', label: 'Olhos' },
              { key: 'skin', label: 'Pele' },
              { key: 'hair', label: 'Cabelo' },
              { key: 'gender', label: 'Gênero' },
              { key: 'pronouns', label: 'Pronomes' },
            ] as const
          ).map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
                {f.label}
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={appearance[f.key] ?? ''}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    appearance: {
                      ...(p.appearance ?? {}),
                      [f.key]: e.target.value,
                    },
                  }))
                }
                className="w-full rounded border border-[#c8aa6e]/20 bg-[#09090b] px-2.5 py-1.5 text-xs text-[#e4e4e7]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* História & Aliados */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <h3 className="border-b border-[#c8aa6e]/20 pb-2.5 font-serif text-base font-bold text-[#e4e4e7]">
          História &amp; Organizações
        </h3>

        <div>
          <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
            História do Personagem (Backstory)
          </label>
          <textarea
            rows={5}
            disabled={!canEdit}
            value={sheet.backstory ?? ''}
            onChange={(e) =>
              onChange((p) => ({ ...p, backstory: e.target.value }))
            }
            placeholder="A trajetória do personagem até os dias atuais em Lamúria..."
            className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2.5 text-xs leading-relaxed text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
              Organização / Ordem
            </label>
            <input
              type="text"
              disabled={!canEdit}
              placeholder="Ex: Os Jurados da Marca"
              value={sheet.organization_name ?? ''}
              onChange={(e) =>
                onChange((p) => ({ ...p, organization_name: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7]"
            />
          </div>
          <div>
            <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
              URL do Brasão (http/https, opcional)
            </label>
            <input
              type="url"
              maxLength={500}
              disabled={!canEdit}
              placeholder="https://..."
              value={sheet.organization_symbol_url ?? ''}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  organization_symbol_url: e.target.value,
                }))
              }
              className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
            Aliados &amp; Contatos
          </label>
          <textarea
            rows={3}
            disabled={!canEdit}
            value={sheet.allies_and_organizations ?? ''}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                allies_and_organizations: e.target.value,
              }))
            }
            className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs leading-relaxed text-[#e4e4e7]"
          />
        </div>
      </section>

      {/* Companheiros / Familiares */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
            Companheiros, Familiares &amp; Montarias ({companions.length})
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowCompanionForm((p) => !p)}
              className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              {showCompanionForm ? 'Fechar' : '+ Companheiro'}
            </button>
          )}
        </div>

        {showCompanionForm && canEdit && (
          <form
            onSubmit={handleAddCompanion}
            className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Nome *"
                value={newCompanion.name}
                onChange={(e) =>
                  setNewCompanion((p) => ({ ...p, name: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="text"
                placeholder="Tipo (Familiar, Montaria...)"
                value={newCompanion.type ?? ''}
                onChange={(e) =>
                  setNewCompanion((p) => ({ ...p, type: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="number"
                placeholder="CA"
                value={newCompanion.armor_class ?? 10}
                onChange={(e) =>
                  setNewCompanion((p) => ({
                    ...p,
                    armor_class: Number(e.target.value) || 10,
                  }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="number"
                placeholder="PV Máx"
                value={newCompanion.max_hp ?? 10}
                onChange={(e) => {
                  const hp = Math.max(1, Number(e.target.value) || 1);
                  setNewCompanion((p) => ({
                    ...p,
                    max_hp: hp,
                    current_hp: hp,
                  }));
                }}
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Habilidades e notas..."
              value={newCompanion.notes ?? ''}
              onChange={(e) =>
                setNewCompanion((p) => ({ ...p, notes: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
              >
                Adicionar
              </button>
            </div>
          </form>
        )}

        {companions.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {companions.map((comp, idx) => (
              <div
                key={`${comp.name}-${idx}`}
                className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-serif text-sm font-bold text-[#e4e4e7]">
                      {comp.name}
                    </h4>
                    <span className="text-[11px] text-[#c8aa6e]">
                      {comp.type || 'Companheiro'} · CA {comp.armor_class ?? 10}{' '}
                      · PV {comp.current_hp ?? comp.max_hp ?? 0}/
                      {comp.max_hp ?? 0}
                    </span>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          companions: (prev.companions ?? []).filter(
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
                {comp.notes && (
                  <p className="mt-2 text-xs text-[#e4e4e7]/75">{comp.notes}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-2 text-center text-xs italic text-[#e4e4e7]/45">
            Nenhum companheiro registrado.
          </p>
        )}
      </section>

      {/* Missões & Diário de Sessão */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-5">
        <TagListEditor
          label="Missões & Objetivos Ativos"
          items={sheet.quests ?? []}
          onChange={(next) => onChange((p) => ({ ...p, quests: next }))}
          placeholder="Ex: Investigar os Campos Ermos..."
          disabled={!canEdit}
          tone="gold"
        />

        <div className="border-t border-[#c8aa6e]/20 pt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
              Diário de Sessões ({sessionNotes.length})
            </h3>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowNoteForm((p) => !p)}
                className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
              >
                {showNoteForm ? 'Fechar' : '+ Nova Entrada'}
              </button>
            )}
          </div>

          {showNoteForm && canEdit && (
            <form
              onSubmit={handleAddNote}
              className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Título da sessão *"
                  value={newNote.title}
                  onChange={(e) =>
                    setNewNote((p) => ({ ...p, title: e.target.value }))
                  }
                  className="sm:col-span-2 rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                />
                <input
                  type="text"
                  placeholder="Data (ex: 2417 d.Q.)"
                  value={newNote.date ?? ''}
                  onChange={(e) =>
                    setNewNote((p) => ({ ...p, date: e.target.value }))
                  }
                  className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Acontecimentos, pistas e juramentos..."
                value={newNote.content}
                onChange={(e) =>
                  setNewNote((p) => ({ ...p, content: e.target.value }))
                }
                className="w-full rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
                >
                  Registrar no Diário
                </button>
              </div>
            </form>
          )}

          {sessionNotes.length > 0 ? (
            <div className="space-y-3">
              {sessionNotes.map((note, idx) => (
                <article
                  key={`${note.title}-${idx}`}
                  className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-serif text-sm font-bold text-[#c8aa6e]">
                        {note.title}
                      </h4>
                      {note.date && (
                        <span className="text-[10px] uppercase tracking-wider text-[#e4e4e7]/45">
                          {note.date}
                        </span>
                      )}
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            session_notes: (prev.session_notes ?? []).filter(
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
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#e4e4e7]/80">
                    {note.content}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-xs italic text-[#e4e4e7]/45">
              Nenhuma anotação de sessão ainda.
            </p>
          )}
        </div>

        <div className="border-t border-[#c8aa6e]/15 pt-4">
          <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
            Anotações Livres
          </label>
          <textarea
            rows={3}
            disabled={!canEdit}
            value={sheet.notes ?? ''}
            onChange={(e) => onChange((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Notas gerais do personagem..."
            className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs leading-relaxed text-[#e4e4e7]"
          />
        </div>
      </section>
    </div>
  );
}
