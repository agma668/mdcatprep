'use client'

import { TrackedLink } from "@/components/TrackedLink";
import { useState } from 'react'
import { Clock, FileText, ArrowRight, AlertTriangle } from 'lucide-react'

interface Section {
  name: string
  questions: number
  marks: number
}

export interface TestFormat {
  id: string
  name: string
  /** "Official blueprint" vs "Custom drill" / "Scaled to bank" — never implied. */
  badge?: string
  featured?: boolean
  duration: number
  totalMarks: number
  /** Scoring rule, e.g. no negative marking. */
  rules?: string
  /** What makes this paper its own — pattern, bank, provenance. */
  description?: string
  sections: Section[]
}

/** Honest wall-clock label: 180 → "3h", 100 → "1h 40m", 30 → "30m". A
 *  100-minute paper shown as "1h" would misprice the real effort. */
function formatDuration(duration: number): string {
  if (duration < 60) return `${duration}m`
  const h = Math.floor(duration / 60)
  const m = duration % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

export function MockTestSetup({
  formats,
  initialFormat,
}: {
  formats: TestFormat[]
  initialFormat?: string | null
}) {
  const [selected, setSelected] = useState<string | null>(
    initialFormat && formats.some((f) => f.id === initialFormat) ? initialFormat : (formats[0]?.id ?? null)
  )

  const selectedFormat = formats.find(f => f.id === selected)

  return (
    <div className="dark-surface space-y-6" data-testid="mock-test-setup">
      {/* Test format cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {formats.map(format => (
          <button
            key={format.id}
            data-testid={`mock-format-${format.id}`}
            aria-pressed={selected === format.id}
            onClick={() => setSelected(format.id)}
            className={`text-left p-5 rounded-[var(--radius-lg)] border transition-all ${
              selected === format.id
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                : format.featured
                  ? 'border-[var(--color-primary)]/40 bg-[var(--color-primary)]/[0.06] hover:border-[var(--color-primary)]/60'
                  : 'border-white/10 bg-white/[0.04] hover:border-white/20'
            } ${format.featured ? 'sm:col-span-2' : ''}`}
          >
            {format.badge && (
              <span className={`mb-2 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                format.badge === 'Official blueprint'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                  : 'bg-white/[0.06] text-white/55 border border-white/10'
              }`}>
                {format.badge}
              </span>
            )}
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className={`font-bold ${selected === format.id ? 'text-[var(--color-primary-light)]' : 'text-white'}`}>
                {format.name}
              </h3>
              <span className="text-xs text-white/40 bg-white/[0.06] px-2 py-1 rounded-full">
                {formatDuration(format.duration)}
              </span>
            </div>
            {format.description && (
              <p className="mt-2 text-xs leading-relaxed text-white/50">{format.description}</p>
            )}
            {format.rules && (
              <p className="mt-2 text-[11px] font-medium text-emerald-300/85">{format.rules}</p>
            )}
            <div className="mt-2 flex items-center gap-4 text-xs text-white/50">
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                {format.sections.reduce((s, sec) => s + sec.questions, 0)} questions
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {format.totalMarks} marks
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Selected format details */}
      {selectedFormat && (
        <div className="glass-tile-glow rounded-[var(--radius-lg)] p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-white">{selectedFormat.name} — Test Structure</h3>
            {selectedFormat.badge && (
              <span className="text-[11px] font-semibold text-white/60">{selectedFormat.badge}</span>
            )}
          </div>
          
          <div className="space-y-2 mb-6">
            {selectedFormat.sections.map(section => (
              <div key={section.name} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-sm text-white/80">{section.name}</span>
                <div className="flex items-center gap-4 text-xs text-white/50">
                  <span>{section.questions} questions</span>
                  <span className="font-bold text-[var(--color-primary-light)]">{section.marks} marks</span>
                </div>
              </div>
            ))}
          </div>

          {selectedFormat.description && (
            <p className="mb-4 text-xs leading-relaxed text-white/60">{selectedFormat.description}</p>
          )}
          {selectedFormat.rules && (
            <p className="mb-6 text-xs font-semibold text-emerald-300/90">{selectedFormat.rules}</p>
          )}

          <div className="flex items-center gap-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-[var(--radius-md)] mb-6">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="text-sm text-amber-300">
              <p className="font-semibold">Important:</p>
              <p className="text-amber-400/80">Once started, the timer cannot be paused. Make sure you have {formatDuration(selectedFormat.duration)} of uninterrupted time.</p>
            </div>
          </div>

          <TrackedLink
            to={`/dashboard/mock-test/test?format=${selected}`}
            data-testid="mock-start-btn"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-md)] bg-[var(--color-primary)] text-[var(--color-text-inverse)] font-bold hover:bg-[var(--color-primary-dark)] transition-colors"
           label="mock-setup-start">
            Start Mock Test <ArrowRight className="w-4 h-4" />
          </TrackedLink>
        </div>
      )}
    </div>
  )
}
