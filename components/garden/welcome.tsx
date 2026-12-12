'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import s from './home.module.css'

const greeting = [
	'Welcome to shortstory.ink, a small writing studio with Mark O’Connor.',
	'Take the woman on the park bench. She’s moved a paper bag a few inches, and already we’re wondering who’s late.',
	'Try a sentence of your own. You can keep it to yourself, or, if you’re a member, take it into the studio for a close reading with Mark. A sentence is enough to begin.',
]

export function Welcome() {
	const modal = useRef<HTMLDialogElement>(null)
	const current = useRef<SpeechSynthesisUtterance | null>(null)
	const [state, setState] = useState<'ready' | 'playing' | 'unavailable'>('ready')
	useEffect(() => () => {
		if (current.current) {
			current.current = null
			window.speechSynthesis.cancel()
		}
	}, [])

	function stop() {
		if (current.current) {
			current.current = null
			window.speechSynthesis.cancel()
		}
		setState('ready')
	}

	function play() {
		if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
			setState('unavailable')
			return
		}
		try {
			const voice = new SpeechSynthesisUtterance(greeting.join(' '))
			voice.lang = 'en-GB'
			voice.voice = window.speechSynthesis.getVoices().find(v => v.lang === 'en-GB' && v.localService) ?? null
			voice.rate = .94
			current.current = voice
			const finish = (event: SpeechSynthesisEvent) => {
				if (current.current !== voice) return
				current.current = null
				setState(event.type === 'error' ? 'unavailable' : 'ready')
			}
			voice.onend = finish
			voice.onerror = finish
			setState('playing')
			window.speechSynthesis.speak(voice)
		} catch {
			current.current = null
			setState('unavailable')
		}
	}

	return <>
		<button type="button" className={s.welcome} aria-haspopup="dialog"
			onClick={() => { modal.current?.showModal(); play() }}>
			<Image src="/garden/tutor.webp" width={416} height={492} unoptimized alt="" className={s.tutor} />
			<span className={s.welcomeLabel}>
				<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" strokeWidth="1.4" /><path fill="currentColor" d="M16 12l12 8-12 8Z" /></svg>
				<span>Meet your tutor<i>Listen to a welcome</i></span>
			</span>
		</button>
		<dialog className={s.introduction} ref={modal} aria-labelledby="meet-title" onClose={stop}>
			<button className={s.close} onClick={() => modal.current?.close()}>Close ×</button>
			<div className={s.host} data-speaking={state === 'playing'}>
				<Image src="/garden/tutor.webp" width={416} height={492} unoptimized alt="Illustrated studio guide" />
				<div><p className={s.kicker}>Your tutor</p><h2 id="meet-title">Mark O’Connor</h2></div>
			</div>
			{greeting.map(line => <p key={line}>{line}</p>)}
			<div className={s.audio}>
				{state !== 'unavailable' && <button className={s.action} onClick={state === 'playing' ? stop : play}>
					{state === 'playing' ? 'Stop reading' : 'Listen again'}
				</button>}
				<span role="status">{state === 'unavailable' ? 'Audio is unavailable on this device. The full welcome is above.' : 'Illustrated guide · Narrated by your device'}</span>
			</div>
		</dialog>
	</>
}
