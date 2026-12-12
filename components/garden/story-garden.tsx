'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { gardenScenes } from '@/lib/garden-scenes'
import { Welcome } from './welcome'
import { WritingDesk } from './writing-desk'
import s from './home.module.css'

function InkLine() {
	return <span className={s.flourish} aria-hidden="true">
		<svg viewBox="0 0 400 44" fill="none">
			<path d="M2 33C74 0 137 4 221 24S362 43 398 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" pathLength="1" />
		</svg>
		<span className={s.pen}>
			<Image alt="" src="/garden/pen.webp" width={724} height={714} unoptimized priority />
		</span>
	</span>
}

function SceneArt({ index }: {index: number}) {
	const scene = gardenScenes[index]
	return <div className={s.art} key={scene.id} data-park={index === 0}>
		<Image className={s.painting} alt={scene.alt} src={scene.src} priority={index === 0} unoptimized fill />
		{index === 0 && <svg className={s.swallows} viewBox="0 0 200 150" fill="currentColor" aria-hidden="true">
			<defs>
				<path id="swallow" d="M0 0Q9 -13 24 1Q31 -13 48 -9Q32 -7 26 7L30 13L23 9L17 13L20 6Q12 -3 0 0Z"/>
			</defs>
			<g transform="translate(73 25) scale(.53) rotate(-15)"><use href="#swallow" /></g>
			<g transform="translate(126 97) scale(.67) rotate(19)"><use href="#swallow" /></g>
			<g transform="translate(79 126) scale(.38) rotate(-5)"><use href="#swallow" /></g>
		</svg>}
	</div>
}

export function StoryGarden({ children }: { children: React.ReactNode }) {
	const [index, setIndex] = useState(0)
	const [skip, setSkip] = useState(false)
	const scene = gardenScenes[index]
	const title = useRef<HTMLHeadingElement>(null)

	function choose(next: number, fromGarden = false) {
		setIndex((next + gardenScenes.length) % gardenScenes.length)
		if (fromGarden) {
			title.current?.focus({ preventScroll: true })
			document.getElementById('opening')?.scrollIntoView()
		}
	}

	return (
		<>
			<section id="opening" aria-label="Start a story" className={s.hero} data-still={skip}>
				<SceneArt index={index} />
				<div className={s.title}>
					<p className={s.kicker}>A creative writing studio</p>
					<h1 tabIndex={-1} ref={title}>Every story begins<br /><i>with noticing.</i></h1>
					<InkLine />
				</div>
				<div className={s.story}>
					<p className={s.opening} aria-live="polite" aria-atomic="true">
						<span className="sr-only">{scene.title}. </span>{scene.opening}
					</p>
					<div className={s.actions}>
						<WritingDesk prompt={scene.opening} className={s.action}>
							<svg viewBox="0 0 28 28" fill="#e5bf7c" aria-hidden="true">
								<path d="M1 27l8-10 1-7 1 4C16 4 19 2 27 1l-3 7-6 2 5 .1Q20 16 15 17l-3 1h4l-1 1-7 1-6 7z"/>
								<path d="M7 20L23 5" stroke="#294633" fill="none"/>
							</svg>
							Write the next sentence
						</WritingDesk>
						<button type="button" className={s.another} onClick={() => choose(index + 1)}>
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
								<path d="M3 11A9 9 0 0119 6L21 9M21 3v6h-6M21 13A9 9 0 015 18L3 15M3 21v-6h6" />
							</svg>
							Another scene
						</button>
					</div>
				</div>
				<Welcome />
				<div className={s.pager} role="group" aria-label="Story scenes">
					<button aria-label="Previous scene" onClick={() => choose(index - 1)}>←</button>
					<a href="#garden" aria-label={scene.title + '. Choose a setting'}><i>{scene.title}</i>
						<small>{String(index + 1).padStart(2, '0')} / {String(gardenScenes.length).padStart(2, '0')}</small>
					</a>
					<button aria-label="Next scene" onClick={() => choose(index + 1)}>→</button>
				</div>
				<button className={s.motion} onClick={() => setSkip(!skip)} aria-pressed={skip}>
					{skip ? 'Allow motion' : 'Pause motion'}
				</button>
			</section>
			{children}
			<section className={s.garden} id="garden" aria-labelledby="garden-title">
				<p className={s.kicker}>Six beginnings</p>
				<h2 id="garden-title">Story garden</h2>
				<p>Choose a setting. Follow one detail and see where it takes you.</p>
				<div className={s.six}>
					{gardenScenes.map((item, i) => (
						<button type="button" key={item.id} onClick={() => choose(i, true)}>
							<Image alt="" width={350} height={175} src={item.thumbnail} sizes="(max-width: 650px) 45vw, 28vw" />
							<b>{item.title} <span aria-hidden="true">→</span></b>
							<span>{item.detail}</span>
						</button>
					))}
				</div>
			</section>
		</>
	)
}
