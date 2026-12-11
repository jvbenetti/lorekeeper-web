'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, isLoading, login, logout } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('E-mail e senha são obrigatórios.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: trimmedEmail, password });
      router.push('/');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o login.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] bg-[radial-gradient(ellipse_at_top,rgba(200,170,110,0.09),transparent_60%)] text-[#e4e4e7]">
      {/* Cabeçalho simples com retorno ao Codex */}
      <header className="border-b border-[#c8aa6e]/25 bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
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
            Voltar ao Codex
          </Link>

          <Link
            href="/"
            className="font-serif text-sm sm:text-base font-bold tracking-wider text-[#e4e4e7]"
          >
            LOREKEEPER <span className="text-[#c8aa6e]">CODEX</span>
          </Link>
        </div>
      </header>

      {/* Conteúdo Centralizado Mobile-First */}
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-md border border-[#c8aa6e]/35 bg-[#121216] p-6 sm:p-8 shadow-[0_0_40px_rgba(0,0,0,0.75)]">
          <div className="mb-6 border-b border-[#c8aa6e]/20 pb-5 text-center">
            <span className="block text-[10px] uppercase tracking-[0.28em] text-[#c8aa6e]">
              Crônicas de Lamúria
            </span>
            <h1 className="mt-1.5 font-serif text-2xl font-bold tracking-wide text-[#e4e4e7]">
              Entrar no Codex
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#e4e4e7]/65 leading-relaxed">
              Acesse sua conta de Jogador ou Mestre com e-mail e senha.
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-3 py-4">
              <div className="h-10 animate-pulse rounded bg-[#1a1a20]" />
              <div className="h-10 animate-pulse rounded bg-[#1a1a20]" />
              <div className="h-11 animate-pulse rounded bg-[#c8aa6e]/20" />
            </div>
          ) : isAuthenticated && user ? (
            <div className="space-y-5 text-center">
              <div className="rounded border border-[#c8aa6e]/30 bg-[#09090b] p-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c8aa6e]/40 bg-[#c8aa6e]/10 px-3 py-0.5 font-serif text-[11px] uppercase tracking-wider text-[#c8aa6e]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#c8aa6e]" />
                  {isAdmin ? 'Mestre (ADMIN)' : 'Jogador (PLAYER)'}
                </span>
                <p className="mt-3 font-serif text-lg font-semibold text-[#e4e4e7]">
                  {user.name}
                </p>
                <p className="text-xs text-[#e4e4e7]/65">{user.email}</p>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  href="/"
                  className="w-full rounded bg-[#c8aa6e] py-3 text-center font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] transition hover:bg-[#c8aa6e]/90"
                >
                  Ir para o Codex
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full rounded border border-[#c8aa6e]/40 py-2.5 text-xs font-medium text-[#e4e4e7]/80 transition hover:border-[#c8aa6e] hover:text-[#c8aa6e]"
                >
                  Sair desta conta
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]"
                >
                  E-mail
                </label>
                <input
                  id="login-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 transition focus:border-[#c8aa6e] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block font-serif text-xs uppercase tracking-wider text-[#c8aa6e]"
                >
                  Senha
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="Sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded border border-[#c8aa6e]/35 bg-[#09090b] px-3.5 py-2.5 pr-16 text-sm text-[#e4e4e7] placeholder-[#e4e4e7]/35 transition focus:border-[#c8aa6e] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-[11px] font-medium text-[#c8aa6e]/80 transition hover:text-[#c8aa6e]"
                  >
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded border border-red-500/40 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-300"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 w-full rounded bg-[#c8aa6e] py-3 font-serif text-xs font-bold uppercase tracking-widest text-[#09090b] transition hover:bg-[#c8aa6e]/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? 'Autenticando...' : 'Entrar'}
              </button>

              <p className="pt-3 text-center text-xs text-[#e4e4e7]/65">
                Ainda não possui conta?{' '}
                <Link
                  href="/register"
                  className="font-medium text-[#c8aa6e] underline-offset-4 hover:underline"
                >
                  Criar conta
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
