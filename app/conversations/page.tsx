import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { conversations } from '@/lib/conversations'
import styles from './conversations.module.css'

export const metadata: Metadata = {
	title: 'Literary conversations · shortstory.ink',
	description: 'Short readings, performances and creative writing exercises on point of view, metaphor and the revealing detail.',
}

export default function ConversationsPage() {
	return (
		<>
			<header className={styles.opening}>
				<h1>Literary <em>conversations</em></h1>
				<p>Read a few lines two ways. Listen for the difference, then try it in your own story.</p>
			</header>
			<ul className={styles.collection}>
				{conversations.map((item, index) => (
					<li key={item.slug}>
						<Link href={`/conversations/${item.slug}`} className={styles.feature}>
							<Image
								src={item.image} width={1774} height={887} alt=""
								sizes="(max-width: 779px) 94vw, (max-width: 1340px) 30vw, 390px"
								priority={index === 0}
							/>
							<p className={styles.label}>{item.theme}</p>
							<h2>{item.title}</h2>
							<p className={styles.byline}>{item.byline}</p>
							<span className={styles.follow}>Read and write <span aria-hidden="true">→</span></span>
						</Link>
					</li>
				))}
			</ul>
			<footer className={styles.endnote}>
				<p>Prefer to begin with a picture?</p>
				<Link href="/#garden" className={styles.follow}>Visit the story garden <span aria-hidden="true">→</span></Link>
			</footer>
		</>
	)
}
