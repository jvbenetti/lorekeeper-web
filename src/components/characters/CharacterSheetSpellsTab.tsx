'use client';

import React, { useState } from 'react';
import {
  clamp,
  createDefaultSpellSlots,
  getAbilityModifier,
  type AbilityKey,
} from '@/lib/dnd';
import type { CharacterSheetData, SpellEntry, SpellSlots } from '@/types/api';
import TagListEditor from './TagListEditor';

interface CharacterSheetSpellsTabProps {
  sheet: CharacterSheetData;
  onChange: (updater: (prev: CharacterSheetData) => CharacterSheetData) => void;
  canEdit: boolean;
}

const SLOT_LEVELS: (keyof SpellSlots)[] = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
];

export default function CharacterSheetSpellsTab({
  sheet,
  onChange,
  canEdit,
}: CharacterSheetSpellsTabProps) {
  const spellcasting = sheet.spellcasting!;
  const slots = spellcasting.spell_slots ?? createDefaultSpellSlots();
  const spells = spellcasting.spells ?? [];
  const pact = spellcasting.pact_magic ?? null;

  const [levelFilter, setLevelFilter] = useState<'ALL' | number>('ALL');
  const [showSpellForm, setShowSpellForm] = useState(false);
  const [newSpell, setNewSpell] = useState<SpellEntry>({
    name: '',
    level: 1,
    school: 'Evocação',
    casting_time: '1 ação',
    range: '60 ft.',
    components: 'V, S',
    duration: 'Instantânea',
    ritual: false,
    concentration: false,
    prepared: true,
    description: '',
  });

  const updateSpellcasting = (
    updater: (
      prev: NonNullable<CharacterSheetData['spellcasting']>
    ) => NonNullable<CharacterSheetData['spellcasting']>
  ) => {
    onChange((prev) => ({
      ...prev,
      spellcasting: updater(prev.spellcasting!),
    }));
  };

  const recalculateSpellStats = () => {
    if (!canEdit) return;
    const abKey = (spellcasting.spellcasting_ability || 'INT') as AbilityKey;
    const score = sheet.attributes?.[abKey] ?? 10;
    const mod = getAbilityModifier(score);
    const prof = sheet.proficiency_bonus ?? 2;
    updateSpellcasting((prev) => ({
      ...prev,
      spell_save_dc: 8 + prof + mod,
      spell_attack_bonus: prof + mod,
    }));
  };

  const restoreAllSlots = () => {
    if (!canEdit) return;
    updateSpellcasting((prev) => {
      const resetSlots = { ...prev.spell_slots };
      for (const lv of SLOT_LEVELS) {
        resetSlots[lv] = { ...resetSlots[lv], used: 0 };
      }
      return {
        ...prev,
        spell_slots: resetSlots,
        pact_magic: prev.pact_magic
          ? { ...prev.pact_magic, used: 0 }
          : prev.pact_magic,
      };
    });
  };

  const handleAddSpell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpell.name.trim()) return;
    updateSpellcasting((prev) => ({
      ...prev,
      spells: [
        ...(prev.spells ?? []),
        {
          ...newSpell,
          name: newSpell.name.trim(),
          level: clamp(Math.floor(newSpell.level || 0), 0, 9),
        },
      ],
    }));
    setNewSpell({
      name: '',
      level: 1,
      school: 'Evocação',
      casting_time: '1 ação',
      range: '60 ft.',
      components: 'V, S',
      duration: 'Instantânea',
      ritual: false,
      concentration: false,
      prepared: true,
      description: '',
    });
    setShowSpellForm(false);
  };

  const filteredSpells = spells.filter((sp) =>
    levelFilter === 'ALL' ? true : sp.level === levelFilter
  );

  return (
    <div className="space-y-6">
      {/* Cabeçalho Arcano */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
              Artes Arcanas &amp; Divinas
            </span>
            <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
              Parâmetros de Conjuração
            </h3>
          </div>
          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={recalculateSpellStats}
                className="rounded border border-[#c8aa6e]/40 px-2.5 py-1 text-[11px] text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
              >
                Calcular CD / Ataque
              </button>
              <button
                type="button"
                onClick={restoreAllSlots}
                className="rounded border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-1 text-[11px] text-emerald-300 hover:bg-emerald-950/60"
              >
                Restaurar Espaços
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block font-serif text-[10px] uppercase tracking-wider text-[#c8aa6e]">
              Atributo
            </label>
            <select
              disabled={!canEdit}
              value={spellcasting.spellcasting_ability ?? 'INT'}
              onChange={(e) =>
                updateSpellcasting((p) => ({
                  ...p,
                  spellcasting_ability: e.target.value,
                }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
            >
              <option value="INT">INT (Inteligência)</option>
              <option value="WIS">SAB (Sabedoria)</option>
              <option value="CHA">CAR (Carisma)</option>
            </select>
          </div>

          <div className="rounded border border-[#c8aa6e]/30 bg-[#09090b] p-2.5 text-center">
            <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
              CD de Magia
            </span>
            <input
              type="number"
              disabled={!canEdit}
              value={spellcasting.spell_save_dc}
              onChange={(e) =>
                updateSpellcasting((p) => ({
                  ...p,
                  spell_save_dc: Number(e.target.value) || 0,
                }))
              }
              className="mt-0.5 w-full bg-transparent text-center font-serif text-lg font-bold text-[#c8aa6e] focus:outline-none"
            />
          </div>

          <div className="rounded border border-[#c8aa6e]/30 bg-[#09090b] p-2.5 text-center">
            <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
              Ataque Mágico
            </span>
            <div className="flex items-center justify-center gap-0.5">
              <span className="font-serif text-sm font-bold text-[#c8aa6e]">
                {spellcasting.spell_attack_bonus >= 0 ? '+' : ''}
              </span>
              <input
                type="number"
                disabled={!canEdit}
                value={spellcasting.spell_attack_bonus}
                onChange={(e) =>
                  updateSpellcasting((p) => ({
                    ...p,
                    spell_attack_bonus: Number(e.target.value) || 0,
                  }))
                }
                className="w-12 bg-transparent text-center font-serif text-lg font-bold text-[#c8aa6e] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-serif text-[10px] uppercase tracking-wider text-[#c8aa6e]">
              Classe Conjuradora
            </label>
            <input
              type="text"
              disabled={!canEdit}
              placeholder="Ex: Mago, Clérigo..."
              value={spellcasting.spellcasting_class ?? ''}
              onChange={(e) =>
                updateSpellcasting((p) => ({
                  ...p,
                  spellcasting_class: e.target.value,
                }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-serif text-[10px] uppercase tracking-wider text-[#c8aa6e]">
              Máx. Preparadas
            </label>
            <input
              type="number"
              min={0}
              disabled={!canEdit}
              value={spellcasting.max_prepared_spells ?? 0}
              onChange={(e) =>
                updateSpellcasting((p) => ({
                  ...p,
                  max_prepared_spells: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Espaços de Magia (1º ao 9º Círculo) + Magia de Pacto */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
            Espaços de Magia
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() =>
                updateSpellcasting((p) => ({
                  ...p,
                  pact_magic: p.pact_magic
                    ? null
                    : { slot_level: 1, total: 2, used: 0 },
                }))
              }
              className="rounded border border-[#c8aa6e]/35 px-2.5 py-1 text-[11px] text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              {pact ? 'Remover Magia de Pacto' : '+ Magia de Pacto (Bruxo)'}
            </button>
          )}
        </div>

        {/* Magia de Pacto */}
        {pact && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-purple-500/40 bg-purple-950/20 px-4 py-3">
            <div>
              <span className="font-serif text-xs font-bold uppercase tracking-wider text-purple-300">
                Magia de Pacto (Nível {pact.slot_level})
              </span>
              <p className="text-[11px] text-[#e4e4e7]/60">
                Recupera em Descanso Curto
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5 text-[#e4e4e7]/70">
                Círculo
                <input
                  type="number"
                  min={1}
                  max={5}
                  disabled={!canEdit}
                  value={pact.slot_level}
                  onChange={(e) =>
                    updateSpellcasting((p) => ({
                      ...p,
                      pact_magic: {
                        ...pact,
                        slot_level: clamp(Number(e.target.value) || 1, 1, 5),
                      },
                    }))
                  }
                  className="w-12 rounded border border-purple-500/40 bg-[#09090b] py-1 text-center text-purple-200"
                />
              </label>
              <label className="flex items-center gap-1.5 text-[#e4e4e7]/70">
                Usados / Total
                <input
                  type="number"
                  min={0}
                  max={pact.total}
                  disabled={!canEdit}
                  value={pact.used}
                  onChange={(e) =>
                    updateSpellcasting((p) => ({
                      ...p,
                      pact_magic: {
                        ...pact,
                        used: clamp(Number(e.target.value) || 0, 0, pact.total),
                      },
                    }))
                  }
                  className="w-12 rounded border border-purple-500/40 bg-[#09090b] py-1 text-center text-purple-200"
                />
                /
                <input
                  type="number"
                  min={0}
                  max={6}
                  disabled={!canEdit}
                  value={pact.total}
                  onChange={(e) => {
                    const total = clamp(Number(e.target.value) || 0, 0, 6);
                    updateSpellcasting((p) => ({
                      ...p,
                      pact_magic: {
                        ...pact,
                        total,
                        used: clamp(pact.used, 0, total),
                      },
                    }));
                  }}
                  className="w-12 rounded border border-purple-500/40 bg-[#09090b] py-1 text-center text-purple-200"
                />
              </label>
            </div>
          </div>
        )}

        {/* Grade dos 9 Círculos */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SLOT_LEVELS.map((lv) => {
            const slot = slots[lv];
            const available = Math.max(0, slot.total - slot.used);

            return (
              <div
                key={lv}
                className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xs font-bold text-[#c8aa6e]">
                    {lv}º Círculo
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#e4e4e7]/65">
                    <span>Total:</span>
                    <input
                      type="number"
                      min={0}
                      max={9}
                      disabled={!canEdit}
                      value={slot.total}
                      onChange={(e) => {
                        const total = clamp(Number(e.target.value) || 0, 0, 9);
                        updateSpellcasting((p) => ({
                          ...p,
                          spell_slots: {
                            ...p.spell_slots,
                            [lv]: { total, used: clamp(slot.used, 0, total) },
                          },
                        }));
                      }}
                      className="w-11 rounded border border-[#c8aa6e]/25 bg-[#121216] py-0.5 text-center text-xs text-[#e4e4e7]"
                    />
                  </div>
                </div>

                {slot.total > 0 ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {Array.from({ length: slot.total }).map((_, idx) => {
                      const isUsed = idx < slot.used;
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!canEdit}
                          onClick={() =>
                            updateSpellcasting((p) => ({
                              ...p,
                              spell_slots: {
                                ...p.spell_slots,
                                [lv]: {
                                  ...slot,
                                  used: isUsed ? idx : idx + 1,
                                },
                              },
                            }))
                          }
                          title={isUsed ? 'Espaço gasto' : 'Espaço disponível'}
                          className={`h-5 w-5 rounded-sm border transition ${
                            isUsed
                              ? 'border-[#c8aa6e]/25 bg-[#1a1a20]'
                              : 'border-[#c8aa6e] bg-[#c8aa6e]/80 shadow-[0_0_8px_rgba(200,170,110,0.45)]'
                          }`}
                        />
                      );
                    })}
                    <span className="ml-auto text-[10px] text-[#e4e4e7]/50">
                      {available} disp.
                    </span>
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] italic text-[#e4e4e7]/35">
                    Sem espaços
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Truques (Cantrips) */}
        <div className="border-t border-[#c8aa6e]/15 pt-4">
          <TagListEditor
            label="Truques Conhecidos (Nível 0)"
            items={spellcasting.cantrips ?? []}
            onChange={(next) =>
              updateSpellcasting((p) => ({ ...p, cantrips: next }))
            }
            placeholder="Ex: Rajada Mística, Taumaturgia, Luz..."
            disabled={!canEdit}
            tone="gold"
          />
        </div>
      </section>

      {/* Grimório de Magias */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <div>
            <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
              Grimório ({spells.length})
            </h3>
            <p className="text-[11px] text-[#e4e4e7]/55">
              Toque na estrela para alternar magia preparada (
              {spells.filter((s) => s.prepared).length} preparadas)
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowSpellForm((p) => !p)}
              className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              {showSpellForm ? 'Fechar' : '+ Adicionar Magia'}
            </button>
          )}
        </div>

        {/* Filtro por Círculo */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLevelFilter('ALL')}
            className={`rounded-full border px-3 py-1 text-[11px] transition ${
              levelFilter === 'ALL'
                ? 'border-[#c8aa6e] bg-[#c8aa6e] font-semibold text-[#09090b]'
                : 'border-[#c8aa6e]/25 bg-[#09090b] text-[#e4e4e7]/65 hover:border-[#c8aa6e]'
            }`}
          >
            Todas
          </button>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevelFilter(lv)}
              className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                levelFilter === lv
                  ? 'border-[#c8aa6e] bg-[#c8aa6e] font-semibold text-[#09090b]'
                  : 'border-[#c8aa6e]/25 bg-[#09090b] text-[#e4e4e7]/65 hover:border-[#c8aa6e]'
              }`}
            >
              {lv === 0 ? 'Truque' : `${lv}º`}
            </button>
          ))}
        </div>

        {showSpellForm && canEdit && (
          <form
            onSubmit={handleAddSpell}
            className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Nome da magia *"
                value={newSpell.name}
                onChange={(e) =>
                  setNewSpell((p) => ({ ...p, name: e.target.value }))
                }
                className="sm:col-span-2 rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
              <select
                value={newSpell.level}
                onChange={(e) =>
                  setNewSpell((p) => ({
                    ...p,
                    level: clamp(Number(e.target.value) || 0, 0, 9),
                  }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              >
                <option value={0}>Truque (0)</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>
                    {n}º Círculo
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Escola (ex: Necromancia)"
                value={newSpell.school ?? ''}
                onChange={(e) =>
                  setNewSpell((p) => ({ ...p, school: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Tempo (ex: 1 ação)"
                value={newSpell.casting_time ?? ''}
                onChange={(e) =>
                  setNewSpell((p) => ({ ...p, casting_time: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="text"
                placeholder="Alcance (ex: 60 ft.)"
                value={newSpell.range ?? ''}
                onChange={(e) =>
                  setNewSpell((p) => ({ ...p, range: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="text"
                placeholder="Componentes (V, S, M)"
                value={newSpell.components ?? ''}
                onChange={(e) =>
                  setNewSpell((p) => ({ ...p, components: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="text"
                placeholder="Duração (ex: 1 minuto)"
                value={newSpell.duration ?? ''}
                onChange={(e) =>
                  setNewSpell((p) => ({ ...p, duration: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-[#e4e4e7]/80">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={newSpell.prepared}
                  onChange={(e) =>
                    setNewSpell((p) => ({ ...p, prepared: e.target.checked }))
                  }
                />
                Preparada
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(newSpell.concentration)}
                  onChange={(e) =>
                    setNewSpell((p) => ({
                      ...p,
                      concentration: e.target.checked,
                    }))
                  }
                />
                Concentração
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(newSpell.ritual)}
                  onChange={(e) =>
                    setNewSpell((p) => ({ ...p, ritual: e.target.checked }))
                  }
                />
                Ritual
              </label>
            </div>

            <textarea
              rows={2}
              placeholder="Descrição da magia..."
              value={newSpell.description ?? ''}
              onChange={(e) =>
                setNewSpell((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
              >
                Inscrever Magia
              </button>
            </div>
          </form>
        )}

        {filteredSpells.length > 0 ? (
          <div className="space-y-3">
            {filteredSpells.map((sp) => {
              const realIdx = spells.indexOf(sp);
              return (
                <div
                  key={`${sp.name}-${realIdx}`}
                  className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          updateSpellcasting((p) => ({
                            ...p,
                            spells: (p.spells ?? []).map((item, i) =>
                              i === realIdx
                                ? { ...item, prepared: !item.prepared }
                                : item
                            ),
                          }))
                        }
                        title={
                          sp.prepared ? 'Magia preparada' : 'Não preparada'
                        }
                        className={`text-sm transition ${
                          sp.prepared ? 'text-[#c8aa6e]' : 'text-[#e4e4e7]/25'
                        }`}
                      >
                        ★
                      </button>
                      <h4 className="font-serif text-sm font-bold text-[#e4e4e7]">
                        {sp.name}
                      </h4>
                      <span className="rounded border border-[#c8aa6e]/35 bg-[#c8aa6e]/10 px-2 py-0.5 text-[10px] text-[#c8aa6e]">
                        {sp.level === 0 ? 'Truque' : `${sp.level}º Círculo`}
                        {sp.school ? ` · ${sp.school}` : ''}
                      </span>
                      {sp.concentration && (
                        <span className="rounded border border-amber-500/40 bg-amber-950/30 px-1.5 py-0.5 text-[10px] text-amber-300">
                          Conc.
                        </span>
                      )}
                      {sp.ritual && (
                        <span className="rounded border border-sky-500/40 bg-sky-950/30 px-1.5 py-0.5 text-[10px] text-sky-300">
                          Ritual
                        </span>
                      )}
                    </div>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          updateSpellcasting((p) => ({
                            ...p,
                            spells: (p.spells ?? []).filter(
                              (_, i) => i !== realIdx
                            ),
                          }))
                        }
                        className="text-xs text-[#e4e4e7]/40 hover:text-red-400"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#e4e4e7]/55">
                    {sp.casting_time && <span>Tempo: {sp.casting_time}</span>}
                    {sp.range && <span>Alcance: {sp.range}</span>}
                    {sp.components && <span>Comp.: {sp.components}</span>}
                    {sp.duration && <span>Duração: {sp.duration}</span>}
                  </div>

                  {sp.description && (
                    <p className="mt-2 text-xs leading-relaxed text-[#e4e4e7]/80">
                      {sp.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-4 text-center text-xs italic text-[#e4e4e7]/45">
            Nenhuma magia registrada neste círculo.
          </p>
        )}
      </section>
    </div>
  );
}
