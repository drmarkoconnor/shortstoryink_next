'use client'

import { useRef, useState } from 'react'
import { conversations } from '@/lib/conversations'
import {
	durations, handoutText, planWorkshop,
	type Duration, type Prompts, type Stage,
} from '@/lib/planner/workshop'
import styles from './planner.module.css'

type Suggest = (slug: string, duration: Duration) => Promise<Prompts | { error: string }>

function Variation({
	suggest, apply,
}: {
	suggest?: () => ReturnType<Suggest>
	apply: (prompts: Prompts) => void
}) {
	const [busy, setBusy] = useState(false)
	const [idea, setIdea] = useState<Prompts>()
	const [message, setMessage] = useState('')

	async function request() {
		if (!suggest || busy) return
		setMessage('')
		setBusy(true)
		try {
			const result = await suggest()
			if ('error' in result) setMessage(result.error)
			else setIdea(result)
		} catch {
			setMessage('The suggestion was unavailable. Your plan is unchanged.')
		} finally {
			setBusy(false)
		}
	}

	return (
		<details className={styles.fold}>
			<summary>Try an AI variation</summary>
			{!suggest ? <p>AI suggestions are unavailable here. You can still adapt the question and exercise yourself.</p> : <>
				<p>Ask OpenAI for a different question and exercise. Only the published lesson material and times are sent. Your edits stay here. API usage may incur a charge.</p>
				<button type="button" className="studio-secondary mt-3" disabled={busy} onClick={request}>
					{busy ? 'Preparing a variation…' : 'Suggest a variation'}
				</button>
				<div aria-live="polite">
					{message && <p>{message}</p>}
					{idea && <>
						<p className="studio-eyebrow">AI suggestion · Review before use</p>
						<p>{idea.question}</p>
						<p>{idea.exercise}</p>
						<button type="button" className="studio-link mt-4" disabled={busy} onClick={() => {
							apply(idea)
							setIdea(undefined)
							setMessage('Question and exercise updated. You can edit both above.')
						}}>Replace both prompts with this variation</button>
					</>}
				</div>
			</>}
		</details>
	)
}

// The handout and the projected view receive only the material intended for writers.
function StageContent({ stage }: { stage: Stage }) {
	const { comparison } = stage
	return (
		<>
			{comparison && <div className={styles.lines}>
				<blockquote>{comparison.original}<cite>{comparison.attribution}</cite></blockquote>
				<blockquote>{comparison.variation}<cite>Workshop variation</cite></blockquote>
			</div>}
			<p className={styles.prompt}>{stage.prompt}</p>
			{stage.sources && <ul className={styles.sources}>
				{stage.sources.map(source => <li key={source.href}>
					<a target="_blank" rel="noopener noreferrer" href={source.href} title="Opens in a new tab">{source.label}</a>
					<span>{source.href}</span>
				</li>)}
			</ul>}
		</>
	)
}

function Presentation({ title, stages, reflection }: { title: string, stages: Stage[], reflection: string }) {
	const dialog = useRef<HTMLDialogElement>(null)
	const [index, setIndex] = useState(0)
	const current = stages[index]
	function move(delta: number) {
		setIndex(previous => Math.max(0, Math.min(stages.length - 1, previous + delta)))
		dialog.current?.scrollTo(0, 0)
	}
	return (
		<>
			<button type="button" className="studio-primary" onClick={() => {
				setIndex(0)
				dialog.current?.showModal()
				dialog.current?.scrollTo(0, 0)
			}}>Present to the group</button>
			<dialog
				ref={dialog}
				aria-label="Workshop presentation"
				className={styles.slides}
				onKeyDown={event => {
					if (event.key === 'ArrowLeft') move(-1)
					if (event.key === 'ArrowRight') move(1)
				}}
			>
				<header>
					<p className="studio-eyebrow">{title}</p>
					<button className="studio-secondary" onClick={() => dialog.current?.close()}>End presentation</button>
				</header>
				<section aria-live="polite" aria-atomic="true">
					<p className="studio-eyebrow">Step {index + 1} of {stages.length} · {current.minutes} min</p>
					<h2 className="literary-title">{current.title}</h2>
					<StageContent stage={current} />
					{index === stages.length - 1 && <p className={styles.reflection}>{reflection}</p>}
				</section>
				<footer>
					<button className="studio-secondary" disabled={index === 0} onClick={() => move(-1)}>← Previous</button>
					{index < stages.length - 1
						? <button className="studio-primary" onClick={() => move(1)}>Next step →</button>
						: <button className="studio-primary" onClick={() => move(-index)}>Back to the start</button>}
				</footer>
			</dialog>
		</>
	)
}

function CopyHandout({ text }: { text: string }) {
	const [status, setStatus] = useState<'copy' | 'done' | 'manual'>('copy')
	return (
		<>
			<button type="button" className="studio-secondary" aria-live="polite" onClick={async () => {
				try {
					await navigator.clipboard.writeText(text)
					setStatus('done')
				} catch {
					setStatus('manual')
				}
			}}>{status === 'done' ? 'Handout copied' : 'Copy handout'}</button>
			{status === 'manual' && <label className="w-full text-sm">
				Choose Copy from your device’s menu to keep this text.
				<textarea className="course-input" rows={5} value={text} readOnly onFocus={e => e.target.select()} />
			</label>}
		</>
	)
}

export function WorkshopDesigner({ suggestAction }: { suggestAction?: Suggest }) {
	const [selected, setSelected] = useState(conversations[0])
	const [duration, setDuration] = useState<Duration>(60)
	const [edits, setEdits] = useState<Record<string, Prompts>>({})
	const { slug, title, theme, reflection } = selected
	const prompts = edits[slug] ?? { question: selected.question, exercise: selected.exercise }
	function update(next: Prompts) {
		setEdits(previous => ({ ...previous, [slug]: next }))
	}
	const stages = planWorkshop(selected, duration, prompts)
	const handout = handoutText(title, stages, reflection)

	return (
		<div className={styles.designer}>
			<div className={styles.controls}>
				<label className="block">
					Literary conversation
					<select className="course-input" value={slug}
						onChange={event => setSelected(conversations[event.target.selectedIndex])}>
						{conversations.map(lesson => <option key={lesson.slug} value={lesson.slug}>{lesson.title}</option>)}
					</select>
				</label>
				<fieldset className="my-6">
					<legend>Workshop length</legend>
					<div className="mt-2 flex flex-wrap gap-5">
						{durations.map(value => <label key={value} className="flex items-center gap-2 py-2">
							<input type="radio" name="duration" value={value} checked={duration === value}
								onChange={() => setDuration(value)} />
							{value} min
						</label>)}
					</div>
				</fieldset>
				<label className="block">
					Discussion question
					<textarea className="course-input" rows={4} value={prompts.question}
						onChange={event => update({ ...prompts, question: event.target.value })} />
				</label>
				<label className="mt-5 block">
					Writing exercise
					<textarea className="course-input" rows={5} value={prompts.exercise}
						onChange={event => update({ ...prompts, exercise: event.target.value })} />
				</label>
				<p className="mt-2 text-sm text-studio-muted">An empty field uses the original prompt.</p>
				<button type="button" className="studio-link my-3 py-2"
					onClick={() => update({ question: selected.question, exercise: selected.exercise })}>
					Restore both original prompts
				</button>
				<Variation key={slug + duration} apply={update}
					suggest={suggestAction ? () => suggestAction(slug, duration) : undefined} />
				<details key={slug} className={styles.fold}>
					<summary>Tutor’s notes · For you only</summary>
					<p>{selected.introduction}</p>
					<p>Invite two readings of the same line before offering your own.</p>
					<p>{selected.interpretation}</p>
					<a className="studio-link mt-4 inline-block" target="_blank" rel="noopener noreferrer"
						href={'/conversations/' + slug}>Open the full conversation →</a>
				</details>
			</div>

			<div className={styles.page}>
				<div className={styles.actions}>
					<Presentation title={title} stages={stages} reflection={reflection} />
					<button type="button" className="studio-secondary" onClick={() => window.print()}>Print handout</button>
					<CopyHandout key={handout} text={handout} />
				</div>
				<article className={styles.paper} aria-label="Writer’s handout">
					<p className="studio-eyebrow">shortstory.ink · {theme} · {duration} min</p>
					<h2 className="literary-title text-4xl mt-3 mb-5">{title}</h2>
					{stages.map(stage => <section key={stage.title}>
						<h3 className="literary-title">
							{stage.title} <span>{stage.minutes} min</span>
						</h3>
						<StageContent stage={stage} />
					</section>)}
					<p className={styles.reflection}>{reflection}</p>
				</article>
			</div>
		</div>
	)
}
