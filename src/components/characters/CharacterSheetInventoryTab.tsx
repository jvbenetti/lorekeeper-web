'use client';

import React, { useState } from 'react';
import { ITEM_CATEGORY_LABELS } from '@/lib/dnd';
import type { CharacterSheetData, Currency, InventoryItem } from '@/types/api';

interface CharacterSheetInventoryTabProps {
  sheet: CharacterSheetData;
  onChange: (updater: (prev: CharacterSheetData) => CharacterSheetData) => void;
  canEdit: boolean;
}

const COIN_META: {
  key: keyof Currency;
  short: string;
  label: string;
  accent: string;
}[] = [
  {
    key: 'pp',
    short: 'PL',
    label: 'Platina',
    accent: 'border-slate-300/40 text-slate-200',
  },
  {
    key: 'gp',
    short: 'PO',
    label: 'Ouro',
    accent: 'border-[#c8aa6e]/60 text-[#c8aa6e]',
  },
  {
    key: 'ep',
    short: 'PE',
    label: 'Electrum',
    accent: 'border-sky-400/40 text-sky-200',
  },
  {
    key: 'sp',
    short: 'PP',
    label: 'Prata',
    accent: 'border-zinc-400/40 text-zinc-200',
  },
  {
    key: 'cp',
    short: 'PC',
    label: 'Cobre',
    accent: 'border-amber-700/60 text-amber-400',
  },
];

export default function CharacterSheetInventoryTab({
  sheet,
  onChange,
  canEdit,
}: CharacterSheetInventoryTabProps) {
  const currency = sheet.currency ?? { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };
  const inventory = sheet.inventory ?? [];
  const attunedCount = inventory.filter((item) => item.attuned).length;
  const maxAttunement = sheet.attunement_slots_max ?? 3;

  const [showItemForm, setShowItemForm] = useState(false);
  const [newItem, setNewItem] = useState<InventoryItem>({
    name: '',
    category: 'GEAR',
    rarity: '',
    quantity: 1,
    weight: '',
    value: '',
    equipped: false,
    requires_attunement: false,
    attuned: false,
    description: '',
  });

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    onChange((prev) => ({
      ...prev,
      inventory: [
        ...(prev.inventory ?? []),
        {
          ...newItem,
          name: newItem.name.trim(),
          quantity: Math.max(1, newItem.quantity || 1),
        },
      ],
    }));
    setNewItem({
      name: '',
      category: 'GEAR',
      rarity: '',
      quantity: 1,
      weight: '',
      value: '',
      equipped: false,
      requires_attunement: false,
      attuned: false,
      description: '',
    });
    setShowItemForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Algibeira & Sintonização */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
              Riquezas &amp; Vínculos Mágicos
            </span>
            <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
              Moedas, Carga &amp; Sintonização
            </h3>
          </div>
          <span
            className={`rounded-full border px-3 py-1 font-serif text-xs ${
              attunedCount > maxAttunement
                ? 'border-red-500/50 bg-red-950/40 text-red-300'
                : 'border-[#c8aa6e]/40 bg-[#c8aa6e]/10 text-[#c8aa6e]'
            }`}
          >
            Sintonização: {attunedCount} / {maxAttunement}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COIN_META.map((coin) => (
            <div
              key={coin.key}
              className={`rounded-md border bg-[#09090b] p-3 text-center ${coin.accent}`}
            >
              <span className="block font-serif text-xs font-bold tracking-widest">
                {coin.short}
              </span>
              <span className="block text-[10px] text-[#e4e4e7]/45">
                {coin.label}
              </span>
              <input
                type="number"
                min={0}
                disabled={!canEdit}
                value={currency[coin.key]}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    currency: {
                      ...currency,
                      [coin.key]: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
                className="mt-1.5 w-full bg-transparent text-center font-serif text-lg font-bold text-[#e4e4e7] focus:outline-none"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
              Capacidade de Carga (lb)
            </label>
            <input
              type="number"
              min={0}
              disabled={!canEdit}
              value={sheet.carrying_capacity_lb ?? ''}
              placeholder="Ex: 150"
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  carrying_capacity_lb:
                    e.target.value === ''
                      ? undefined
                      : Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7]"
            />
          </div>
          <div>
            <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
              Máximo de Sintonizações
            </label>
            <input
              type="number"
              min={0}
              max={10}
              disabled={!canEdit}
              value={maxAttunement}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  attunement_slots_max: Math.max(
                    0,
                    Number(e.target.value) || 0
                  ),
                }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7]"
            />
          </div>
        </div>
      </section>

      {/* Inventário */}
      <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8aa6e]/20 pb-3">
          <h3 className="font-serif text-base font-bold text-[#e4e4e7]">
            Equipamentos &amp; Itens ({inventory.length})
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowItemForm((p) => !p)}
              className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              {showItemForm ? 'Fechar' : '+ Adicionar Item'}
            </button>
          )}
        </div>

        {showItemForm && canEdit && (
          <form
            onSubmit={handleAddItem}
            className="rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Nome do item *"
                value={newItem.name}
                onChange={(e) =>
                  setNewItem((p) => ({ ...p, name: e.target.value }))
                }
                className="sm:col-span-2 rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <select
                value={newItem.category ?? 'GEAR'}
                onChange={(e) =>
                  setNewItem((p) => ({ ...p, category: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              >
                {Object.entries(ITEM_CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                placeholder="Qtd"
                value={newItem.quantity}
                onChange={(e) =>
                  setNewItem((p) => ({
                    ...p,
                    quantity: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Raridade (ex: Incomum, Raro)"
                value={newItem.rarity ?? ''}
                onChange={(e) =>
                  setNewItem((p) => ({ ...p, rarity: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="text"
                placeholder="Peso (ex: 3 lb.)"
                value={newItem.weight ?? ''}
                onChange={(e) =>
                  setNewItem((p) => ({ ...p, weight: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
              <input
                type="text"
                placeholder="Valor (ex: 50 PO)"
                value={newItem.value ?? ''}
                onChange={(e) =>
                  setNewItem((p) => ({ ...p, value: e.target.value }))
                }
                className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-[#e4e4e7]/80">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={newItem.equipped}
                  onChange={(e) =>
                    setNewItem((p) => ({ ...p, equipped: e.target.checked }))
                  }
                />
                Equipado
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={newItem.attuned}
                  onChange={(e) =>
                    setNewItem((p) => ({ ...p, attuned: e.target.checked }))
                  }
                />
                Sintonizado
              </label>
            </div>

            <textarea
              rows={2}
              placeholder="Descrição / propriedades do item..."
              value={newItem.description ?? ''}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded border border-[#c8aa6e]/30 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-[#09090b]"
              >
                Adicionar à Mochila
              </button>
            </div>
          </form>
        )}

        {inventory.length > 0 ? (
          <div className="space-y-2.5">
            {inventory.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="rounded-md border border-[#c8aa6e]/25 bg-[#09090b] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-serif text-sm font-bold text-[#e4e4e7]">
                        {item.name}
                      </h4>
                      {item.category && (
                        <span className="rounded border border-[#c8aa6e]/30 bg-[#121216] px-2 py-0.5 text-[10px] text-[#e4e4e7]/70">
                          {ITEM_CATEGORY_LABELS[item.category] ?? item.category}
                        </span>
                      )}
                      {item.rarity && (
                        <span className="rounded border border-[#c8aa6e]/40 bg-[#c8aa6e]/10 px-2 py-0.5 text-[10px] text-[#c8aa6e]">
                          {item.rarity}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-[#e4e4e7]/50">
                      {item.weight && <span>Peso: {item.weight}</span>}
                      {item.value && <span>Valor: {item.value}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center rounded border border-[#c8aa6e]/30 bg-[#121216]">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              inventory: (prev.inventory ?? []).map((it, i) =>
                                i === idx
                                  ? {
                                      ...it,
                                      quantity: Math.max(0, it.quantity - 1),
                                    }
                                  : it
                              ),
                            }))
                          }
                          className="px-2 py-0.5 text-xs text-[#c8aa6e]"
                        >
                          −
                        </button>
                      )}
                      <span className="px-2 text-xs font-semibold text-[#e4e4e7]">
                        ×{item.quantity}
                      </span>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              inventory: (prev.inventory ?? []).map((it, i) =>
                                i === idx
                                  ? { ...it, quantity: it.quantity + 1 }
                                  : it
                              ),
                            }))
                          }
                          className="px-2 py-0.5 text-xs text-[#c8aa6e]"
                        >
                          +
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          inventory: (prev.inventory ?? []).map((it, i) =>
                            i === idx ? { ...it, equipped: !it.equipped } : it
                          ),
                        }))
                      }
                      className={`rounded border px-2 py-1 text-[10px] uppercase tracking-wider transition ${
                        item.equipped
                          ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                          : 'border-[#c8aa6e]/20 bg-[#121216] text-[#e4e4e7]/45'
                      }`}
                    >
                      Equipado
                    </button>

                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          inventory: (prev.inventory ?? []).map((it, i) =>
                            i === idx ? { ...it, attuned: !it.attuned } : it
                          ),
                        }))
                      }
                      className={`rounded border px-2 py-1 text-[10px] uppercase tracking-wider transition ${
                        item.attuned
                          ? 'border-[#c8aa6e] bg-[#c8aa6e]/20 text-[#c8aa6e]'
                          : 'border-[#c8aa6e]/20 bg-[#121216] text-[#e4e4e7]/45'
                      }`}
                    >
                      Sintonizado
                    </button>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            inventory: (prev.inventory ?? []).filter(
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
                </div>

                {item.description && (
                  <p className="mt-2 text-xs leading-relaxed text-[#e4e4e7]/75">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-xs italic text-[#e4e4e7]/45">
            A mochila está vazia.
          </p>
        )}

        {/* Tesouros */}
        <div className="border-t border-[#c8aa6e]/15 pt-4">
          <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
            Tesouros, Gemas &amp; Relíquias
          </label>
          <textarea
            rows={2}
            disabled={!canEdit}
            value={sheet.treasure ?? ''}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, treasure: e.target.value }))
            }
            placeholder="Joias, cartas de crédito, selos antigos..."
            className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
          />
        </div>
      </section>
    </div>
  );
}
