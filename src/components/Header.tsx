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
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 text-left transition hover:opacity-85"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9E1B32] to-[#D9385A] text-white shadow-sm shadow-rose-900/15">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight text-stone-900 sm:text-lg">
                KU:BITE
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-[#9E1B32]">
                <Sparkles className="h-3 w-3" />
                EN
              </span>
            </div>
            <p className="text-xs text-stone-500">Your smart KU cafeteria guide</p>
          </div>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
          {weekLabel && (
            <>
              <span className="hidden md:inline">📅 {weekLabel}</span>
              <span className="hidden text-amber-300 md:inline">·</span>
            </>
          )}
          <span>🏫 {cafeteriaCount} Halls</span>
          <span className="text-amber-300">·</span>
          <span>🍱 {menuCount} Menus</span>
        </div>
      </div>
    </header>
  );
}
