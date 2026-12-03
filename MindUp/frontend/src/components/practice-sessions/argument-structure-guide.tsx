import { ListTree } from "lucide-react";
import type { PracticeSession } from "@/lib/practice-sessions/types";

export function ArgumentStructureGuide({ structure, compact = false }: {
  structure: PracticeSession["argument_structure_snapshot"];
  compact?: boolean;
}) {
  if (!structure) return null;
  return <section className={`rounded-2xl border border-[#cfc5ed] bg-lavender/55 ${compact ? "p-4" : "p-5"}`} aria-labelledby="argument-structure-guide-title">
    <div className="flex items-center gap-2 text-lavender-ink"><ListTree className="size-5 shrink-0" aria-hidden="true" /><h2 id="argument-structure-guide-title" className="font-bold">{structure.name}</h2></div>
    {structure.description && <p className="mt-2 text-sm leading-6 text-ink-secondary">{structure.description}</p>}
    <ol className="mt-4 space-y-3">{structure.steps.map((step) => <li key={step.position} className="grid grid-cols-[1.75rem_1fr] gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-surface text-xs font-extrabold text-lavender-ink">{step.position}</span><div><p className="text-sm font-bold text-ink">{step.title}</p><p className="mt-0.5 text-xs leading-5 text-ink-secondary">{step.prompt}</p></div></li>)}</ol>
  </section>;
}
