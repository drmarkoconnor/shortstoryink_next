'use client'

import { useEffect, useRef, useState } from 'react'
import { WritingDesk } from '@/components/garden/writing-desk'
import styles from './laboratory.module.css'

const experiments = [
	{
		label: 'Viewpoint',
		a: 'As she took the lids off both teas, Nell wondered why the man at the kiosk was watching her.',
		b: 'The man at the kiosk wondered why Nell was taking the lids off both teas.',
		question: 'In each version, who gets to be a mystery?',
		note: 'In A I’m suspicious of the man. In B I share his curiosity. Does Nell want the tea to cool, or does she want him to ask her why?',
		prompt: 'Give two strangers a small transaction. Describe it through the eyes of the first person. Try again from the other side of the counter.',
	},
	{
		label: 'Tense',
		a: 'The guard raised his whistle. Nell put the teas down and ran.',
		b: 'The guard raises his whistle. Nell puts the teas down and runs.',
		question: 'In which version do you think she might still catch the train?',
		note: 'The present tense makes me want to call out to her. The past makes me think somebody already knows whether she made it. You might hear both as equally urgent.',
		prompt: 'Write the moment somebody decides to run. Switch from past to present or the other way round. Keep the verbs and their order as close as you can.',
	},
	{
		label: 'Distance',
		a: 'Nell wondered why he had chosen today, of all days, to be punctual.',
		b: 'Why had he chosen today, of all days, to be punctual?',
		question: 'At what point do you start hearing Nell’s own voice?',
		note: 'Without “Nell wondered”, her impatience seems to reach us directly. In a passage told in the third person, slipping into her idiom like this is one way to use free indirect discourse.',
		prompt: 'Let a character think something rather unkind. Try it once with “she thought” and once without. Can the reader still tell whose thought it is?',
	},
	{
		label: 'Rhythm',
		a: 'She waited for the train, for the doors to open, for the last passenger to step down.',
		b: 'She waited for the train. For the doors to open. For the last passenger to step down.',
		question: 'Where did you take a breath? Which wait feels longer?',
		note: 'The commas carry me towards the end in one long breath. The full stops give Nell three separate chances to be disappointed. I’d read these aloud before choosing.',
		prompt: 'Write about waiting for something in a single sentence. Break the sentence into fragments. Read both versions aloud and listen for the change of pace.',
	},
	{
		label: 'Concrete detail',
		a: 'By half past three, Nell was beginning to feel foolish.',
		b: 'By half past three, Nell had hidden the second tea behind her handbag.',
		question: 'What do you find yourself inventing about the people around Nell?',
		note: 'A names the feeling and moves on. B makes me look about for an audience. The handbag might be enough to suggest embarrassment, but I can also imagine Nell saving a seat.',
		prompt: 'Name a feeling in one sentence. Now let a physical action suggest it. What can a stranger on the platform see?',
	},
	{
		label: 'Unreliable narrator',
		a: 'I thought he might come. I bought two teas.',
		b: 'I knew perfectly well he wouldn’t come. I bought two teas.',
		question: 'How would you explain the second cup? Do you believe Nell’s account?',
		note: '“Perfectly well” sounds a touch too emphatic to me. Yet perhaps Nell always drinks two cups. An unreliable narrator can be mistaken about her own motives without telling a deliberate lie.',
		prompt: 'Let a narrator insist on something. In the next sentence give us one small reason to doubt it. Leave room for an innocent explanation.',
	},
]

const edits = [
	{
		name: 'First thoughts',
		line: 'Nell was embarrassed to be seen alone with two cups of tea.',
		note: 'I like the two cups. Can I trust them to do more of the work? I’ll try cutting the explanation and giving Nell something to do.',
	},
	{
		name: 'Try a gesture',
		line: 'Nell pushed the second cup of tea behind her handbag.',
		note: '“Pushed” gives me a flash of temper. I’m less sure about the silence around her. Perhaps a voice would tell us why she moves the cup.',
	},
	{
		name: 'Let someone speak',
		line: '“Still here, love?” Nell eased the second cup behind her handbag.',
		note: '“Still” lets us feel the time she’s spent here. “Eased” makes the gesture furtive. I miss the little flash of temper, though. Which verb would you keep?',
	},
]

type Version = 'A' | 'B'

function useReading() {
	const current = useRef<SpeechSynthesisUtterance | null>(null)
	const [playing, setPlaying] = useState<Version | null>(null)
	const [unavailable, setUnavailable] = useState(false)

	useEffect(() => {
		if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) setUnavailable(true)
		return () => {
			if (current.current) {
				current.current = null
				window.speechSynthesis.cancel()
			}
		}
	}, [])

	function stop() {
		if (!current.current) return
		current.current = null
		window.speechSynthesis.cancel()
		setPlaying(null)
	}

	function read(version: Version, sample: string) {
		stop()
		if (playing === version) return
		try {
			const utterance = new SpeechSynthesisUtterance(sample)
			utterance.lang = 'en-GB'
			utterance.rate = 0.93
			utterance.onend = () => {
				if (current.current !== utterance) return
				current.current = null
				setPlaying(null)
			}
			utterance.onerror = () => {
				if (current.current !== utterance) return
				current.current = null
				setPlaying(null)
				setUnavailable(true)
			}
			current.current = utterance
			setPlaying(version)
			window.speechSynthesis.speak(utterance)
		} catch {
			current.current = null
			setPlaying(null)
			setUnavailable(true)
		}
	}

	return { read, stop, playing, unavailable }
}

export function Experiments() {
	const [choice, setChoice] = useState(0)
	const [step, setStep] = useState(0)
	const { read, stop, playing, unavailable } = useReading()
	const lesson = experiments[choice]
	const edit = edits[step]

	return (
		<>
			<fieldset className={styles.options}>
				<legend className="sr-only">Choose one aspect of the writing to explore</legend>
				{experiments.map(({ label }, index) => (
					<label key={label}>
						<input type="radio" name="technique" checked={choice === index} onChange={() => {
							stop()
							setChoice(index)
						}} />
						<span>{label}</span>
					</label>
				))}
			</fieldset>

			<section aria-label="Compare the two versions">
				<div className={styles.pair}>
					{(['A', 'B'] as const).map(version => {
						const sample = version === 'A' ? lesson.a : lesson.b
						const active = playing === version
						return (
							<div key={version}>
								<div className={styles.caption}>
									<h2 className={styles.label}>Version {version}</h2>
									{!unavailable && (
										<button type="button" onClick={() => read(version, sample)}
											aria-label={(active ? 'Stop reading ' : 'Listen to ') + 'version ' + version}>
											<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
												<path d={active ? 'M3 3h10v10H3Z' : 'M3 1 14 8 3 15Z'} />
											</svg>
											{active ? 'Stop' : 'Listen'}
										</button>
									)}
								</div>
								<p>{sample}</p>
							</div>
						)
					})}
				</div>
				<p className={styles.audioHint} role="status">
					{unavailable ? 'No reading voice available here. Try saying each version aloud.' : 'Hear each example in your device’s reading voice.'}
				</p>
				<div className={styles.reader}>
					<h2 aria-live="polite">{lesson.question}</h2>
					<details key={choice}>
						<summary>One way to read it</summary>
						<p>{lesson.note}</p>
					</details>
					<p>{lesson.prompt}</p>
					<div onClickCapture={stop}><WritingDesk prompt={lesson.prompt} label="Try it in your own words" /></div>
				</div>
			</section>

			<section className={styles.edit} aria-labelledby="edit-heading">
				<div>
					<p className={styles.label}>At the editor’s desk</p>
					<h2 id="edit-heading">A second cup</h2>
					<p>Follow one sentence through three drafts. Go back and see what you miss.</p>
					<div className={styles.steps}>
						{edits.map(({ name }, index) => (
							<button type="button" key={name} aria-label={'Draft ' + (index + 1) + '. ' + name}
								aria-pressed={index === step} onClick={() => {
									stop()
									setStep(index)
								}}>{index + 1}</button>
						))}
					</div>
				</div>
				<div aria-live="polite" aria-atomic="true">
					<h3 className={styles.label}>{edit.name}</h3>
					<p className={styles.line}>{edit.line}</p>
					<p className={styles.note}>{edit.note}</p>
				</div>
			</section>
		</>
	)
}
