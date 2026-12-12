import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { GardenHeader } from '@/components/garden/header'
import { Experiments } from './experiments'
import styles from './laboratory.module.css'

export const metadata: Metadata = {
	title: 'Sentence laboratory | shortstory.ink',
	description: 'Try six ways of telling a story on a railway platform. Listen to the sentences, follow an edit and write two versions of your own.',
}

export default function SentenceLaboratory() {
	return (
		<div className={styles.paper}>
			<GardenHeader />
			<main className={styles.folio} id="main-content">
				<header className={styles.title}>
					<div>
						<p className={styles.label}>An exercise in close reading</p>
						<h1>Sentence <em>laboratory</em></h1>
						<p>One platform, two cups of tea. Change one thing about the telling and see what happens to Nell.</p>
					</div>
					<Image src="/illustrations/railway-platform.webp" alt="Travellers waiting on the railway platform."
						width={1774} height={887} sizes="(min-width: 780px) 38vw, 92vw" priority />
				</header>
				<Experiments />
				<footer className={styles.footer}>
					<Link href="/#garden">Return to the story garden</Link>
					<Link href="/conversations">Literary conversations →</Link>
				</footer>
			</main>
		</div>
	)
}
