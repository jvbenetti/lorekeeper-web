'use client';

import React, { useState } from 'react';
import {
  ACTION_TYPE_LABELS,
  RESET_LABELS,
  clamp,
} from '@/lib/dnd';
import type {
  CharacterAction,
  CharacterAttack,
  CharacterSheetData,
  ResourceTracker,
} from '@/types/api';

interface CharacterSheetCombatTabProps {
  sheet: CharacterSheetData;
  onChange: (updater: (prev: CharacterSheetData) => CharacterSheetData) => void;
  canEdit: boolean;
}

export default function CharacterSheetCombatTab({
  sheet,
  onChange,
  canEdit,
}: CharacterSheetCombatTabProps) {
  const attacks = sheet.attacks ?? [];
  const actions = sheet.special_actions ?? [];
  const resources = sheet.combat_resources ?? [];
  const speeds = sheet.speeds ?? {};

  // Novo Ataque
  const [showAttackForm, setShowAttackForm] = useState(false);
  const [newAttack, setNewAttack] = useState<CharacterAttack>({
    name: '',
    action_type: 'ACTION',
    attack_bonus: '+5',
    damage: '1d8 + 3',
    damage_type: 'Cortante',
    range: '5 ft.',
    properties: '',
    notes: '',
  });

  // Nova Ação Especial
  const [showActionForm, setShowActionForm] = useState(false);
  const [newAction, setNewAction] = useState<CharacterAction>({
    name: '',
    action_type: 'BONUS_ACTION',
    description: '',
    uses_max: 1,
    uses_current: 1,
    reset_on: 'SHORT_REST',
  });

  // Novo Recurso de Combate
  const [showResourceForm, setShowResourceForm] = useState(false);
  const [newResource, setNewResource] = useState<ResourceTracker>({
    name: '',
    current: 2,
    max: 2,
    reset_on: 'LONG_REST',
    notes: '',
  });

  const handleAddAttack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttack.name.trim()) return;
    onChange((prev) => ({
      ...prev,
      attacks: [
        ...(prev.attacks ?? []),
        { ...newAttack, name: newAttack.name.trim() },
      ],
    }));
    setNewAttack({
      name: '',
      action_type: 'ACTION',
      attack_bonus: '+5',
      damage: '1d8 + 3',
      damage_type: 'Cortante',
      range: '5 ft.',
      properties: '',
      notes: '',
    });
    setShowAttackForm(false);
  };

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAction.name.trim()) return;
    onChange((prev) => ({
      ...prev,
      special_actions: [
        ...(prev.special_actions ?? []),
        { ...newAction, name: newAction.name.trim() },
      ],
    }));
    setNewAction({
      name: '',
      action_type: 'BONUS_ACTION',
      description: '',
      uses_max: 1,
      uses_current: 1,
      reset_on: 'SHORT_REST',
    });
    setShowActionForm(false);
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResource.name.trim()) return;
    const safeMax = Math.max(1, newResource.max);
    onChange((prev) => ({
      ...prev,
      combat_resources: [
        ...(prev.combat_resources ?? []),
        {
          ...newResource,
          name: newResource.name.trim(),
          max: safeMax,
          current: clamp(newResource.current, 0, safeMax),
        },
      ],
    }));
    setNewResource({
      name: '',
      current: 2,
      max: 2,
      reset_on: 'LONG_REST',
      notes: '',
    });
    setShowResourceForm(false);
  };

  const hitDiceTotal = sheet.hit_dice_total ?? 1;
  const hitDiceUsed = sheet.hit_dice_used ?? 0;

  return (
    <div className="space-y-6">
      {/* Ataques & Armas */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
              Arsenal de Batalha
            </span>
            <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
              Ataques &amp; Armas
            </h3>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowAttackForm((prev) => !prev)}
              className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] transition hover:bg-[#c8aa6e]/10"
            >
              {showAttackForm ? 'Fechar' : '+ Adicionar Ataque'}
            </button>
          )}
        </div>

        {showAttackForm && canEdit && (
          <form
            onSubmit={handleAddAttack}
            className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Nome da arma / ataque *"
                value={newAttack.name}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, name: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
              <select
                value={newAttack.action_type ?? 'ACTION'}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, action_type: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              >
                <option value="ACTION">Ação</option>
                <option value="BONUS_ACTION">Ação Bônus</option>
                <option value="REACTION">Reação</option>
                <option value="FREE">Ação Livre</option>
              </select>
              <input
                type="text"
                placeholder="Bônus de Ataque (ex: +6)"
                value={newAttack.attack_bonus ?? ''}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, attack_bonus: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Dano (ex: 2d6 + 4)"
                value={newAttack.damage ?? ''}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, damage: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Tipo de Dano (ex: Cortante)"
                value={newAttack.damage_type ?? ''}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, damage_type: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Alcance (ex: 5 ft. ou 80/320 ft.)"
                value={newAttack.range ?? ''}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, range: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Propriedades (ex: Pesada, Duas Mãos, Acuidade)"
                value={newAttack.properties ?? ''}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, properties: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Notas / CD de Resistência"
                value={newAttack.notes ?? ''}
                onChange={(e) =>
                  setNewAttack((p) => ({ ...p, notes: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
              >
                Salvar Ataque
              </button>
            </div>
          </form>
        )}

        {attacks.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {attacks.map((atk, idx) => (
              <div
                key={`${atk.name}-${idx}`}
                className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-serif text-sm font-bold text-[#e4e4e7]">
                      {atk.name}
                    </h4>
                    <span className="text-[10px] uppercase tracking-wider text-[#c8aa6e]/80">
                      {ACTION_TYPE_LABELS[atk.action_type ?? 'ACTION'] ??
                        atk.action_type}
                      {atk.range ? ` • ${atk.range}` : ''}
                    </span>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          attacks: (prev.attacks ?? []).filter(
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

                <div className="flex flex-wrap gap-2 pt-1">
                  {atk.attack_bonus && (
                    <span className="rounded border border-[#c8aa6e]/40 bg-[#c8aa6e]/10 px-2.5 py-0.5 font-serif text-xs font-bold text-[#c8aa6e]">
                      Acerto: {atk.attack_bonus}
                    </span>
                  )}
                  {atk.damage && (
                    <span className="rounded border border-red-500/35 bg-red-950/35 px-2.5 py-0.5 text-xs font-medium text-red-200">
                      {atk.damage}
                      {atk.damage_type ? ` ${atk.damage_type}` : ''}
                    </span>
                  )}
                  {atk.save_dc && (
                    <span className="rounded border border-[#c8aa6e]/25 bg-[#121216] px-2 py-0.5 text-xs text-[#e4e4e7]/80">
                      CD {atk.save_dc}
                    </span>
                  )}
                </div>

                {atk.properties && (
                  <p className="text-[11px] text-[#e4e4e7]/60">
                    {atk.properties}
                  </p>
                )}
                {atk.notes && (
                  <p className="text-xs leading-relaxed text-[#e4e4e7]/75">
                    {atk.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-xs italic text-[#e4e4e7]/45">
            Nenhum ataque registrado ainda.
          </p>
        )}
      </section>

      {/* Recursos de Combate + Dados de Vida & Deslocamentos */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recursos de Combate */}
        <section className="lg:col-span-7 rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
            <div>
              <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
                Recursos de Classe &amp; Combate
              </h3>
              <p className="text-[11px] text-[#e4e4e7]/55">
                Fúria, Pontos de Ki, Surto de Ação, Canalizar Divindade...
              </p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowResourceForm((p) => !p)}
                className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
              >
                {showResourceForm ? 'Fechar' : '+ Recurso'}
              </button>
            )}
          </div>

          {showResourceForm && canEdit && (
            <form
              onSubmit={handleAddResource}
              className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Nome do recurso *"
                  value={newResource.name}
                  onChange={(e) =>
                    setNewResource((p) => ({ ...p, name: e.target.value }))
                  }
                  className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Máximo"
                  value={newResource.max}
                  onChange={(e) => {
                    const max = Math.max(1, Number(e.target.value) || 1);
                    setNewResource((p) => ({ ...p, max, current: max }));
                  }}
                  className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                />
                <select
                  value={newResource.reset_on ?? 'LONG_REST'}
                  onChange={(e) =>
                    setNewResource((p) => ({ ...p, reset_on: e.target.value }))
                  }
                  className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                >
                  <option value="SHORT_REST">Descanso Curto</option>
                  <option value="LONG_REST">Descanso Longo</option>
                  <option value="DAWN">Ao Amanhecer</option>
                  <option value="OTHER">Outro</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
                >
                  Adicionar Recurso
                </button>
              </div>
            </form>
          )}

          {resources.length > 0 ? (
            <div className="space-y-3">
              {resources.map((res, idx) => (
                <div
                  key={`${res.name}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#c8aa6e]/25 bg-[#09090b] px-4 py-3"
                >
                  <div>
                    <h4 className="font-serif text-sm font-semibold text-[#e4e4e7]">
                      {res.name}
                    </h4>
                    <span className="text-[10px] uppercase tracking-wider text-[#c8aa6e]/75">
                      {RESET_LABELS[res.reset_on ?? 'LONG_REST'] ??
                        res.reset_on}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            combat_resources: (prev.combat_resources ?? []).map(
                              (item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      current: clamp(
                                        item.current - 1,
                                        0,
                                        item.max
                                      ),
                                    }
                                  : item
                            ),
                          }))
                        }
                        className="h-7 w-7 rounded border border-[#c8aa6e]/35 text-sm font-bold text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
                      >
                        −
                      </button>
                    )}
                    <span className="min-w-[54px] text-center font-serif text-sm font-bold text-[#c8aa6e]">
                      {res.current} / {res.max}
                    </span>
                    {canEdit && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              combat_resources: (
                                prev.combat_resources ?? []
                              ).map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      current: clamp(
                                        item.current + 1,
                                        0,
                                        item.max
                                      ),
                                    }
                                  : item
                              ),
                            }))
                          }
                          className="h-7 w-7 rounded border border-[#c8aa6e]/35 text-sm font-bold text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              combat_resources: (
                                prev.combat_resources ?? []
                              ).filter((_, i) => i !== idx),
                            }))
                          }
                          className="ml-1 text-xs text-[#e4e4e7]/40 hover:text-red-400"
                        >
                          ✕
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-xs italic text-[#e4e4e7]/45">
              Nenhum recurso de combate configurado.
            </p>
          )}
        </section>

        {/* Dados de Vida & Deslocamentos */}
        <section className="lg:col-span-5 rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-5">
          <div>
            <h3 className="border-b border-[#c8aa6e]/20 pb-2.5 font-serif text-base font-bold text-[#e4e4e7]">
              Dados de Vida &amp; Mobilidade
            </h3>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div>
                <label className="mb-1 block font-serif text-[10px] uppercase tracking-wider text-[#c8aa6e]">
                  Dado
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={sheet.hit_die_type ?? 'd8'}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      hit_die_type: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-2.5 py-2 text-center font-serif text-sm font-bold text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-serif text-[10px] uppercase tracking-wider text-[#c8aa6e]">
                  Total
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!canEdit}
                  value={hitDiceTotal}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      hit_dice_total: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-2.5 py-2 text-center font-serif text-sm font-bold text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-serif text-[10px] uppercase tracking-wider text-[#c8aa6e]">
                  Usados
                </label>
                <input
                  type="number"
                  min={0}
                  max={hitDiceTotal}
                  disabled={!canEdit}
                  value={hitDiceUsed}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      hit_dice_used: clamp(
                        Number(e.target.value) || 0,
                        0,
                        hitDiceTotal
                      ),
                    }))
                  }
                  className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-2.5 py-2 text-center font-serif text-sm font-bold text-[#c8aa6e] focus:border-[#c8aa6e] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#c8aa6e]/15 pt-4">
            <span className="block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
              Deslocamentos Específicos
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { key: 'walk', label: 'Caminhada' },
                  { key: 'fly', label: 'Voo' },
                  { key: 'swim', label: 'Natação' },
                  { key: 'climb', label: 'Escalada' },
                ] as const
              ).map((sp) => (
                <div key={sp.key}>
                  <label className="mb-1 block text-[10px] text-[#e4e4e7]/55">
                    {sp.label}
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    placeholder="Ex: 30 ft."
                    value={speeds[sp.key] ?? ''}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        speeds: {
                          ...(prev.speeds ?? {}),
                          [sp.key]: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-2.5 py-1.5 text-xs text-[#e4e4e7] placeholder-[#e4e4e7]/30 focus:border-[#c8aa6e] focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-[10px] text-[#e4e4e7]/55">
                Fórmula de CA (opcional)
              </label>
              <input
                type="text"
                disabled={!canEdit}
                placeholder="Ex: 14 (Peitoral) + 2 (DES) + 2 (Escudo)"
                value={sheet.armor_class_formula ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    armor_class_formula: e.target.value,
                  }))
                }
                className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-2.5 py-1.5 text-xs text-[#e4e4e7] placeholder-[#e4e4e7]/30 focus:border-[#c8aa6e] focus:outline-none"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Ações Especiais */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
            Ações Bônus, Reações &amp; Especiais
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowActionForm((p) => !p)}
              className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              {showActionForm ? 'Fechar' : '+ Nova Ação'}
            </button>
          )}
        </div>

        {showActionForm && canEdit && (
          <form
            onSubmit={handleAddAction}
            className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Nome da ação *"
                value={newAction.name}
                onChange={(e) =>
                  setNewAction((p) => ({ ...p, name: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              />
              <select
                value={newAction.action_type ?? 'BONUS_ACTION'}
                onChange={(e) =>
                  setNewAction((p) => ({ ...p, action_type: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              >
                <option value="ACTION">Ação</option>
                <option value="BONUS_ACTION">Ação Bônus</option>
                <option value="REACTION">Reação</option>
                <option value="SPECIAL">Especial</option>
              </select>
              <select
                value={newAction.reset_on ?? 'SHORT_REST'}
                onChange={(e) =>
                  setNewAction((p) => ({ ...p, reset_on: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
              >
                <option value="SHORT_REST">Descanso Curto</option>
                <option value="LONG_REST">Descanso Longo</option>
                <option value="DAWN">Ao Amanhecer</option>
                <option value="PASSIVE">Passivo</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Descrição do efeito..."
              value={newAction.description ?? ''}
              onChange={(e) =>
                setNewAction((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
              >
                Adicionar Ação
              </button>
            </div>
          </form>
        )}

        {actions.length > 0 ? (
          <div className="space-y-2.5">
            {actions.map((act, idx) => (
              <div
                key={`${act.name}-${idx}`}
                className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-serif text-sm font-bold text-[#e4e4e7]">
                      {act.name}
                    </h4>
                    <span className="rounded border border-[#c8aa6e]/35 bg-[#c8aa6e]/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#c8aa6e]">
                      {ACTION_TYPE_LABELS[act.action_type ?? 'SPECIAL'] ??
                        act.action_type}
                    </span>
                    {act.reset_on && (
                      <span className="text-[10px] text-[#e4e4e7]/50">
                        • {RESET_LABELS[act.reset_on] ?? act.reset_on}
                      </span>
                    )}
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          special_actions: (prev.special_actions ?? []).filter(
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
                {act.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#e4e4e7]/75">
                    {act.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-xs italic text-[#e4e4e7]/45">
            Nenhuma ação especial cadastrada.
          </p>
        )}
      </section>
    </div>
  );
}
