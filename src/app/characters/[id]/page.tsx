'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ApiError, lorekeeperApi } from '@/lib/api';
import ImageUploader from '@/components/ImageUploader';
import CharacterSheetCoreTab from '@/components/characters/CharacterSheetCoreTab';
import CharacterSheetCombatTab from '@/components/characters/CharacterSheetCombatTab';
import CharacterSheetSpellsTab from '@/components/characters/CharacterSheetSpellsTab';
import CharacterSheetInventoryTab from '@/components/characters/CharacterSheetInventoryTab';
import CharacterSheetTraitsTab from '@/components/characters/CharacterSheetTraitsTab';
import CharacterSheetRoleplayTab from '@/components/characters/CharacterSheetRoleplayTab';
import {
  DND_CLASSES,
  DND_RACES,
  clamp,
  formatModifier,
  getInitials,
  getProficiencyBonusByLevel,
  isValidHttpUrl,
  normalizeSheetData,
  sanitizeSheetDataForApi,
} from '@/lib/dnd';
import type {
  CharacterResponse,
  CharacterSheetData,
  UpdateCharacterRequest,
} from '@/types/api';

type SheetTab =
  | 'core'
  | 'combat'
  | 'spells'
  | 'inventory'
  | 'traits'
  | 'roleplay';

const SHEET_TABS: { id: SheetTab; label: string }[] = [
  { id: 'core', label: 'Principal' },
  { id: 'combat', label: 'Combate' },
  { id: 'spells', label: 'Magias' },
  { id: 'inventory', label: 'Inventário' },
  { id: 'traits', label: 'Características' },
  { id: 'roleplay', label: 'Roleplay & Diário' },
];

export default function CharacterDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  const characterId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [character, setCharacter] = useState<CharacterResponse | null>(null);
  const [sheet, setSheet] = useState<CharacterSheetData | null>(null);
  const [activeTab, setActiveTab] = useState<SheetTab>('core');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<{
    message: string;
    status?: number;
  } | null>(null);

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Modal de edição de identidade
  const [isEditIdentityOpen, setIsEditIdentityOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRace, setEditRace] = useState('');
  const [editClass, setEditClass] = useState('');
  const [editSubclass, setEditSubclass] = useState('');
  const [editLevel, setEditLevel] = useState(1);
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [editIsPublic, setEditIsPublic] = useState(false);

  // Modal de exclusão
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canEdit = Boolean(
    user && character && (character.user_id === user.id || isAdmin)
  );

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    const fetchCharacter = async () => {
      await Promise.resolve();
      if (!active) return;

      if (!characterId || !isAuthenticated) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await lorekeeperApi.getCharacterById(characterId);
        if (active) {
          setCharacter(data);
          setSheet(normalizeSheetData(data.sheet_data, data.level));
          setIsDirty(false);
        }
      } catch (err) {
        if (active) {
          setCharacter(null);
          setSheet(null);
          setLoadError({
            message:
              err instanceof Error
                ? err.message
                : 'Não foi possível carregar a ficha do personagem.',
            status: err instanceof ApiError ? err.status : undefined,
          });
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void fetchCharacter();

    return () => {
      active = false;
    };
  }, [authLoading, characterId, isAuthenticated]);

  const handleSheetChange = useCallback(
    (updater: (prev: CharacterSheetData) => CharacterSheetData) => {
      setSheet((prev) => {
        if (!prev) return prev;
        return updater(prev);
      });
      setIsDirty(true);
      setSaveFeedback(null);
    },
    []
  );

  const handleSaveSheet = async () => {
    if (!character || !sheet || !canEdit) return;
    setIsSaving(true);
    setSaveFeedback(null);

    if (
      sheet.organization_symbol_url &&
      sheet.organization_symbol_url.trim() &&
      (!isValidHttpUrl(sheet.organization_symbol_url) ||
        sheet.organization_symbol_url.trim().length > 500)
    ) {
      setSaveFeedback({
        type: 'error',
        message:
          'A URL do brasão da organização deve ser um link http/https válido de até 500 caracteres.',
      });
      setIsSaving(false);
      return;
    }

    try {
      const payload: UpdateCharacterRequest = {
        sheet_data: sanitizeSheetDataForApi(sheet),
      };
      const updated = await lorekeeperApi.updateCharacter(
        character.id,
        payload
      );
      setCharacter(updated);
      setSheet(normalizeSheetData(updated.sheet_data, updated.level));
      setIsDirty(false);
      setSaveFeedback({
        type: 'success',
        message: 'Ficha selada e salva com sucesso.',
      });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Falha ao salvar alterações na ficha.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const openIdentityModal = () => {
    if (!character) return;
    setEditName(character.name);
    setEditRace(character.race || '');
    setEditClass(character.class || '');
    setEditSubclass(character.subclass || '');
    setEditLevel(character.level || 1);
    setEditAvatarUrl(character.avatar_url || '');
    setEditIsPublic(character.is_public);
    setIsEditIdentityOpen(true);
  };

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!character || !canEdit) return;

    const trimmedName = editName.trim();
    if (!trimmedName) {
      setSaveFeedback({
        type: 'error',
        message: 'O nome do personagem não pode ficar vazio.',
      });
      return;
    }

    const trimmedAvatar = editAvatarUrl.trim();
    if (
      trimmedAvatar &&
      (!isValidHttpUrl(trimmedAvatar) || trimmedAvatar.length > 500)
    ) {
      setSaveFeedback({
        type: 'error',
        message:
          'A URL do retrato deve ser um link http/https válido de até 500 caracteres.',
      });
      return;
    }

    setIsSaving(true);
    setSaveFeedback(null);

    try {
      const safeLevel = clamp(Math.floor(editLevel || 1), 1, 20);
      const nextSheet = sheet
        ? sanitizeSheetDataForApi({
            ...sheet,
            proficiency_bonus:
              safeLevel !== character.level
                ? getProficiencyBonusByLevel(safeLevel)
                : sheet.proficiency_bonus,
          })
        : undefined;

      const payload: UpdateCharacterRequest = {
        name: trimmedName.slice(0, 255),
        race: editRace.trim().slice(0, 100),
        class: editClass.trim().slice(0, 100),
        subclass: editSubclass.trim().slice(0, 100),
        level: safeLevel,
        is_public: editIsPublic,
        ...(trimmedAvatar ? { avatar_url: trimmedAvatar } : { avatar_url: '' }),
        ...(nextSheet ? { sheet_data: nextSheet } : {}),
      };

      const updated = await lorekeeperApi.updateCharacter(
        character.id,
        payload
      );
      setCharacter(updated);
      setSheet(normalizeSheetData(updated.sheet_data, updated.level));
      setIsDirty(false);
      setIsEditIdentityOpen(false);
      setSaveFeedback({
        type: 'success',
        message: 'Identidade do personagem atualizada.',
      });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Erro ao atualizar identidade do personagem.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCharacter = async () => {
    if (!character || !canEdit) return;
    setIsDeleting(true);
    try {
      await lorekeeperApi.deleteCharacter(character.id);
      router.push('/characters');
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Erro ao excluir personagem.',
      });
      setIsDeleteModalOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const adjustHp = (delta: number) => {
    if (!canEdit || !sheet) return;
    const maxHp = Math.max(1, sheet.max_hp ?? 1);
    const current = sheet.current_hp ?? 0;
    const next = clamp(current + delta, 0, maxHp);
    handleSheetChange((prev) => ({ ...prev, current_hp: next }));
  };

  const maxHp = Math.max(1, sheet?.max_hp ?? 1);
  const currentHp = clamp(sheet?.current_hp ?? 0, 0, maxHp);
  const hpPercent = Math.round((currentHp / maxHp) * 100);
  const hpBarColor =
    hpPercent > 50
      ? 'bg-emerald-500'
      : hpPercent > 25
        ? 'bg-amber-500'
        : 'bg-red-600';

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] bg-[radial-gradient(ellipse_at_top,rgba(200,170,110,0.08),transparent_55%)] pb-24 text-[#e4e4e7]">
      {/* Cabeçalho Sticky */}
      <header className="sticky top-0 z-20 border-b border-[#c8aa6e]/30 bg-[#09090b]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <Link
              href="/characters"
              className="inline-flex items-center gap-1.5 rounded border border-[#c8aa6e]/40 bg-[#121216] px-3 py-1.5 font-serif text-xs uppercase tracking-widest text-[#c8aa6e] transition hover:border-[#c8aa6e] hover:bg-[#c8aa6e]/10"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              Fichas
            </Link>
            {character && (
              <span className="hidden sm:inline font-serif text-sm font-bold tracking-wide text-[#e4e4e7]">
                {character.name}
              </span>
            )}
          </div>

          {character && canEdit && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openIdentityModal}
                className="rounded border border-[#c8aa6e]/40 bg-[#121216] px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e] transition hover:border-[#c8aa6e] hover:bg-[#c8aa6e]/10"
              >
                Identidade
              </button>
              <button
                type="button"
                disabled={isSaving || !isDirty}
                onClick={() => void handleSaveSheet()}
                className={`rounded px-3.5 py-1.5 font-serif text-[11px] font-bold uppercase tracking-widest transition ${
                  isDirty
                    ? 'bg-[#c8aa6e] text-[#09090b] shadow-[0_0_18px_rgba(200,170,110,0.35)] hover:bg-[#c8aa6e]/90'
                    : 'border border-[#c8aa6e]/25 bg-[#121216] text-[#e4e4e7]/40'
                }`}
              >
                {isSaving
                  ? 'Salvando...'
                  : isDirty
                    ? 'Salvar Ficha'
                    : 'Salvo'}
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 space-y-6">
        {authLoading || isLoading ? (
          <div className="space-y-4">
            <div className="h-52 animate-pulse rounded-lg border border-[#c8aa6e]/20 bg-[#121216]" />
            <div className="h-96 animate-pulse rounded-lg border border-[#c8aa6e]/20 bg-[#121216]" />
          </div>
        ) : !isAuthenticated ? (
          <section className="mx-auto max-w-md rounded-lg border border-[#c8aa6e]/35 bg-[#121216] p-8 text-center">
            <h2 className="font-serif text-xl font-bold text-[#c8aa6e]">
              Acesso Autenticado Necessário
            </h2>
            <p className="mt-2 text-sm text-[#e4e4e7]/70">
              Entre na sua conta para visualizar fichas de personagem.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/login"
                className="rounded bg-[#c8aa6e] px-5 py-2.5 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b]"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="rounded border border-[#c8aa6e]/40 px-5 py-2.5 font-serif text-xs uppercase tracking-widest text-[#c8aa6e]"
              >
                Criar Conta
              </Link>
            </div>
          </section>
        ) : loadError || !character || !sheet ? (
          <section className="mx-auto max-w-md rounded-lg border border-red-500/35 bg-[#121216] p-8 text-center">
            <span className="block font-serif text-[10px] uppercase tracking-[0.28em] text-red-400">
              {loadError?.status === 403
                ? 'Acesso Restrito (403)'
                : loadError?.status === 404
                  ? 'Registro Não Encontrado (404)'
                  : 'Erro ao Carregar'}
            </span>
            <h2 className="mt-1.5 font-serif text-xl font-bold text-[#e4e4e7]">
              {loadError?.status === 403
                ? 'Esta Ficha é Privada'
                : 'Ficha Indisponível'}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#e4e4e7]/70">
              {loadError?.message ||
                'Não foi possível localizar os dados deste personagem.'}
            </p>
            <Link
              href="/characters"
              className="mt-6 inline-block rounded bg-[#c8aa6e] px-5 py-2.5 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b]"
            >
              Voltar às Fichas
            </Link>
          </section>
        ) : (
          <>
            {/* Feedback de Salvamento */}
            {saveFeedback && (
              <div
                role="status"
                className={`flex items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-xs ${
                  saveFeedback.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300'
                    : 'border-red-500/40 bg-red-950/35 text-red-300'
                }`}
              >
                <span>{saveFeedback.message}</span>
                <button
                  type="button"
                  onClick={() => setSaveFeedback(null)}
                  className="opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Banner Hero do Personagem */}
            <section className="relative overflow-hidden rounded-xl border border-[#c8aa6e]/40 bg-[#121216] p-5 sm:p-6 shadow-[0_0_40px_rgba(0,0,0,0.65)]">
              <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#c8aa6e]/8 blur-3xl" />

              <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                {/* Identidade & Retrato */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-[#c8aa6e]/70 bg-[#09090b] shadow-[0_0_25px_rgba(200,170,110,0.2)]">
                    {character.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={character.avatar_url}
                        alt={character.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-2xl font-bold text-[#c8aa6e]">
                        {getInitials(character.name)}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#c8aa6e]/60 bg-[#c8aa6e]/15 px-2.5 py-0.5 font-serif text-xs font-bold text-[#c8aa6e]">
                        Nível {character.level}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${
                          character.is_public
                            ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                            : 'border-[#c8aa6e]/25 bg-[#09090b] text-[#e4e4e7]/65'
                        }`}
                      >
                        {character.is_public ? 'Pública' : 'Privada'}
                      </span>
                      {!canEdit && (
                        <span className="rounded-full border border-sky-500/40 bg-sky-950/35 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-sky-300">
                          Somente Leitura
                        </span>
                      )}
                    </div>

                    <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold tracking-wide text-[#e4e4e7]">
                      {character.name}
                    </h1>

                    <p className="mt-0.5 text-xs sm:text-sm text-[#e4e4e7]/75">
                      {[
                        character.race,
                        character.class
                          ? `${character.class}${
                              character.subclass
                                ? ` · ${character.subclass}`
                                : ''
                            }`
                          : '',
                        sheet.background,
                      ]
                        .filter(Boolean)
                        .join(' • ') || 'Aventureiro de Lamúria'}
                    </p>
                  </div>
                </div>

                {/* Inspiração & Ações Rápidas */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() =>
                      handleSheetChange((prev) => ({
                        ...prev,
                        inspiration: !prev.inspiration,
                      }))
                    }
                    className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 font-serif text-xs uppercase tracking-wider transition ${
                      sheet.inspiration
                        ? 'border-[#c8aa6e] bg-[#c8aa6e]/20 text-[#c8aa6e] shadow-[0_0_16px_rgba(200,170,110,0.3)]'
                        : 'border-[#c8aa6e]/25 bg-[#09090b] text-[#e4e4e7]/55 hover:border-[#c8aa6e]/60'
                    }`}
                  >
                    <span className="text-base leading-none">
                      {sheet.inspiration ? '✦' : '✧'}
                    </span>
                    Inspiração
                  </button>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setIsDeleteModalOpen(true)}
                      className="rounded-md border border-red-500/30 bg-[#09090b] px-3 py-2 text-xs text-red-400/80 transition hover:border-red-500/60 hover:bg-red-950/35 hover:text-red-300"
                    >
                      Excluir
                    </button>
                  )}
                </div>
              </div>

              {/* Faixa de Vitalidade & Combate */}
              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#c8aa6e]/20 pt-5 lg:grid-cols-12">
                {/* Barra de Pontos de Vida */}
                <div className="lg:col-span-5 rounded-lg border border-[#c8aa6e]/30 bg-[#09090b] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-xs uppercase tracking-wider text-[#c8aa6e]">
                      Pontos de Vida
                    </span>
                    <div className="flex items-center gap-1.5 text-xs">
                      <input
                        type="number"
                        min={0}
                        disabled={!canEdit}
                        value={sheet.current_hp ?? 0}
                        onChange={(e) =>
                          handleSheetChange((p) => ({
                            ...p,
                            current_hp: Math.max(
                              0,
                              Number(e.target.value) || 0
                            ),
                          }))
                        }
                        aria-label="PV Atual"
                        className="w-14 rounded border border-[#c8aa6e]/30 bg-[#121216] py-0.5 text-center font-serif text-sm font-bold text-emerald-300"
                      />
                      <span className="text-[#e4e4e7]/40">/</span>
                      <input
                        type="number"
                        min={1}
                        disabled={!canEdit}
                        value={sheet.max_hp ?? 10}
                        onChange={(e) =>
                          handleSheetChange((p) => ({
                            ...p,
                            max_hp: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        aria-label="PV Máximo"
                        className="w-14 rounded border border-[#c8aa6e]/30 bg-[#121216] py-0.5 text-center font-serif text-sm font-bold text-[#e4e4e7]"
                      />
                      <span className="ml-1 text-[10px] uppercase text-sky-300/80">
                        Temp
                      </span>
                      <input
                        type="number"
                        min={0}
                        disabled={!canEdit}
                        value={sheet.temp_hp ?? 0}
                        onChange={(e) =>
                          handleSheetChange((p) => ({
                            ...p,
                            temp_hp: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        aria-label="PV Temporário"
                        className="w-12 rounded border border-sky-500/35 bg-[#121216] py-0.5 text-center font-serif text-xs font-bold text-sky-300"
                      />
                    </div>
                  </div>

                  {/* Barra visual */}
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1a1a22]">
                    <div
                      className={`h-full transition-all duration-300 ${hpBarColor}`}
                      style={{ width: `${hpPercent}%` }}
                    />
                  </div>

                  {canEdit && (
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex gap-1.5">
                        {[-5, -1, 1, 5].map((delta) => (
                          <button
                            key={delta}
                            type="button"
                            onClick={() => adjustHp(delta)}
                            className={`rounded border px-2 py-0.5 text-[11px] font-semibold transition ${
                              delta < 0
                                ? 'border-red-500/35 bg-red-950/30 text-red-300 hover:bg-red-950/60'
                                : 'border-emerald-500/35 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-950/60'
                            }`}
                          >
                            {delta > 0 ? `+${delta}` : delta}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleSheetChange((p) => ({
                            ...p,
                            current_hp: Math.max(1, p.max_hp ?? 1),
                          }))
                        }
                        className="text-[11px] text-[#c8aa6e]/80 hover:text-[#c8aa6e]"
                      >
                        Curar Total
                      </button>
                    </div>
                  )}
                </div>

                {/* 4 Medalhões de Combate: CA, Iniciativa, Deslocamento, Proficiência */}
                <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-lg border border-[#c8aa6e]/35 bg-[#09090b] p-3 text-center">
                    <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
                      CA
                    </span>
                    <input
                      type="number"
                      min={1}
                      disabled={!canEdit}
                      value={sheet.armor_class ?? 10}
                      onChange={(e) =>
                        handleSheetChange((p) => ({
                          ...p,
                          armor_class: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      className="mt-1 w-full bg-transparent text-center font-serif text-xl font-bold text-[#c8aa6e] focus:outline-none"
                    />
                  </div>

                  <div className="rounded-lg border border-[#c8aa6e]/35 bg-[#09090b] p-3 text-center">
                    <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
                      Iniciativa
                    </span>
                    <div className="mt-1 flex items-center justify-center">
                      <span className="font-serif text-sm font-bold text-[#e4e4e7]">
                        {(sheet.initiative_bonus ?? 0) >= 0 ? '+' : ''}
                      </span>
                      <input
                        type="number"
                        disabled={!canEdit}
                        value={sheet.initiative_bonus ?? 0}
                        onChange={(e) =>
                          handleSheetChange((p) => ({
                            ...p,
                            initiative_bonus: Number(e.target.value) || 0,
                          }))
                        }
                        className="w-10 bg-transparent text-center font-serif text-xl font-bold text-[#e4e4e7] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#c8aa6e]/35 bg-[#09090b] p-3 text-center">
                    <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
                      Desloc.
                    </span>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={sheet.speed ?? '30 ft.'}
                      onChange={(e) =>
                        handleSheetChange((p) => ({
                          ...p,
                          speed: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full bg-transparent text-center font-serif text-base font-bold text-[#e4e4e7] focus:outline-none"
                    />
                  </div>

                  <div className="rounded-lg border border-[#c8aa6e]/35 bg-[#09090b] p-3 text-center">
                    <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/55">
                      Prof.
                    </span>
                    <div className="mt-1 font-serif text-xl font-bold text-[#c8aa6e]">
                      {canEdit ? (
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={sheet.proficiency_bonus ?? 2}
                          onChange={(e) =>
                            handleSheetChange((p) => ({
                              ...p,
                              proficiency_bonus: clamp(
                                Number(e.target.value) || 2,
                                1,
                                10
                              ),
                            }))
                          }
                          className="w-full bg-transparent text-center font-serif text-xl font-bold text-[#c8aa6e] focus:outline-none"
                        />
                      ) : (
                        formatModifier(sheet.proficiency_bonus ?? 2)
                      )}
                    </div>
                  </div>
                </div>

                {/* Exaustão (0..6) */}
                <div className="lg:col-span-2 flex flex-col justify-center rounded-lg border border-[#c8aa6e]/30 bg-[#09090b] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-[10px] uppercase tracking-wider text-[#c8aa6e]">
                      Exaustão
                    </span>
                    <span className="text-xs font-bold text-[#e4e4e7]">
                      {sheet.exhaustion ?? 0}/6
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-6 gap-1">
                    {[1, 2, 3, 4, 5, 6].map((lv) => {
                      const active = (sheet.exhaustion ?? 0) >= lv;
                      return (
                        <button
                          key={lv}
                          type="button"
                          disabled={!canEdit}
                          onClick={() =>
                            handleSheetChange((p) => ({
                              ...p,
                              exhaustion: p.exhaustion === lv ? lv - 1 : lv,
                            }))
                          }
                          title={`Exaustão nível ${lv}`}
                          className={`h-6 rounded-sm border text-[10px] font-bold transition ${
                            active
                              ? 'border-amber-400 bg-amber-600/80 text-[#09090b]'
                              : 'border-[#c8aa6e]/25 bg-[#121216] text-[#e4e4e7]/40 hover:border-[#c8aa6e]'
                          }`}
                        >
                          {lv}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Navegação de Abas da Ficha */}
            <nav
              aria-label="Seções da ficha"
              className="flex gap-2 overflow-x-auto pb-1"
            >
              {SHEET_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`whitespace-nowrap rounded-md border px-4 py-2 font-serif text-xs uppercase tracking-wider transition ${
                      isActive
                        ? 'border-[#c8aa6e] bg-[#c8aa6e] font-bold text-[#09090b] shadow-[0_0_16px_rgba(200,170,110,0.25)]'
                        : 'border-[#c8aa6e]/30 bg-[#121216] text-[#e4e4e7]/75 hover:border-[#c8aa6e] hover:text-[#c8aa6e]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Conteúdo da Aba Ativa */}
            {activeTab === 'core' && (
              <CharacterSheetCoreTab
                sheet={sheet}
                onChange={handleSheetChange}
                canEdit={canEdit}
              />
            )}
            {activeTab === 'combat' && (
              <CharacterSheetCombatTab
                sheet={sheet}
                onChange={handleSheetChange}
                canEdit={canEdit}
              />
            )}
            {activeTab === 'spells' && (
              <CharacterSheetSpellsTab
                sheet={sheet}
                onChange={handleSheetChange}
                canEdit={canEdit}
              />
            )}
            {activeTab === 'inventory' && (
              <CharacterSheetInventoryTab
                sheet={sheet}
                onChange={handleSheetChange}
                canEdit={canEdit}
              />
            )}
            {activeTab === 'traits' && (
              <CharacterSheetTraitsTab
                sheet={sheet}
                onChange={handleSheetChange}
                canEdit={canEdit}
              />
            )}
            {activeTab === 'roleplay' && (
              <CharacterSheetRoleplayTab
                sheet={sheet}
                onChange={handleSheetChange}
                canEdit={canEdit}
              />
            )}
          </>
        )}
      </main>

      {/* Barra Flutuante de Alterações Não Salvas */}
      {isDirty && canEdit && (
        <div className="fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-lg border border-[#c8aa6e] bg-[#121216]/95 px-4 py-3 shadow-[0_0_30px_rgba(0,0,0,0.9)] backdrop-blur-md">
          <span className="text-xs text-[#e4e4e7]">
            Você tem alterações não salvas.
          </span>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSaveSheet()}
            className="shrink-0 rounded bg-[#c8aa6e] px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] transition hover:bg-[#c8aa6e]/90 disabled:opacity-50"
          >
            {isSaving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      )}

      {/* Modal de Edição de Identidade */}
      {isEditIdentityOpen && character && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-xl border-t border-[#c8aa6e]/50 bg-[#09090b] p-5 shadow-2xl sm:rounded-lg sm:border">
            <div className="mb-4 flex items-center justify-between border-b border-[#c8aa6e]/20 pb-3">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#c8aa6e]">
                  Editar Personagem
                </span>
                <h2 className="font-serif text-lg font-bold text-[#e4e4e7]">
                  Identidade &amp; Retrato
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsEditIdentityOpen(false)}
                className="text-sm text-[#e4e4e7]/60 hover:text-[#e4e4e7]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveIdentity} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div className="sm:col-span-3">
                  <label className="mb-1 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]">
                    Nome *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={255}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded border border-[#c8aa6e]/35 bg-[#121216] px-3 py-2 text-sm text-[#e4e4e7]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]">
                    Nível
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editLevel}
                    onChange={(e) =>
                      setEditLevel(clamp(Number(e.target.value) || 1, 1, 20))
                    }
                    className="w-full rounded border border-[#c8aa6e]/35 bg-[#121216] px-3 py-2 text-center font-serif text-sm font-bold text-[#c8aa6e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                    Raça
                  </label>
                  <input
                    list="edit-races"
                    type="text"
                    maxLength={100}
                    value={editRace}
                    onChange={(e) => setEditRace(e.target.value)}
                    className="w-full rounded border border-[#c8aa6e]/35 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                  />
                  <datalist id="edit-races">
                    {DND_RACES.map((r) => (
                      <option key={r} value={r} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                    Classe
                  </label>
                  <input
                    list="edit-classes"
                    type="text"
                    maxLength={100}
                    value={editClass}
                    onChange={(e) => setEditClass(e.target.value)}
                    className="w-full rounded border border-[#c8aa6e]/35 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                  />
                  <datalist id="edit-classes">
                    {DND_CLASSES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                    Subclasse
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={editSubclass}
                    onChange={(e) => setEditSubclass(e.target.value)}
                    className="w-full rounded border border-[#c8aa6e]/35 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
                  />
                </div>
              </div>

              <ImageUploader
                value={editAvatarUrl}
                onChange={setEditAvatarUrl}
                label="Retrato do Personagem"
              />
              <input
                type="url"
                maxLength={500}
                placeholder="https://..."
                value={editAvatarUrl}
                onChange={(e) => setEditAvatarUrl(e.target.value)}
                className="w-full rounded border border-[#c8aa6e]/25 bg-[#121216] px-3 py-2 text-xs text-[#e4e4e7]"
              />

              <label className="flex items-center justify-between rounded border border-[#c8aa6e]/25 bg-[#121216] px-3.5 py-2.5 text-xs">
                <span className="font-serif uppercase tracking-wider text-[#c8aa6e]">
                  Ficha Pública
                </span>
                <input
                  type="checkbox"
                  checked={editIsPublic}
                  onChange={(e) => setEditIsPublic(e.target.checked)}
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditIdentityOpen(false)}
                  className="rounded border border-[#c8aa6e]/35 px-4 py-2 text-xs text-[#e4e4e7]/75"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded bg-[#c8aa6e] px-5 py-2 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] disabled:opacity-50"
                >
                  {isSaving ? 'Salvando...' : 'Salvar Identidade'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {isDeleteModalOpen && character && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-lg border border-red-500/40 bg-[#121216] p-6 shadow-2xl">
            <span className="block font-serif text-[10px] uppercase tracking-[0.25em] text-red-400">
              Ação Irreversível
            </span>
            <h3 className="mt-1 font-serif text-lg font-bold text-[#e4e4e7]">
              Excluir {character.name}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#e4e4e7]/70">
              Esta ação removerá permanentemente a ficha e todos os dados
              associados.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setIsDeleteModalOpen(false)}
                className="rounded border border-[#c8aa6e]/35 px-4 py-2 text-xs text-[#e4e4e7]/80"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleDeleteCharacter()}
                className="rounded bg-red-700 px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider text-white hover:bg-red-600 disabled:opacity-50"
              >
                {isDeleting ? 'Excluindo...' : 'Confirmar Exclusão'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
