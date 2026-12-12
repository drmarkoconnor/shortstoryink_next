import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { WritingDesk } from '@/components/garden/writing-desk'
import { conversations, getConversation } from '@/lib/conversations'
import styles from '../conversations.module.css'

type PageProps = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
	return conversations.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const item = getConversation((await params).slug)
	if (!item) notFound()
	return { title: `${item.title} · shortstory.ink`, description: item.introduction }
}

export default async function ConversationPage({ params }: PageProps) {
	const item = getConversation((await params).slug)
	if (!item) notFound()
	const next = conversations[(conversations.indexOf(item) + 1) % conversations.length]

	return (
		<>
			<Link href="/conversations" className={styles.back}>
				<span aria-hidden="true">←</span> All conversations
			</Link>
			<article>
				<header className={styles.lead}>
					<div>
						<p className={styles.label}>{item.theme}</p>
						<h1>{item.title}</h1>
						<p className={styles.byline}>{item.byline}</p>
						<p className={styles.intro}>{item.introduction}</p>
						<a href="#exercise" className={styles.follow}>Go straight to writing <span aria-hidden="true">↓</span></a>
					</div>
					<Image
						src={item.image} width={1774} height={887} alt="" priority
						sizes="(max-width: 779px) 94vw, (max-width: 1340px) 45vw, 575px"
					/>
				</header>

				<div className={styles.spread}>
					<section aria-labelledby="notice" className={styles.reading}>
						<h2 id="notice">Read it two ways</h2>
						<figure>
							<blockquote>{item.original}</blockquote>
							<figcaption>{item.attribution}</figcaption>
						</figure>
						<figure>
							<blockquote>{item.variation}</blockquote>
							<figcaption>Workshop variation</figcaption>
						</figure>
						<p>{item.question}</p>
						<details>
							<summary>One way to read it</summary>
							<p>{item.interpretation}</p>
						</details>
					</section>
					<aside aria-labelledby="sources" className={styles.sources}>
						<h2 id="sources">Read and listen</h2>
						<ul>
							{item.sources.map(source => (
								<li key={source.href}>
									<a href={source.href} target="_blank" rel="noopener noreferrer">
										<span>{source.label}<span className="sr-only"> (opens in a new tab)</span></span>
										<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
											<path d="M2 14 14 2M3 2h11v11" stroke="currentColor" strokeWidth="1.5" />
										</svg>
									</a>
								</li>
							))}
						</ul>
					</aside>
				</div>

				<section aria-labelledby="your-turn" id="exercise" className={styles.exercise}>
					<div>
						<h2 id="your-turn">Your turn</h2>
						<p>{item.exercise}</p>
						<div className={styles.start}>
							<WritingDesk prompt={item.exercise} revision={item.revision} label="Start writing" />
							<small>Private to this page. Copy or download your words before leaving.</small>
						</div>
					</div>
					<div>
						<h2>On a second reading</h2>
						<p>{item.revision}</p>
						<p><em>{item.reflection}</em></p>
					</div>
				</section>
			</article>
			<footer className={styles.endnote}>
				<p>Another conversation</p>
				<Link href={`/conversations/${next.slug}`} className={styles.follow}>
					{next.title} <span aria-hidden="true">→</span>
				</Link>
			</footer>
		</>
	)
}
