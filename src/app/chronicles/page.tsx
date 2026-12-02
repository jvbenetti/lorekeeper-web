import type { Metadata } from 'next';
import Link from 'next/link';
import { CHRONICLES } from '@/data/chronicles';

export const metadata: Metadata = {
  title: 'Crônicas & Pergaminhos | Lorekeeper Codex',
  description:
    'Registros históricos, cartas e fragmentos literários do mundo de Tērmina.',
};

export default function ChroniclesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] text-[#e4e4e7]">
      {/* Cabeçalho com botão Voltar */}
      <header className="sticky top-0 z-20 border-b border-[#c8aa6e]/30 bg-[#09090b]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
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
            Voltar
          </Link>

          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
              Arquivos de Tērmina
            </span>
            <h1 className="font-serif text-base sm:text-lg font-bold tracking-wider text-[#e4e4e7]">
              CRÔNICAS &amp; <span className="text-[#c8aa6e]">CARTAS</span>
            </h1>
          </div>
        </div>
      </header>

      {/* Corpo de leitura confortável Mobile-First */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-10 space-y-8">
        <div className="border-b border-[#c8aa6e]/25 pb-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#c8aa6e]">
            Pergaminhos Selados
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#e4e4e7]/65 leading-relaxed">
            Relatos, missivas e memórias preservadas através das eras sombrias.
          </p>
        </div>

        <div className="space-y-6">
          {CHRONICLES.map((entry, index) => {
            const paragraphs = Array.isArray(entry.content)
              ? entry.content
              : [entry.content];

            return (
              <article
                key={entry.id}
                className="relative overflow-hidden rounded-md border border-[#c8aa6e]/35 bg-[#121216] p-5 sm:p-7 shadow-[0_0_25px_rgba(0,0,0,0.6)] transition hover:border-[#c8aa6e]/60"
              >
                {/* Detalhe ornamental sutil no topo do pergaminho */}
                <div className="mb-4 flex items-center justify-between border-b border-[#c8aa6e]/20 pb-3">
                  <span className="font-serif text-[10px] uppercase tracking-[0.2em] text-[#c8aa6e]/80">
                    Fragmento #{String(index + 1).padStart(2, '0')}
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-[#c8aa6e]/60"
                  >
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                  </svg>
                </div>

                <header className="mb-4">
                  <h3 className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#e4e4e7]">
                    {entry.title}
                  </h3>
                  {entry.subtitle && (
                    <p className="mt-1 font-serif text-xs italic text-[#c8aa6e]/90">
                      {entry.subtitle}
                    </p>
                  )}
                </header>

                <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#e4e4e7]/85">
                  {paragraphs.map((paragraph, pIndex) => {
                    if (paragraph.trim() === '---') {
                      return (
                        <hr
                          key={pIndex}
                          className="my-6 border-[#c8aa6e]/25"
                        />
                      );
                    }

                    if (/^(I|II|III|IV|V|VI|VII|VIII|IX|X)\.\s/.test(paragraph)) {
                      return (
                        <h4
                          key={pIndex}
                          className="pt-3 font-serif text-base sm:text-lg font-semibold tracking-wide text-[#c8aa6e]"
                        >
                          {paragraph}
                        </h4>
                      );
                    }

                    return (
                      <p key={pIndex} className="leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
