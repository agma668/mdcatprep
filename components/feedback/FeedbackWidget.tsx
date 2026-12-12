'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, MessageSquare, Send, X } from 'lucide-react'
import { submitFeedback } from '@/app/actions/feedback'

/**
 * Floating feedback widget shown on every page (hidden on /admin, the owner's
 * own control panel). Kept deliberately minimal: one textarea, no name, no
 * extra questions — just "what would you like us to improve?".
 */
export function FeedbackWidget({ hideBelowDesktop = false }: { hideBelowDesktop?: boolean } = {}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  // The FAB floats over the page, so while a student is reading (scrolling
  // down) it gets out of the way and returns as soon as they scroll back up.
  // It never hides while the panel is open, and keyboard focus always brings
  // it back — a pointer-events-none element is still reachable with Tab.
  const [suppressed, setSuppressed] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Close with Escape / click outside.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node
      const insidePanel = panelRef.current?.contains(t) ?? false
      const onButton = buttonRef.current?.contains(t) ?? false
      if (!insidePanel && !onButton) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  // Focus the textarea when the panel opens.
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => textareaRef.current?.focus(), 50)
      return () => clearTimeout(t)
    }
  }, [open])

  // Collapse while reading (scrolling down), reappear on scroll up or near the
  // top of the page. rAF-throttled so the listener never runs per scroll event.
  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const y = window.scrollY
        const delta = y - lastY
        if (y < 160) setSuppressed(false)
        else if (delta > 8) setSuppressed(true)
        else if (delta < -8) setSuppressed(false)
        lastY = y
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  // Hidden on the admin portal (where the owner reads feedback, not where
  // students write it) and on the timed mock-test route, where the floating
  // button overlapped the player's Next/Submit controls on small screens.
  // (Kept after all hooks to preserve hook order.)
  if (pathname.startsWith('/admin') || pathname.startsWith('/dashboard/mock-test')) return null

  const reset = () => {
    setMessage('')
    setStatus('idle')
    setError('')
  }

  const handleSubmit = async () => {
    if (status === 'sending') return
    const value = message.trim()
    if (!value) {
      setError('Please write your feedback first.')
      return
    }
    setStatus('sending')
    setError('')
    const result = await submitFeedback(value, pathname)
    if ('success' in result) {
      setStatus('done')
    } else {
      setStatus('error')
      setError(result.error)
    }
  }

  const canSend = message.trim().length > 0 && status !== 'sending'

  const tucked = suppressed && !open

  return (
    <div
      className={[
        'fixed z-40 right-4 md:right-6 bottom-20 md:bottom-6',
        // Hero CTAs and question players need the full canvas through tablet
        // widths; the labelled sm+ bubble otherwise covers their right edge.
        hideBelowDesktop ? 'hidden lg:flex' : '',
        'transition-all duration-[var(--transition-base)] motion-reduce:transition-none',
        tucked ? 'pointer-events-none translate-y-3 opacity-0' : 'translate-y-0 opacity-100',
      ].join(' ')}
    >
      {/* ── Panel ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="false"
            aria-label="Feedback form"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-full right-0 mb-3 w-[min(88vw,22rem)] origin-bottom-right rounded-[var(--radius-lg)] bg-[#0a0a0a] border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 bg-[linear-gradient(135deg,var(--color-primary),var(--color-primary-dark))] px-5 pb-3 pt-4 text-[var(--color-text-inverse)]">
              <div>
                <h2 className="font-jakarta text-base font-semibold leading-snug">
                  Share your feedback
                </h2>
                <p className="mt-0.5 text-xs opacity-70">
                  Help us improve the site — what&apos;s working, and what&apos;s not?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close feedback form"
                className="shrink-0 cursor-pointer rounded-md p-1 opacity-70 hover:bg-black/15 hover:opacity-100 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {status === 'done' ? (
              /* ── Success ── */
              <div className="px-5 py-8 text-center">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)]">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </span>
                <p className="mt-3 font-semibold text-[var(--color-text-primary)]">
                  Thanks for your feedback!
                </p>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  It helps us make the site better for everyone.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-4 text-sm font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  Send another
                </button>
              </div>
            ) : (
              /* ── Form: just one field ── */
              <div className="px-5 py-4">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    // Ctrl/Cmd+Enter sends.
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault()
                      handleSubmit()
                    }
                  }}
                  placeholder="Write your feedback here…"
                  aria-label="Your feedback"
                  rows={4}
                  maxLength={2000}
                  className="w-full resize-none rounded-[var(--radius-md)] border border-white/10 bg-white/[0.06] px-3.5 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                />
                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  {message.length}/2000
                </p>

                {status === 'error' && (
                  <p className="mt-2 text-sm text-[var(--color-error)]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSend}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-inverse)] transition-all duration-[var(--transition-fast)] hover:bg-[var(--color-primary-light)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {status === 'sending' ? 'Sending…' : 'Send feedback'}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating button ──
           On a phone this is a fixed overlay sitting on top of the page, and
           the word beside the icon made it wide enough to cover whatever text
           was under it — on the landing page, the hero headline. Below sm it
           collapses to a 44px circle (the icon plus p-3), which is also the
           minimum comfortable tap target. The word returns from sm up, where
           there is room for it. The whole control also slides away while the
           reader scrolls down and comes back on scroll-up or focus, so it
           cannot sit on top of the paragraph being read. */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (!open) reset()
          setOpen((o) => !o)
        }}
        aria-expanded={open}
        aria-label="Give feedback"
        onFocus={() => setSuppressed(false)}
        className="group flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,var(--color-primary),var(--color-primary-dark))] p-3 text-[var(--color-text-inverse)] shadow-[var(--glow-signal-lg)] ring-1 ring-[var(--line-signal)] transition-all duration-[var(--transition-base)] hover:shadow-[var(--glow-signal-lg)] hover:-translate-y-0.5 cursor-pointer sm:px-4 sm:py-3"
      >
        {open ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
        )}
        <span className="hidden text-sm font-semibold sm:inline">
          {open ? 'Close' : 'Feedback'}
        </span>
      </button>
    </div>
  )
}
