"use client";

import { Loader2, MessageSquareText, Sparkles } from "lucide-react";
import { CRAVING_OPTIONS, EXAMPLE_NL_PROMPTS } from "@/lib/constants";

interface StepCravingProps {
  cravingTags: string[];
  naturalLanguageRequest: string;
  isLoading: boolean;
  onChangeCravingTags: (tags: string[]) => void;
  onChangeNaturalLanguageRequest: (text: string) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function StepCraving({
  cravingTags,
  naturalLanguageRequest,
  isLoading,
  onChangeCravingTags,
  onChangeNaturalLanguageRequest,
  onBack,
  onSubmit,
}: StepCravingProps) {
  const toggleTag = (id: string) => {
    const exists = cravingTags.includes(id);
    const next = exists
      ? cravingTags.filter((item) => item !== id)
      : [...cravingTags, id];
    onChangeCravingTags(next);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
          <Sparkles className="h-3.5 w-3.5" />
          Step 5 · Today&apos;s Craving
        </span>
        <h2 className="mt-2.5 text-xl font-extrabold text-stone-900">
          What sounds good right now?
        </h2>
        <p className="mt-1 text-xs font-medium text-stone-500">
          Tap mood badges or tell the AI in your own words.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CRAVING_OPTIONS.map((tag) => {
            const selected = cravingTags.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                aria-pressed={selected}
                className={`flex w-full min-w-0 items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                  selected
                    ? "border-violet-500 bg-violet-50/70 ring-2 ring-violet-500/20"
                    : "border-stone-200 bg-white hover:border-violet-200 hover:bg-stone-50"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100/70 text-lg">
                  {tag.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-stone-900">
                    {tag.label}
                  </div>
                  <div className="text-xs text-stone-500">{tag.hint}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 border-t border-stone-100 pt-5">
          <label
            htmlFor="nl-craving-input"
            className="flex items-center gap-1.5 text-sm font-extrabold text-stone-900"
          >
            <MessageSquareText className="h-4 w-4 text-violet-600" />
            Custom Note for AI{" "}
            <span className="text-xs font-medium text-stone-400">(Optional)</span>
          </label>

          <textarea
            id="nl-craving-input"
            rows={2}
            maxLength={500}
            value={naturalLanguageRequest}
            onChange={(e) => onChangeNaturalLanguageRequest(e.target.value)}
            placeholder="e.g., Warm mild soup for a cold day, nothing too heavy..."
            className="mt-2.5 w-full rounded-2xl border border-stone-200 bg-stone-50/60 p-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          />

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {EXAMPLE_NL_PROMPTS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => onChangeNaturalLanguageRequest(sample)}
                className="rounded-2xl border border-violet-200 bg-violet-50/50 px-3 py-1.5 text-left text-xs font-medium text-violet-800 transition hover:bg-violet-100"
              >
                ✨ {sample}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#9E1B32] to-[#D9385A] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-900/20 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-75"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Finding Safe Picks...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Show My Picks
            </>
          )}
        </button>
      </div>
    </div>
  );
}
