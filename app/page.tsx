import Image from 'next/image'
import Link from 'next/link'
import { GardenHeader } from '@/components/garden/header'
import { StoryGarden } from '@/components/garden/story-garden'
import { conversations } from '@/lib/conversations'
import s from '@/components/garden/home.module.css'

function Sprig() {
	return <div className={s.sprig} aria-hidden="true">
		<svg viewBox="0 0 48 32" fill="currentColor">
			<path d="M4 30L39 6" stroke="currentColor" strokeWidth="1.5" />
			<path d="M13 24Q5 13 16 6Q20 15 13 24M16 23Q27 18 34 27Q24 29 16 23M23 17Q18 6 28 2Q30 11 23 17M25 16Q36 12 41 19Q33 22 25 16M32 11Q36 1 46 2Q43 9 32 11"/>
		</svg>
	</div>
}

export default function HomePage() {
	return <div className={s.page}>
		<GardenHeader />
		<main className={s.sheet}>
			<StoryGarden>
				<section aria-labelledby="read-title" className={s.read}>
					<Sprig />
					<div className={s.chapter}>
						<h2 id="read-title">Literary conversations</h2>
						<Link href="/conversations" className={s.textLink}>Explore all <span aria-hidden="true">→</span></Link>
					</div>
					<div className={s.lessons}>
						{conversations.map(item => (
							<Link key={item.slug} href={'/conversations/' + item.slug}>
								<Image alt="" src={item.image} width={500} height={250} sizes="(max-width: 650px) 90vw, 30vw" />
								<p className={s.kicker}>{item.theme}</p>
								<h3>{item.title}</h3>
								<p>{item.byline}</p>
							</Link>
						))}
					</div>
					<Link href="/sentence-laboratory" className={s.lab}>
						<span className={s.kicker}>Sentence laboratory</span>
						<span>Two cups of tea on a railway platform. Six ways to tell the story.</span>
						<span className={s.textLink}>Try an edit →</span>
					</Link>
				</section>
			</StoryGarden>
			<section className={s.about} id="about">
				<Sprig />
				<div>
					<div>
						<p className={s.kicker}>About the studio</p>
						<h2>A close reading of your work</h2>
					</div>
					<div>
						<p>Shortstory.ink is a small creative writing workshop for adults, led by Mark O’Connor. Anyone can try the exercises here. Copy or download your words before you leave the page.</p>
						<p>Inside the invitation-only studio, keep a private notebook, bring a draft for a close read and find comments beside the words that prompted them. Keep each version as you revise. You decide when to share a piece with other writers.</p>
						<div className={s.actions}>
							<Link href="/auth/sign-in" className={s.action}>Enter the studio →</Link>
							<Link href="/guide/new-writers" className={s.textLink}>See how it works →</Link>
						</div>
					</div>
				</div>
			</section>
		</main>
		<footer className={s.footer}>
			<span>shortstory.<i>ink</i></span><i>A practice of attention</i><a href="#opening">Back to the start ↑</a>
		</footer>
	</div>
}
