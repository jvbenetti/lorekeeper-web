'use client';

import React from 'react';
import {
  ABILITIES_META,
  DND_CONDITIONS,
  SKILLS_META,
  clamp,
  formatModifier,
  getAbilityModifier,
  getSavingThrowTotal,
  getSkillTotalBonus,
  type AbilityKey,
  type SkillKey,
} from '@/lib/dnd';
import type { CharacterSheetData, SkillEntry } from '@/types/api';
import TagListEditor from './TagListEditor';

interface CharacterSheetCoreTabProps {
  sheet: CharacterSheetData;
  onChange: (updater: (prev: CharacterSheetData) => CharacterSheetData) => void;
  canEdit: boolean;
}

function getSkillProficiencyStage(
  entry?: SkillEntry
): 'none' | 'half' | 'prof' | 'expert' {
  if (entry?.expertise) return 'expert';
  if (entry?.proficient) return 'prof';
  if (entry?.half_proficient) return 'half';
  return 'none';
}

function nextSkillEntry(entry?: SkillEntry): SkillEntry {
  const stage = getSkillProficiencyStage(entry);
  const misc = entry?.misc_bonus;
  if (stage === 'none') {
    return {
      proficient: true,
      half_proficient: false,
      expertise: false,
      ...(misc !== undefined ? { misc_bonus: misc } : {}),
    };
  }
  if (stage === 'prof') {
    return {
      proficient: true,
      half_proficient: false,
      expertise: true,
      ...(misc !== undefined ? { misc_bonus: misc } : {}),
    };
  }
  if (stage === 'expert') {
    return {
      proficient: false,
      half_proficient: true,
      expertise: false,
      ...(misc !== undefined ? { misc_bonus: misc } : {}),
    };
  }
  return {
    proficient: false,
    half_proficient: false,
    expertise: false,
    ...(misc !== undefined ? { misc_bonus: misc } : {}),
  };
}

export default function CharacterSheetCoreTab({
  sheet,
  onChange,
  canEdit,
}: CharacterSheetCoreTabProps) {
  const attributes = sheet.attributes!;
  const savingThrows = sheet.saving_throws!;
  const skills = sheet.skills!;
  const profBonus = sheet.proficiency_bonus ?? 2;
  const deathSaves = sheet.death_saves ?? { successes: 0, failures: 0 };

  const updateAttribute = (key: AbilityKey, value: number) => {
    const safeVal = clamp(value, 1, 30);
    onChange((prev) => ({
      ...prev,
      attributes: {
        ...prev.attributes!,
        [key]: safeVal,
      },
    }));
  };

  const toggleSaveProficiency = (key: AbilityKey) => {
    if (!canEdit) return;
    onChange((prev) => ({
      ...prev,
      saving_throws: {
        ...prev.saving_throws!,
        [key]: {
          ...prev.saving_throws![key],
          proficient: !prev.saving_throws![key].proficient,
        },
      },
    }));
  };

  const cycleSkill = (key: SkillKey) => {
    if (!canEdit) return;
    onChange((prev) => ({
      ...prev,
      skills: {
        ...prev.skills!,
        [key]: nextSkillEntry(prev.skills![key]),
      },
    }));
  };

  const recalculatePassives = () => {
    if (!canEdit) return;
    const perception =
      10 + getSkillTotalBonus(attributes.WIS, profBonus, skills.perception);
    const investigation =
      10 + getSkillTotalBonus(attributes.INT, profBonus, skills.investigation);
    const insight =
      10 + getSkillTotalBonus(attributes.WIS, profBonus, skills.insight);
    onChange((prev) => ({
      ...prev,
      passive_perception: perception,
      passive_investigation: investigation,
      passive_insight: insight,
    }));
  };

  return (
    <div className="space-y-6">
      {/* 6 Medalhões de Atributos + Salvaguardas Integradas */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
              Núcleo do Personagem
            </span>
            <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
              Atributos &amp; Testes de Resistência
            </h3>
          </div>
          <span className="text-[11px] text-[#e4e4e7]/55">
            Toque no escudo de salvaguarda para alternar proficiência
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ABILITIES_META.map((ab) => {
            const score = attributes[ab.key];
            const mod = getAbilityModifier(score);
            const save = savingThrows[ab.key];
            const saveTotal = getSavingThrowTotal(
              score,
              profBonus,
              save.proficient,
              save.misc_bonus ?? 0
            );

            return (
              <div
                key={ab.key}
                className="flex flex-col items-center rounded-lg border border-[#c8aa6e]/35 bg-[#09090b] p-3.5 shadow-[inset_0_0_24px_rgba(200,170,110,0.05)]"
              >
                <span className="font-serif text-[11px] font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
                  {ab.short}
                </span>
                <span className="text-[10px] text-[#e4e4e7]/45">
                  {ab.label}
                </span>

                <div className="mt-2 flex h-12 w-12 items-center justify-center rounded-full border border-[#c8aa6e]/50 bg-[#121216] font-serif text-xl font-bold text-[#e4e4e7]">
                  {formatModifier(mod)}
                </div>

                <input
                  type="number"
                  min={1}
                  max={30}
                  disabled={!canEdit}
                  value={score}
                  onChange={(e) =>
                    updateAttribute(ab.key, Number(e.target.value) || 1)
                  }
                  aria-label={`Valor de ${ab.label}`}
                  className="mt-2.5 w-16 rounded border border-[#c8aa6e]/30 bg-[#121216] py-1 text-center text-xs font-semibold text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none disabled:opacity-75"
                />

                {/* Botão de Salvaguarda */}
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => toggleSaveProficiency(ab.key)}
                  title="Alternar proficiência em Teste de Resistência"
                  className={`mt-3 flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-[11px] transition ${
                    save.proficient
                      ? 'border-[#c8aa6e] bg-[#c8aa6e]/15 text-[#c8aa6e]'
                      : 'border-[#c8aa6e]/20 bg-[#121216]/80 text-[#e4e4e7]/65 hover:border-[#c8aa6e]/50'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <span
                      className={`h-2 w-2 rounded-full border ${
                        save.proficient
                          ? 'border-[#c8aa6e] bg-[#c8aa6e]'
                          : 'border-[#c8aa6e]/50'
                      }`}
                    />
                    Resist.
                  </span>
                  <span className="font-serif font-bold">
                    {formatModifier(saveTotal)}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Notas de Salvaguarda */}
        <div className="mt-4">
          <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
            Observações de Resistência (vantagens raciais, auras, etc.)
          </label>
          <input
            type="text"
            disabled={!canEdit}
            value={sheet.saving_throw_notes ?? ''}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                saving_throw_notes: e.target.value,
              }))
            }
            placeholder="Ex: Vantagem contra ser enfeitiçado e contra veneno..."
            className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none disabled:opacity-70"
          />
        </div>
      </section>

      {/* Grid Inferior: 18 Perícias + Passivas / Death Saves / Defesas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Todas as 18 Perícias */}
        <section className="lg:col-span-7 rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
            <div>
              <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
                Perícias (18)
              </h3>
              <p className="text-[11px] text-[#e4e4e7]/55">
                ○ Normal · ● Proficiente · ★ Especialização · ◐ ½ Prof.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#c8aa6e]/10">
            {SKILLS_META.map((meta) => {
              const entry = skills[meta.key];
              const stage = getSkillProficiencyStage(entry);
              const total = getSkillTotalBonus(
                attributes[meta.ability],
                profBonus,
                entry
              );
              const abShort =
                ABILITIES_META.find((a) => a.key === meta.ability)?.short ??
                meta.ability;

              return (
                <div
                  key={meta.key}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => cycleSkill(meta.key)}
                    className="flex flex-1 items-center gap-2.5 text-left transition hover:text-[#c8aa6e] disabled:cursor-default"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                        stage === 'expert'
                          ? 'border-[#c8aa6e] bg-[#c8aa6e] text-[#09090b]'
                          : stage === 'prof'
                            ? 'border-[#c8aa6e] bg-[#c8aa6e]/25 text-[#c8aa6e]'
                            : stage === 'half'
                              ? 'border-[#c8aa6e]/60 bg-[#09090b] text-[#c8aa6e]'
                              : 'border-[#c8aa6e]/25 bg-[#09090b] text-[#e4e4e7]/35'
                      }`}
                    >
                      {stage === 'expert'
                        ? '★'
                        : stage === 'prof'
                          ? '●'
                          : stage === 'half'
                            ? '◐'
                            : '○'}
                    </span>
                    <span className="text-sm text-[#e4e4e7]">
                      {meta.label}
                    </span>
                    <span className="rounded bg-[#09090b] px-1.5 py-0.5 font-serif text-[10px] uppercase tracking-wider text-[#e4e4e7]/50">
                      {abShort}
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <input
                        type="number"
                        value={entry?.misc_bonus ?? 0}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            skills: {
                              ...prev.skills!,
                              [meta.key]: {
                                ...prev.skills![meta.key],
                                misc_bonus: Number(e.target.value) || 0,
                              },
                            },
                          }))
                        }
                        title="Bônus extra (misc)"
                        aria-label={`Bônus extra de ${meta.label}`}
                        className="w-12 rounded border border-[#c8aa6e]/20 bg-[#09090b] px-1.5 py-0.5 text-center text-[11px] text-[#e4e4e7]/75 focus:border-[#c8aa6e] focus:outline-none"
                      />
                    )}
                    <span
                      className={`w-10 text-right font-serif text-sm font-bold ${
                        stage !== 'none' ? 'text-[#c8aa6e]' : 'text-[#e4e4e7]'
                      }`}
                    >
                      {formatModifier(total)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Coluna Direita: Passivas, Death Saves e Defesas */}
        <div className="lg:col-span-5 space-y-6">
          {/* Sentidos & Percepções Passivas */}
          <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#c8aa6e]/20 pb-2.5">
              <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
                Sentidos &amp; Passivas
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={recalculatePassives}
                  className="rounded border border-[#c8aa6e]/35 px-2.5 py-1 text-[11px] text-[#c8aa6e] transition hover:bg-[#c8aa6e]/10"
                >
                  Recalcular
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  {
                    key: 'passive_perception',
                    label: 'Percepção',
                  },
                  {
                    key: 'passive_investigation',
                    label: 'Investigação',
                  },
                  {
                    key: 'passive_insight',
                    label: 'Intuição',
                  },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="rounded border border-[#c8aa6e]/25 bg-[#09090b] p-2.5 text-center"
                >
                  <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
                    {item.label}
                  </span>
                  <input
                    type="number"
                    disabled={!canEdit}
                    value={sheet[item.key] ?? 10}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        [item.key]: Number(e.target.value) || 0,
                      }))
                    }
                    className="mt-1 w-full bg-transparent text-center font-serif text-lg font-bold text-[#c8aa6e] focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <TagListEditor
              label="Sentidos Especiais"
              items={sheet.senses ?? []}
              onChange={(next) =>
                onChange((prev) => ({ ...prev, senses: next }))
              }
              placeholder="Ex: Visão no Escuro 60 ft., Percepção às Cegas..."
              suggestions={[
                'Visão no Escuro 60 ft.',
                'Visão no Escuro 120 ft.',
                'Percepção às Cegas 10 ft.',
                'Visão Verdadeira',
              ]}
              disabled={!canEdit}
              tone="neutral"
            />
          </section>

          {/* Testes contra a Morte */}
          <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#c8aa6e]/20 pb-2.5">
              <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
                Testes contra a Morte
              </h3>
              {canEdit &&
                (deathSaves.successes > 0 || deathSaves.failures > 0) && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        death_saves: { successes: 0, failures: 0 },
                      }))
                    }
                    className="text-[11px] text-[#c8aa6e]/80 hover:text-[#c8aa6e]"
                  >
                    Zerar
                  </button>
                )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-300">
                  Sucessos
                </span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3].map((n) => {
                    const active = deathSaves.successes >= n;
                    return (
                      <button
                        key={n}
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            death_saves: {
                              ...deathSaves,
                              successes: deathSaves.successes === n ? n - 1 : n,
                            },
                          }))
                        }
                        aria-label={`Sucesso ${n}`}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          active
                            ? 'border-emerald-400 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                            : 'border-emerald-500/40 bg-[#09090b] hover:border-emerald-400'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-red-400">Falhas</span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3].map((n) => {
                    const active = deathSaves.failures >= n;
                    return (
                      <button
                        key={n}
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            death_saves: {
                              ...deathSaves,
                              failures: deathSaves.failures === n ? n - 1 : n,
                            },
                          }))
                        }
                        aria-label={`Falha ${n}`}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          active
                            ? 'border-red-400 bg-red-600 shadow-[0_0_10px_rgba(239,68,68,0.5)]'
                            : 'border-red-500/40 bg-[#09090b] hover:border-red-400'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Defesas, Condições e Concentração */}
          <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
            <h3 className="border-b border-[#c8aa6e]/20 pb-2.5 font-serif text-base font-bold text-[#e4e4e7]">
              Defesas &amp; Condições
            </h3>

            <div>
              <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                Concentrando em
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={sheet.concentrating_on ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    concentrating_on: e.target.value,
                  }))
                }
                placeholder="Ex: Bênção, Marca do Caçador, Maldição..."
                className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none disabled:opacity-70"
              />
            </div>

            <TagListEditor
              label="Condições Ativas"
              items={sheet.conditions ?? []}
              onChange={(next) =>
                onChange((prev) => ({ ...prev, conditions: next }))
              }
              suggestions={DND_CONDITIONS}
              placeholder="Adicionar condição..."
              disabled={!canEdit}
              tone="danger"
            />

            <TagListEditor
              label="Resistências a Dano"
              items={sheet.damage_resistances ?? []}
              onChange={(next) =>
                onChange((prev) => ({ ...prev, damage_resistances: next }))
              }
              placeholder="Ex: Fogo, Necrótico..."
              disabled={!canEdit}
              tone="emerald"
            />

            <TagListEditor
              label="Imunidades a Dano"
              items={sheet.damage_immunities ?? []}
              onChange={(next) =>
                onChange((prev) => ({ ...prev, damage_immunities: next }))
              }
              placeholder="Ex: Veneno, Psíquico..."
              disabled={!canEdit}
              tone="gold"
            />

            <TagListEditor
              label="Vulnerabilidades"
              items={sheet.damage_vulnerabilities ?? []}
              onChange={(next) =>
                onChange((prev) => ({ ...prev, damage_vulnerabilities: next }))
              }
              placeholder="Ex: Radiante..."
              disabled={!canEdit}
              tone="danger"
            />

            <TagListEditor
              label="Imunidades a Condições"
              items={sheet.condition_immunities ?? []}
              onChange={(next) =>
                onChange((prev) => ({ ...prev, condition_immunities: next }))
              }
              placeholder="Ex: Amedrontado, Envenenado..."
              disabled={!canEdit}
              tone="neutral"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
