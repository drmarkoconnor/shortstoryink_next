import type { Metadata } from 'next'
import Link from 'next/link'
import { GuideHero, GuideShell } from './guide-content'

export const metadata: Metadata = { title: 'How to use this site | shortstory.ink', description: 'A spacious walkthrough of writing, feedback and revision in shortstory.ink.' }
const chapters = [
 { number: '01', title: 'Make yourself at home', body: 'Create your account, confirm your email and find your way back to the studio.', href: 'getting-started', link: 'Getting started' },
 { number: '02', title: 'Bring one draft', body: 'Write or paste your piece, check its title and group, then submit it for a close read.', href: 'submitting', link: 'Submitting' },
 { number: '03', title: 'Read the response', body: 'Begin with the overview, then follow comments beside the words they refer to.', href: 'feedback', link: 'Reading feedback' },
 { number: '04', title: 'Return to the work', body: 'Start a new version while keeping the earlier manuscript and its feedback intact.', href: 'revising', link: 'Revising' },
]
export default function Page() {
 return <GuideShell activeHref="/guide/new-writers">
  <GuideHero kicker="How to use this site" title="One draft. A close reading. A new beginning." body="Try a sentence on the home page, or bring a piece you’ve already begun. If you’ve been invited into the studio, these four chapters will take you from your first draft to your next." />
  <section className="mb-12 border-l-2 border-studio-line pl-5">
   <h2 className="literary-title text-2xl">Just visiting?</h2>
   <p className="mt-3 max-w-[65ch] leading-7 text-studio-muted">
    You can write in the <Link href="/#garden" className="studio-link">Story Garden</Link> or
    explore <Link href="/conversations" className="studio-link">Literary conversations</Link> without an account.
    Try a second version and compare what changed.
   </p>
   <p className="mt-3 max-w-[65ch] leading-7 text-studio-muted">
    These exercises keep your words only in this page’s memory. <strong>Copy or download your writing
    before you leave, reload or sign in.</strong> The studio won’t save it to your account or send it to an editor.
   </p>
  </section>
  <section aria-label="The four guide chapters" className="pb-14">{chapters.map(chapter => <article key={chapter.number} className="guide-chapter-row">
   <p className="studio-eyebrow pt-2">{chapter.number}</p><div><h2 className="literary-title text-3xl">{chapter.title}</h2><p className="mt-4 max-w-[55ch] text-base leading-8 text-studio-muted">{chapter.body}</p></div><Link className="studio-secondary" href={`/guide/new-writers/${chapter.href}`}>{chapter.link} →</Link>
  </article>)}</section>
  <aside className="guide-next"><p className="studio-eyebrow">A little more context</p><h2 className="literary-title mt-4 text-3xl">What happens on your editor’s desk?</h2><p className="mt-5 max-w-[60ch] text-base leading-8 text-studio-muted">See how an editor reads your manuscript, adds notes to individual passages and returns the work to you privately.</p><Link href="/guide/new-writers/how-feedback-works" className="studio-secondary mt-6">See how feedback works →</Link></aside>
 </GuideShell>
}
