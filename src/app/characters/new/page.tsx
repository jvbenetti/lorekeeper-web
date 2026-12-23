'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { lorekeeperApi } from '@/lib/api';
import ImageUploader from '@/components/ImageUploader';
import {
  ABILITIES_META,
  DND_ALIGNMENTS,
  DND_CLASSES,
  DND_RACES,
  clamp,
  createDefaultAttributes,
  formatModifier,
  getAbilityModifier,
  getInitials,
  getProficiencyBonusByLevel,
  isValidHttpUrl,
  normalizeSheetData,
  sanitizeSheetDataForApi,
} from '@/lib/dnd';
import type { AbilityScores, CreateCharacterRequest } from '@/types/api';

const STANDARD_ARRAY: AbilityScores = {
  STR: 15,
  DEX: 14,
  CON: 13,
  INT: 12,
  WIS: 10,
  CHA: 8,
};

export default function NewCharacterPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  // Identidade base
  const [name, setName] = useState('');
  const [race, setRace] = useState('');
  const [charClass, setCharClass] = useState('');
  const [subclass, setSubclass] = useState('');
  const [level, setLevel] = useState(1);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  // Modo de inicialização da ficha
  const [customizeSheet, setCustomizeSheet] = useState(false);
  const [attributes, setAttributes] = useState<AbilityScores>(
    createDefaultAttributes
  );
  const [maxHp, setMaxHp] = useState(12);
  const [armorClass, setArmorClass] = useState(12);
  const [speed, setSpeed] = useState('30 ft.');
  const [hitDieType, setHitDieType] = useState('d8');
  const [background, setBackground] = useState('');
  const [alignment, setAlignment] = useState('');
  const [backstory, setBackstory] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const profBonus = getProficiencyBonusByLevel(level);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('O nome do personagem é obrigatório.');
      return;
    }
    if (trimmedName.length > 255) {
      setError('O nome pode ter no máximo 255 caracteres.');
      return;
    }

    const trimmedAvatar = avatarUrl.trim();
    if (trimmedAvatar) {
      if (trimmedAvatar.length > 500 || !isValidHttpUrl(trimmedAvatar)) {
        setError(
          'A URL do retrato deve ser um link http/https válido de até 500 caracteres.'
        );
        return;
      }
    }

    const safeLevel = clamp(Math.floor(level || 1), 1, 20);

    const payload: CreateCharacterRequest = {
      name: trimmedName,
      level: safeLevel,
      is_public: isPublic,
    };

    if (charClass.trim()) payload.class = charClass.trim().slice(0, 100);
    if (subclass.trim()) payload.subclass = subclass.trim().slice(0, 100);
    if (race.trim()) payload.race = race.trim().slice(0, 100);
    if (trimmedAvatar) payload.avatar_url = trimmedAvatar;

    if (customizeSheet) {
      const baseSheet = normalizeSheetData(
        {
          player_name: user?.name || undefined,
          background: background.trim() || undefined,
          alignment: alignment.trim() || undefined,
          backstory: backstory.trim() || undefined,
          attributes,
          armor_class: clamp(armorClass, 1, 50),
          initiative_bonus: getAbilityModifier(attributes.DEX),
          speed: speed.trim() || '30 ft.',
          proficiency_bonus: profBonus,
          max_hp: Math.max(1, maxHp),
          current_hp: Math.max(1, maxHp),
          temp_hp: 0,
          hit_dice_total: safeLevel,
          hit_dice_used: 0,
          hit_die_type: hitDieType.trim() || 'd8',
          passive_perception: 10 + getAbilityModifier(attributes.WIS),
          passive_investigation: 10 + getAbilityModifier(attributes.INT),
          passive_insight: 10 + getAbilityModifier(attributes.WIS),
        },
        safeLevel
      );
      payload.sheet_data = sanitizeSheetDataForApi(baseSheet);
    }

    setIsSubmitting(true);
    try {
      const created = await lorekeeperApi.createCharacter(payload);
      router.push(`/characters/${created.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar o personagem.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] bg-[radial-gradient(ellipse_at_top,rgba(200,170,110,0.09),transparent_55%)] text-[#e4e4e7]">
      {/* Cabeçalho */}
      <header className="sticky top-0 z-20 border-b border-[#c8aa6e]/30 bg-[#09090b]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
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

          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
              Forja de Personagem
            </span>
            <h1 className="font-serif text-base sm:text-lg font-bold tracking-wider text-[#e4e4e7]">
              NOVO <span className="text-[#c8aa6e]">AVENTUREIRO</span>
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {authLoading ? (
          <div className="h-96 animate-pulse rounded-lg border border-[#c8aa6e]/20 bg-[#121216]" />
        ) : !isAuthenticated ? (
          <section className="mx-auto max-w-md rounded-lg border border-[#c8aa6e]/35 bg-[#121216] p-8 text-center">
            <h2 className="font-serif text-xl font-bold text-[#c8aa6e]">
              Autenticação Necessária
            </h2>
            <p className="mt-2 text-sm text-[#e4e4e7]/70">
              Faça login para criar e salvar uma ficha de personagem.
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
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Prévia Ao Vivo do Card */}
            <aside className="lg:col-span-4">
              <div className="lg:sticky lg:top-24 space-y-4">
                <div className="overflow-hidden rounded-lg border border-[#c8aa6e]/45 bg-[#121216] shadow-[0_0_35px_rgba(0,0,0,0.65)]">
                  <div className="relative h-56 w-full bg-[#09090b]">
                    {avatarUrl.trim() && isValidHttpUrl(avatarUrl) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl.trim()}
                        alt={name || 'Prévia do personagem'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(200,170,110,0.18),#09090b_70%)]">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#c8aa6e]/55 bg-[#121216] font-serif text-3xl font-bold text-[#c8aa6e]">
                          {getInitials(name || 'Novo Herói')}
                        </div>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/25 to-transparent" />

                    <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full border border-[#c8aa6e]/60 bg-[#09090b]/85 px-3 py-1">
                      <span className="font-serif text-[10px] uppercase tracking-widest text-[#c8aa6e]/80">
                        Nv.
                      </span>
                      <span className="font-serif text-sm font-bold text-[#c8aa6e]">
                        {level}
                      </span>
                    </div>

                    <span
                      className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${
                        isPublic
                          ? 'border-emerald-500/40 bg-emerald-950/75 text-emerald-300'
                          : 'border-[#c8aa6e]/30 bg-[#09090b]/80 text-[#e4e4e7]/70'
                      }`}
                    >
                      {isPublic ? 'Pública' : 'Privada'}
                    </span>
                  </div>

                  <div className="p-5 pt-3">
                    <span className="block text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]/80">
                      Prévia do Grimório
                    </span>
                    <h2 className="mt-1 font-serif text-xl font-bold text-[#e4e4e7]">
                      {name.trim() || 'Aventureiro Sem Nome'}
                    </h2>
                    <p className="mt-1 text-xs text-[#e4e4e7]/70">
                      {[
                        race.trim() || 'Raça indefinida',
                        charClass.trim()
                          ? `${charClass.trim()}${
                              subclass.trim() ? ` (${subclass.trim()})` : ''
                            }`
                          : 'Classe indefinida',
                      ].join(' • ')}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#c8aa6e]/20 pt-4 text-center">
                      <div className="rounded border border-[#c8aa6e]/25 bg-[#09090b] p-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/50">
                          Prof.
                        </span>
                        <span className="font-serif text-base font-bold text-[#c8aa6e]">
                          +{profBonus}
                        </span>
                      </div>
                      <div className="rounded border border-[#c8aa6e]/25 bg-[#09090b] p-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/50">
                          CA
                        </span>
                        <span className="font-serif text-base font-bold text-[#e4e4e7]">
                          {customizeSheet ? armorClass : 10}
                        </span>
                      </div>
                      <div className="rounded border border-[#c8aa6e]/25 bg-[#09090b] p-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#e4e4e7]/50">
                          PV
                        </span>
                        <span className="font-serif text-base font-bold text-emerald-400">
                          {customizeSheet ? maxHp : 10}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="rounded-md border border-[#c8aa6e]/20 bg-[#121216]/70 p-3.5 text-xs leading-relaxed text-[#e4e4e7]/65">
                  Após criar o personagem, você poderá editar todas as 18
                  perícias, ataques, grimório de magias, inventário,
                  companheiros e diário de sessão na ficha interativa.
                </p>
              </div>
            </aside>

            {/* Formulário Principal */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-8 space-y-6"
              noValidate
            >
              {/* Bloco 1: Identidade & Retrato */}
              <section className="rounded-lg border border-[#c8aa6e]/35 bg-[#121216] p-5 sm:p-7 space-y-5 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                <div className="border-b border-[#c8aa6e]/20 pb-3">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
                    Etapa I
                  </span>
                  <h2 className="font-serif text-lg font-bold text-[#e4e4e7]">
                    Identidade do Personagem
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="char-name"
                      className="mb-1.5 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]"
                    >
                      Nome do Personagem *
                    </label>
                    <input
                      id="char-name"
                      type="text"
                      required
                      maxLength={255}
                      placeholder="Ex: Astor, Kaelen Vance, Lyra..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="char-level"
                      className="mb-1.5 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]"
                    >
                      Nível (1–20)
                    </label>
                    <div className="flex items-center rounded border border-[#c8aa6e]/35 bg-[#09090b]">
                      <button
                        type="button"
                        onClick={() => setLevel((l) => clamp(l - 1, 1, 20))}
                        className="px-3 py-2.5 text-sm font-bold text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
                      >
                        −
                      </button>
                      <input
                        id="char-level"
                        type="number"
                        min={1}
                        max={20}
                        value={level}
                        onChange={(e) =>
                          setLevel(clamp(Number(e.target.value) || 1, 1, 20))
                        }
                        className="w-full bg-transparent text-center font-serif text-sm font-bold text-[#e4e4e7] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setLevel((l) => clamp(l + 1, 1, 20))}
                        className="px-3 py-2.5 text-sm font-bold text-[#c8aa6e] hover:bg-[#c8aa6e]/10"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="char-race"
                      className="mb-1.5 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]"
                    >
                      Raça
                    </label>
                    <input
                      id="char-race"
                      list="dnd-races-list"
                      type="text"
                      maxLength={100}
                      placeholder="Ex: Humano, Elfo..."
                      value={race}
                      onChange={(e) => setRace(e.target.value)}
                      className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                    />
                    <datalist id="dnd-races-list">
                      {DND_RACES.map((r) => (
                        <option key={r} value={r} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor="char-class"
                      className="mb-1.5 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]"
                    >
                      Classe
                    </label>
                    <input
                      id="char-class"
                      list="dnd-classes-list"
                      type="text"
                      maxLength={100}
                      placeholder="Ex: Guerreiro, Bruxo..."
                      value={charClass}
                      onChange={(e) => setCharClass(e.target.value)}
                      className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                    />
                    <datalist id="dnd-classes-list">
                      {DND_CLASSES.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor="char-subclass"
                      className="mb-1.5 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]"
                    >
                      Subclasse
                    </label>
                    <input
                      id="char-subclass"
                      type="text"
                      maxLength={100}
                      placeholder="Ex: Lâmina Maldita..."
                      value={subclass}
                      onChange={(e) => setSubclass(e.target.value)}
                      className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Upload ou URL do Avatar */}
                <div className="space-y-3 pt-1">
                  <ImageUploader
                    value={avatarUrl}
                    onChange={setAvatarUrl}
                    label="Retrato do Personagem (Upload ou Câmera)"
                  />
                  <div>
                    <label
                      htmlFor="char-avatar-url"
                      className="mb-1 block text-[11px] text-[#e4e4e7]/60"
                    >
                      Ou cole uma URL direta de imagem (http/https, opcional)
                    </label>
                    <input
                      id="char-avatar-url"
                      type="url"
                      maxLength={500}
                      placeholder="https://..."
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      className="w-full rounded border border-[#c8aa6e]/25 bg-[#09090b] px-3 py-2 text-xs text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Toggle Ficha Pública */}
                <div className="flex items-center justify-between gap-4 rounded-md border border-[#c8aa6e]/25 bg-[#09090b] px-4 py-3">
                  <div>
                    <p className="font-serif text-xs font-semibold uppercase tracking-wider text-[#c8aa6e]">
                      Ficha Pública
                    </p>
                    <p className="text-xs text-[#e4e4e7]/60">
                      Permite que outros jogadores autenticados visualizem esta
                      ficha (somente você e o Mestre podem editar).
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isPublic}
                    onClick={() => setIsPublic((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition ${
                      isPublic
                        ? 'border-[#c8aa6e] bg-[#c8aa6e]'
                        : 'border-[#c8aa6e]/40 bg-[#121216]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full transition ${
                        isPublic
                          ? 'translate-x-5.5 bg-[#09090b]'
                          : 'translate-x-1 bg-[#c8aa6e]'
                      }`}
                    />
                  </button>
                </div>
              </section>

              {/* Bloco 2: Inicialização da Ficha D&D 5e */}
              <section className="rounded-lg border border-[#c8aa6e]/35 bg-[#121216] p-5 sm:p-7 space-y-5 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                <div className="border-b border-[#c8aa6e]/20 pb-3">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
                    Etapa II
                  </span>
                  <h2 className="font-serif text-lg font-bold text-[#e4e4e7]">
                    Configuração Inicial da Ficha D&amp;D 5e
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setCustomizeSheet(false)}
                    className={`rounded-md border p-4 text-left transition ${
                      !customizeSheet
                        ? 'border-[#c8aa6e] bg-[#c8aa6e]/10'
                        : 'border-[#c8aa6e]/25 bg-[#09090b] hover:border-[#c8aa6e]/60'
                    }`}
                  >
                    <p className="font-serif text-xs font-bold uppercase tracking-wider text-[#c8aa6e]">
                      Padrão Automático
                    </p>
                    <p className="mt-1 text-xs text-[#e4e4e7]/65">
                      O servidor inicializa atributos em 10, CA 10, proficiência
                      do nível e percepções passivas automaticamente.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCustomizeSheet(true)}
                    className={`rounded-md border p-4 text-left transition ${
                      customizeSheet
                        ? 'border-[#c8aa6e] bg-[#c8aa6e]/10'
                        : 'border-[#c8aa6e]/25 bg-[#09090b] hover:border-[#c8aa6e]/60'
                    }`}
                  >
                    <p className="font-serif text-xs font-bold uppercase tracking-wider text-[#c8aa6e]">
                      Personalizar Atributos Agora
                    </p>
                    <p className="mt-1 text-xs text-[#e4e4e7]/65">
                      Defina FOR, DES, CON, INT, SAB, CAR, PV, CA, antecedente e
                      história já na criação.
                    </p>
                  </button>
                </div>

                {customizeSheet && (
                  <div className="space-y-5 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-serif text-xs uppercase tracking-wider text-[#c8aa6e]">
                        Atributos Base
                      </span>
                      <button
                        type="button"
                        onClick={() => setAttributes({ ...STANDARD_ARRAY })}
                        className="rounded border border-[#c8aa6e]/40 px-2.5 py-1 text-[11px] text-[#c8aa6e] transition hover:bg-[#c8aa6e]/10"
                      >
                        Aplicar Array Padrão (15, 14, 13, 12, 10, 8)
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                      {ABILITIES_META.map((ab) => {
                        const val = attributes[ab.key];
                        const mod = getAbilityModifier(val);
                        return (
                          <div
                            key={ab.key}
                            className="flex flex-col items-center rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-3"
                          >
                            <span className="font-serif text-[11px] font-bold tracking-widest text-[#c8aa6e]">
                              {ab.short}
                            </span>
                            <span className="mt-1 font-serif text-xl font-bold text-[#e4e4e7]">
                              {formatModifier(mod)}
                            </span>
                            <input
                              type="number"
                              min={1}
                              max={30}
                              value={val}
                              onChange={(e) =>
                                setAttributes((prev) => ({
                                  ...prev,
                                  [ab.key]: clamp(
                                    Number(e.target.value) || 1,
                                    1,
                                    30
                                  ),
                                }))
                              }
                              aria-label={ab.label}
                              className="mt-2 w-14 rounded border border-[#c8aa6e]/30 bg-[#121216] py-1 text-center text-xs font-semibold text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div>
                        <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                          PV Máximo
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={maxHp}
                          onChange={(e) =>
                            setMaxHp(Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3 py-2 text-sm text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                          CA
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={armorClass}
                          onChange={(e) =>
                            setArmorClass(
                              clamp(Number(e.target.value) || 10, 1, 50)
                            )
                          }
                          className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3 py-2 text-sm text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                          Dado de Vida
                        </label>
                        <select
                          value={hitDieType}
                          onChange={(e) => setHitDieType(e.target.value)}
                          className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3 py-2 text-sm text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                        >
                          <option value="d6">d6</option>
                          <option value="d8">d8</option>
                          <option value="d10">d10</option>
                          <option value="d12">d12</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                          Deslocamento
                        </label>
                        <input
                          type="text"
                          value={speed}
                          onChange={(e) => setSpeed(e.target.value)}
                          placeholder="30 ft."
                          className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3 py-2 text-sm text-[#e4e4e7] focus:border-[#c8aa6e] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                          Antecedente
                        </label>
                        <input
                          type="text"
                          value={background}
                          onChange={(e) => setBackground(e.target.value)}
                          placeholder="Ex: Soldado, Acólito, Forasteiro..."
                          className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3 py-2 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                          Alinhamento
                        </label>
                        <input
                          list="dnd-alignments-list"
                          type="text"
                          value={alignment}
                          onChange={(e) => setAlignment(e.target.value)}
                          placeholder="Ex: Neutro e Bom..."
                          className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3 py-2 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                        />
                        <datalist id="dnd-alignments-list">
                          {DND_ALIGNMENTS.map((al) => (
                            <option key={al} value={al} />
                          ))}
                        </datalist>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                        História Inicial (Opcional)
                      </label>
                      <textarea
                        rows={3}
                        value={backstory}
                        onChange={(e) => setBackstory(e.target.value)}
                        placeholder="Um breve prelúdio sobre as origens deste personagem em Lamúria..."
                        className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3 py-2 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 focus:border-[#c8aa6e] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </section>

              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-500/40 bg-red-950/35 px-4 py-3 text-xs text-red-300"
                >
                  {error}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Link
                  href="/characters"
                  className="rounded border border-[#c8aa6e]/35 px-5 py-3 text-center font-serif text-xs uppercase tracking-widest text-[#e4e4e7]/80 transition hover:border-[#c8aa6e] hover:text-[#c8aa6e]"
                >
                  Cancelar
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded bg-[#c8aa6e] px-7 py-3 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] shadow-[0_0_24px_rgba(200,170,110,0.3)] transition hover:bg-[#c8aa6e]/90 active:scale-[0.99] disabled:opacity-50"
                >
                  {isSubmitting ? 'Forjando Ficha...' : 'Forjar Personagem'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
