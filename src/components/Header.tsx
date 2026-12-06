"use client";

import { Sparkles, UtensilsCrossed } from "lucide-react";

interface HeaderProps {
  onGoHome: () => void;
  cafeteriaCount: number;
  menuCount: number;
  weekLabel?: string;
}

export function Header({
  onGoHome,
  cafeteriaCount,
  menuCount,
  weekLabel,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-rose-100 bg-white/90 backdrop-blur-md">
      <div className="h-1 w-full bg-gradient-to-r from-[#9E1B32] via-[#E85D75] to-[#F59E0B]" />
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 items-center gap-2.5 text-left transition hover:opacity-85 sm:gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#9E1B32] to-[#D9385A] text-white shadow-sm shadow-rose-900/15 sm:h-10 sm:w-10 sm:rounded-2xl">
            <UtensilsCrossed className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-base font-extrabold tracking-tight text-stone-900 sm:text-lg">
                KU:BITE
              </h1>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-[#9E1B32] sm:text-[11px]">
                <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                EN
              </span>
            </div>
            <p className="truncate text-[11px] text-stone-500 sm:text-xs">
              Your smart KU cafeteria guide
            </p>
          </div>
        </button>

        <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 sm:px-3 sm:py-1.5 sm:text-xs">
          {weekLabel && (
            <>
              <span className="hidden md:inline">📅 {weekLabel}</span>
              <span className="hidden text-amber-300 md:inline">·</span>
            </>
          )}
          <span>🏫 {cafeteriaCount}</span>
          <span className="hidden sm:inline">Halls</span>
          <span className="text-amber-300">·</span>
          <span>🍱 {menuCount}</span>
          <span className="hidden sm:inline">Menus</span>
        </div>
      </div>
    </header>
  );
}
