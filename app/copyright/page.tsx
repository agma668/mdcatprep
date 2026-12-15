import type { Metadata } from 'next'
import Link from 'next/link'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'
import { getWhatsAppLink } from '@/lib/site'
import { CONTENT_REVIEWED_ON, formatReviewedOn } from '@/lib/dated-claims'
import { TOPICALS_RIGHTS_HELD_COUNT } from '@/lib/topicals'

export const metadata: Metadata = {
  title: 'Copyright & Terms',
  description:
    'How MED Prep sources its questions, what may be reused, and the terms that apply to the practice material and past-paper labels on this site.',
  // Without an explicit canonical the tag pointed at the site root.
  alternates: { canonical: '/copyright' },
}

const WHATSAPP = getWhatsAppLink()

export default function CopyrightPage() {
  const year = new Date().getFullYear()

  return (
    <div className="min-h-screen bg-[var(--color-surface)] pt-24 pb-16">
      <div className="container-page max-w-3xl">
        <Link
          href="/"
          className="text-sm font-medium text-[var(--color-primary)] hover:underline"
        >
          ← Back to Home
        </Link>

        <h1 className="text-3xl font-extrabold text-[var(--color-text-primary)] mt-4 mb-2">
          Copyright & Terms of Use
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mb-8">
          Last updated: {formatReviewedOn(CONTENT_REVIEWED_ON)}
        </p>

        <div className="space-y-6">
          <section className="glass-tile-glow rounded-[var(--radius-lg)] p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-2">
              Ownership
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              © {year} MED Prep. All rights reserved for our original work: the site&apos;s
              design, code, MED Prep-authored exam-style questions and rationales,
              study notes and graphics. Officially released board papers remain the
              material of their issuing bodies (PMDC, UHS, NUMS, HEC and others) and
              are labelled by sitting; nothing here claims ownership of an examining
              body&apos;s paper or logo. Imported third-party compilations whose
              republication permission is not documented ({TOPICALS_RIGHTS_HELD_COUNT.toLocaleString("en-US")}{" "}
              classified rows) are quarantined offline under a default-deny public
              manifest — de-branding a row is never treated as permission to publish it.
            </p>
          </section>

          <section className="glass-tile-glow rounded-[var(--radius-lg)] p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-2">
              What you may not do
            </h2>
            <ul className="space-y-2 text-sm text-[var(--color-text-secondary)] leading-relaxed list-disc pl-5">
              <li>
                Copy, scrape, download or reuse the website&apos;s design, code or
                content to build another website or product.
              </li>
              <li>
                Republish our questions, notes, essays or passages on any other
                platform.
              </li>
              <li>
                Sell, resell or redistribute any part of this website or its
                content.
              </li>
              <li>
                Claim this website or its content as your own.
              </li>
            </ul>
          </section>

          <section className="glass-tile-glow rounded-[var(--radius-lg)] p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-2">
              Permission for students
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Registered students may use the website and its materials for
              their own personal study and exam preparation only. Personal use
              does not include copying the content to other websites,
              distributing it to others, or using it commercially.
            </p>
          </section>

          <section className="glass-tile-glow rounded-[var(--radius-lg)] p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-2">
              Enforcement
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              We actively monitor for unauthorised copying. Violations may
              result in a formal takedown notice, account termination, and
              legal action under applicable copyright law.
            </p>
          </section>

          <section id="editorial" className="glass-tile-glow scroll-mt-28 rounded-[var(--radius-lg)] p-6 sm:p-8">
            <h2 className="mb-2 text-lg font-bold text-[var(--color-text-primary)]">
              Editorial standards &amp; corrections
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              <p>
                <strong className="text-[var(--color-text-primary)]">Originals vs past papers:</strong>{" "}
                MED Prep-authored items model the official blueprint and carry no past-paper year tag.
                Only released sittings are called past papers; memory-based recalls and source-file
                year labels are named for what they are.
              </p>
              <p>
                <strong className="text-[var(--color-text-primary)]">Syllabus &amp; key control:</strong>{" "}
                Exam shapes and dated claims follow official PMDC, NUMS and HEC documents and carry a
                checked-on date. New original batches require four distinct options, one verified key,
                a worked rationale and balanced answer letters; unkeyed or disputed-key rows are never
                presented as verified complete.
              </p>
              <p>
                <strong className="text-[var(--color-text-primary)]">How corrections work:</strong>{" "}
                Send the question&apos;s stable key (shown in review / copied from the practice screen) or
                page URL, what looks wrong, and the syllabus or primary reference. We hold or fix the
                item rather than patching copy silently, re-run readiness and freshness checks, and
                bump the site&apos;s content-reviewed date when material changes.
              </p>
              <p>
                <strong className="text-[var(--color-text-primary)]">Rights &amp; takedown first:</strong>{" "}
                If you own material that appears here without permission, message us with the URL or
                question key and proof of ownership. Disputed rows are held first while provenance is
                checked, then removed or kept only with documented permission.
              </p>
            </div>
          </section>

          <section id="contact" className="glass-tile-glow scroll-mt-28 rounded-[var(--radius-lg)] p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-2">
              Contact
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              For a content correction, rights/takedown notice or reuse request, use the Give feedback button on any page or contact us directly:
            </p>
            {WHATSAPP && (
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-3 bg-[var(--whatsapp)] text-[var(--color-text-inverse)] font-semibold px-5 py-2.5 rounded-[var(--radius-md)] hover:bg-[var(--whatsapp-deep)] transition-colors text-sm"
              >
                <WhatsAppIcon className="w-4 h-4" /> Contact on WhatsApp
              </a>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
