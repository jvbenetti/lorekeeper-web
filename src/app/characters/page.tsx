'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { lorekeeperApi } from '@/lib/api';
import { getInitials, getProficiencyBonusByLevel } from '@/lib/dnd';
import type { CharacterSummaryResponse } from '@/types/api';

function formatRelativeDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export default function CharactersListPage() {
  const { user, isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  const [characters, setCharacters] = useState<CharacterSummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllAdmin, setShowAllAdmin] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal de confirmação de exclusão
  const [deleteTarget, setDeleteTarget] =
    useState<CharacterSummaryResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCharacters = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await lorekeeperApi.getCharacters({
        all: isAdmin && showAllAdmin,
      });
      setCharacters(Array.isArray(data) ? data : []);
    } catch (err) {
      setCharacters([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar as fichas de personagem.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, isAdmin, showAllAdmin]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let active = true;

    const fetchInitial = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await lorekeeperApi.getCharacters({
          all: isAdmin && showAllAdmin,
        });
        if (active) {
          setCharacters(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setCharacters([]);
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar as fichas de personagem.'
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void fetchInitial();

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, isAdmin, showAllAdmin]);

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter((c) => {
      const haystack = [c.name, c.class, c.subclass, c.race, `nivel ${c.level}`]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [characters, searchQuery]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await lorekeeperApi.deleteCharacter(deleteTarget.id);
      setCharacters((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao excluir personagem.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] bg-[radial-gradient(ellipse_at_top,rgba(200,170,110,0.08),transparent_55%)] text-[#e4e4e7]">
      {/* Cabeçalho Sticky Dark Fantasy */}
      <header className="sticky top-0 z-20 border-b border-[#c8aa6e]/30 bg-[#09090b]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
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
              Codex
            </Link>
            <div>
              <span className="block text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
                Grimório de Heróis • D&amp;D 5e
              </span>
              <h1 className="font-serif text-base sm:text-xl font-bold tracking-wider text-[#e4e4e7]">
                FICHAS DE <span className="text-[#c8aa6e]">PERSONAGEM</span>
              </h1>
            </div>
          </div>

          {isAuthenticated && (
            <Link
              href="/characters/new"
              className="inline-flex items-center gap-1.5 rounded bg-[#c8aa6e] px-3.5 py-2 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] shadow-[0_0_20px_rgba(200,170,110,0.25)] transition hover:bg-[#c8aa6e]/90 active:scale-[0.98]"
            >
              <span className="text-base leading-none">+</span>
              Novo Personagem
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 space-y-6">
        {authLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-lg border border-[#c8aa6e]/20 bg-[#121216]"
              />
            ))}
          </div>
        ) : !isAuthenticated ? (
          /* Gate de Autenticação */
          <section className="mx-auto max-w-lg rounded-lg border border-[#c8aa6e]/35 bg-[#121216] p-8 text-center shadow-[0_0_45px_rgba(0,0,0,0.75)]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#c8aa6e]/50 bg-[#09090b] text-[#c8aa6e]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <span className="block text-[10px] uppercase tracking-[0.28em] text-[#c8aa6e]">
              Acesso Autenticado
            </span>
            <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#e4e4e7]">
              Salão das Fichas Selado
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#e4e4e7]/70">
              Entre na sua conta ou crie um registro de jogador para forjar,
              consultar e atualizar suas fichas de personagem em Lamúria.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/login"
                className="rounded bg-[#c8aa6e] px-6 py-2.5 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] transition hover:bg-[#c8aa6e]/90"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="rounded border border-[#c8aa6e]/50 bg-[#09090b] px-6 py-2.5 font-serif text-xs uppercase tracking-widest text-[#c8aa6e] transition hover:border-[#c8aa6e] hover:bg-[#c8aa6e]/10"
              >
                Criar Conta
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Painel de Boas-Vindas, Busca e Filtro Admin (?all=true) */}
            <section className="rounded-lg border border-[#c8aa6e]/30 bg-[#121216]/90 p-5 sm:p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c8aa6e]/35 bg-[#c8aa6e]/10 px-2.5 py-0.5 text-[11px] text-[#c8aa6e]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#c8aa6e]" />
                      {user?.name} · {isAdmin ? 'Mestre' : 'Jogador'}
                    </span>
                    <span className="text-xs text-[#e4e4e7]/50">
                      {characters.length}{' '}
                      {characters.length === 1
                        ? 'ficha registrada'
                        : 'fichas registradas'}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-xl sm:text-2xl font-bold text-[#e4e4e7]">
                    {isAdmin && showAllAdmin
                      ? 'Todos os Personagens da Campanha'
                      : 'Seus Aventureiros em Lamúria'}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#e4e4e7]/65">
                    Gerencie atributos, pontos de vida, magias, inventário e
                    diários de campanha em tempo real.
                  </p>
                </div>

                {/* Toggle Admin (?all=true) */}
                {isAdmin && (
                  <div className="inline-flex self-start rounded-md border border-[#c8aa6e]/35 bg-[#09090b] p-1">
                    <button
                      type="button"
                      onClick={() => setShowAllAdmin(false)}
                      className={`rounded px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider transition ${
                        !showAllAdmin
                          ? 'bg-[#c8aa6e] font-bold text-[#09090b]'
                          : 'text-[#e4e4e7]/65 hover:text-[#c8aa6e]'
                      }`}
                    >
                      Minhas Fichas
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAllAdmin(true)}
                      className={`rounded px-3 py-1.5 font-serif text-[11px] uppercase tracking-wider transition ${
                        showAllAdmin
                          ? 'bg-[#c8aa6e] font-bold text-[#09090b]'
                          : 'text-[#e4e4e7]/65 hover:text-[#c8aa6e]'
                      }`}
                    >
                      Todas (Mestre)
                    </button>
                  </div>
                )}
              </div>

              {/* Barra de busca */}
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c8aa6e]"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por nome, classe, subclasse ou raça..."
                    className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/40 focus:border-[#c8aa6e] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void loadCharacters()}
                  className="inline-flex items-center justify-center gap-1.5 rounded border border-[#c8aa6e]/35 bg-[#09090b] px-4 py-2.5 text-xs font-medium text-[#c8aa6e] transition hover:border-[#c8aa6e] hover:bg-[#c8aa6e]/10"
                >
                  Atualizar
                </button>
              </div>
            </section>

            {/* Alerta de erro */}
            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-md border border-red-500/40 bg-red-950/35 px-4 py-3 text-xs text-red-300"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-red-300/70 hover:text-red-200"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Grid de Personagens */}
            {isLoading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-lg border border-[#c8aa6e]/20 bg-[#121216]"
                  />
                ))}
              </div>
            ) : filteredCharacters.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCharacters.map((char) => {
                  const canManage =
                    Boolean(user && char.user_id === user.id) || isAdmin;
                  const profBonus = getProficiencyBonusByLevel(char.level);

                  return (
                    <article
                      key={char.id}
                      className="group relative flex flex-col overflow-hidden rounded-lg border border-[#c8aa6e]/30 bg-[#121216] shadow-[0_10px_30px_rgba(0,0,0,0.55)] transition duration-300 hover:-translate-y-0.5 hover:border-[#c8aa6e] hover:shadow-[0_0_28px_rgba(200,170,110,0.18)]"
                    >
                      {/* Retrato / Banner */}
                      <Link
                        href={`/characters/${char.id}`}
                        className="relative block h-48 w-full overflow-hidden bg-[#09090b]"
                      >
                        {char.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={char.avatar_url}
                            alt={char.name}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(200,170,110,0.16),#09090b_70%)]">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#c8aa6e]/50 bg-[#121216]/90 font-serif text-2xl font-bold tracking-wider text-[#c8aa6e] shadow-[0_0_25px_rgba(200,170,110,0.2)]">
                              {getInitials(char.name)}
                            </div>
                          </div>
                        )}

                        {/* Vinheta Dark Fantasy */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/25 to-transparent" />

                        {/* Medalhão de Nível */}
                        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-[#c8aa6e]/60 bg-[#09090b]/85 px-2.5 py-1 backdrop-blur-xs">
                          <span className="font-serif text-[10px] uppercase tracking-widest text-[#c8aa6e]/80">
                            Nv.
                          </span>
                          <span className="font-serif text-sm font-bold text-[#c8aa6e]">
                            {char.level}
                          </span>
                        </div>

                        {/* Badge de Visibilidade */}
                        <span
                          className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider backdrop-blur-xs ${
                            char.is_public
                              ? 'border-emerald-500/40 bg-emerald-950/75 text-emerald-300'
                              : 'border-[#c8aa6e]/30 bg-[#09090b]/80 text-[#e4e4e7]/70'
                          }`}
                        >
                          {char.is_public ? 'Pública' : 'Privada'}
                        </span>
                      </Link>

                      {/* Conteúdo do Card */}
                      <div className="flex flex-1 flex-col justify-between p-5 pt-3">
                        <div>
                          <Link
                            href={`/characters/${char.id}`}
                            className="block"
                          >
                            <h3 className="font-serif text-lg font-bold tracking-wide text-[#e4e4e7] transition group-hover:text-[#c8aa6e]">
                              {char.name}
                            </h3>
                          </Link>

                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {char.race && (
                              <span className="rounded border border-[#c8aa6e]/30 bg-[#09090b] px-2 py-0.5 text-[11px] text-[#e4e4e7]/85">
                                {char.race}
                              </span>
                            )}
                            {char.class && (
                              <span className="rounded border border-[#c8aa6e]/40 bg-[#c8aa6e]/10 px-2 py-0.5 text-[11px] font-medium text-[#c8aa6e]">
                                {char.class}
                                {char.subclass ? ` · ${char.subclass}` : ''}
                              </span>
                            )}
                            {!char.race && !char.class && (
                              <span className="text-xs italic text-[#e4e4e7]/45">
                                Classe e raça não definidas
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Rodapé do Card */}
                        <div className="mt-5 flex items-center justify-between border-t border-[#c8aa6e]/15 pt-3">
                          <div className="flex items-center gap-2 text-[11px] text-[#e4e4e7]/50">
                            <span>Prof. +{profBonus}</span>
                            <span>•</span>
                            <span>{formatRelativeDate(char.updated_at)}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(char)}
                                title="Excluir ficha"
                                className="rounded border border-transparent p-1.5 text-[#e4e4e7]/45 transition hover:border-red-500/40 hover:bg-red-950/40 hover:text-red-300"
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
                                  <path d="M3 6h18" />
                                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                </svg>
                              </button>
                            )}
                            <Link
                              href={`/characters/${char.id}`}
                              className="inline-flex items-center gap-1 font-serif text-xs uppercase tracking-wider text-[#c8aa6e] transition hover:underline"
                            >
                              Abrir
                              <span aria-hidden="true">→</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Estado Vazio */
              <div className="rounded-lg border border-dashed border-[#c8aa6e]/35 bg-[#121216]/70 px-6 py-14 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#c8aa6e]/40 bg-[#09090b] text-[#c8aa6e]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                  >
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" x2="12" y1="18" y2="12" />
                    <line x1="9" x2="15" y1="15" y2="15" />
                  </svg>
                </div>
                <h3 className="font-serif text-lg font-bold text-[#c8aa6e]">
                  {searchQuery.trim()
                    ? 'Nenhuma ficha encontrada para esta busca'
                    : 'Nenhuma ficha forjada ainda'}
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm text-[#e4e4e7]/60">
                  {searchQuery.trim()
                    ? 'Tente outro termo ou limpe o filtro para ver todos os seus personagens.'
                    : 'Crie seu primeiro personagem de D&D 5e e mantenha atributos, magias e equipamentos sempre à mão.'}
                </p>
                {!searchQuery.trim() && (
                  <Link
                    href="/characters/new"
                    className="mt-5 inline-flex items-center gap-2 rounded bg-[#c8aa6e] px-5 py-2.5 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] transition hover:bg-[#c8aa6e]/90"
                  >
                    + Forjar Primeiro Personagem
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* FAB Mobile para criação rápida */}
      {isAuthenticated && (
        <Link
          href="/characters/new"
          aria-label="Criar novo personagem"
          className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#c8aa6e] bg-[#09090b] text-[#c8aa6e] shadow-[0_0_24px_rgba(200,170,110,0.4)] transition hover:bg-[#c8aa6e] hover:text-[#09090b] active:scale-95 sm:hidden"
        >
          <span className="font-serif text-3xl leading-none">+</span>
        </Link>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-lg border border-red-500/40 bg-[#121216] p-6 shadow-2xl">
            <span className="block font-serif text-[10px] uppercase tracking-[0.25em] text-red-400">
              Ação Irreversível
            </span>
            <h3 className="mt-1 font-serif text-lg font-bold text-[#e4e4e7]">
              Excluir {deleteTarget.name}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#e4e4e7]/70">
              Toda a ficha de personagem (atributos, magias, inventário e
              anotações) será removida permanentemente do servidor.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded border border-[#c8aa6e]/35 px-4 py-2 text-xs text-[#e4e4e7]/80 transition hover:border-[#c8aa6e] hover:text-[#e4e4e7]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="rounded bg-red-700 px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {isDeleting ? 'Removendo...' : 'Excluir Ficha'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
