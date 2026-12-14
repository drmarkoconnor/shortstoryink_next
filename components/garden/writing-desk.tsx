'use client'

import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { exerciseText, needsCopy, updateExercises, type Exercises } from '@/lib/garden-writing'
import { countWords } from '@/lib/projects/model'
import styles from './writing-desk.module.css'

function WritingTimer() {
	const [endsAt, setEndsAt] = useState<number | null>(null)
	const [seconds, setSeconds] = useState(300)
	useEffect(() => {
		if (!endsAt) return
		const timer = window.setInterval(() => {
			const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
			setSeconds(remaining)
			if (!remaining) setEndsAt(null)
		}, 1000)
		return () => window.clearInterval(timer)
	}, [endsAt])

	return (
		<div className={styles.timer}>
			<span role="status">{seconds === 0 ? 'Five minutes up. Keep writing if you like.' : ''}</span>
			{endsAt && <span role="timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}
			<button type="button" className={styles.link} onClick={() => {
				setSeconds(300)
				setEndsAt(endsAt ? null : Date.now() + 300000)
			}}>
				{endsAt ? 'Stop timer' : 'Start 5 min timer'}
			</button>
		</div>
	)
}

// Client-only recovery for an unconfirmed route change. Never written to history or storage.
const interrupted = new Map<string, Exercises>()

function beforeUnload(event: BeforeUnloadEvent) {
	event.preventDefault()
	event.returnValue = true
}

function useLeaveWarning(path: string, exercises: Exercises) {
	const unsaved = Array.from(exercises.values()).some(needsCopy)
	const latest = useRef(exercises)
	useLayoutEffect(() => { latest.current = exercises }, [exercises])

	useLayoutEffect(() => {
		interrupted.delete(path)
		if (!unsaved) return

		let approved: { path: string; exercises: Exercises } | undefined
		// Internal Next links can leave the page without a native unload event.
		function followLink(event: MouseEvent) {
			if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
			const link = event.target instanceof Element ? event.target.closest('a[href]') : null
			if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
			if (link.origin !== location.origin || link.pathname === location.pathname) return
			if (window.confirm('Leave without keeping your writing? Copy or download your work first if you want to keep it.')) {
				approved = { path: link.pathname, exercises: latest.current }
			} else {
				event.preventDefault()
				event.stopPropagation()
			}
		}
		window.addEventListener('beforeunload', beforeUnload)
		document.addEventListener('click', followLink, true)
		return () => {
			// Next can unmount the desk before a popstate listener runs. At cleanup
			// the URL has moved, but path still identifies the exercise we left.
			const discarded = approved?.path === location.pathname && approved.exercises === latest.current
			if (location.pathname !== path && !discarded) {
				interrupted.set(path, new Map([...latest.current].filter(([, exercise]) => needsCopy(exercise))))
			}
			// Keep the unload warning on the index while an exercise awaits return.
			if (!interrupted.size) window.removeEventListener('beforeunload', beforeUnload)
			document.removeEventListener('click', followLink, true)
		}
	}, [path, unsaved])
}

export function WritingDesk({ prompt, revision, label = 'Write the next sentence', className, children }: {
	prompt: string
	revision?: string
	label?: string
	className?: string
	children?: ReactNode
}) {
	const id = useId()
	const dialog = useRef<HTMLDialogElement>(null)
	const writing = useRef<HTMLTextAreaElement>(null)
	const [open, setOpen] = useState(false)
	const path = usePathname()
	const [exercises, dispatch] = useReducer(updateExercises, path, key => interrupted.get(key) ?? new Map())
	const exercise = exercises.get(prompt) ?? { text: '' }
	const text = exerciseText(exercise)
	const words = countWords(exercise.text)
	const both = exercise.first !== undefined && Boolean(words) && exercise.first !== exercise.text
	useLeaveWarning(path, exercises)

	async function keep(method: 'copy' | 'download') {
		try {
			if (method === 'copy') {
				await navigator.clipboard.writeText(text)
			} else {
				const link = document.createElement('a')
				const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
				link.download = 'shortstory-writing.txt'
				link.href = url
				link.click()
				window.setTimeout(() => URL.revokeObjectURL(url), 30000)
			}
			dispatch({ prompt, type: 'export', text, success: method === 'copy', awaitingConfirmation: method === 'download', message: method === 'copy'
				? 'Copied. Paste your writing somewhere safe.'
				: 'Download requested. Check your files before leaving.' })
		} catch {
			dispatch({ prompt, type: 'export', text, success: false, message: method === 'copy'
				? 'Couldn’t copy. Try downloading or select your writing and copy it manually.'
				: 'Couldn’t download. Try copying your writing instead.' })
		}
	}

	return (
		<>
			<button type="button" className={className ?? styles.open} aria-haspopup="dialog" aria-controls={id} onClick={() => {
				dialog.current?.showModal()
				setOpen(true)
				writing.current?.focus()
			}}>{children ?? label}</button>
			<dialog id={id} className={styles.desk} ref={dialog} aria-labelledby={id + '-title'}
				aria-describedby={id + '-privacy'} onClose={() => setOpen(false)}>
				<div className={styles.heading}>
					<h2 id={id + '-title'}>A page of your own</h2>
					<button type="button" className={styles.close} onClick={() => dialog.current?.close()}>Close <span aria-hidden="true">×</span></button>
				</div>
				<p id={id + '-privacy'} className={styles.privacy}>Private to this tab. After Back or Forward within the studio, reopen this exercise to continue. Copy or download before leaving or reloading.</p>
				<p id={id + '-prompt'} className={styles.prompt}>{prompt}</p>
				{exercise.first !== undefined && (
					<details className={styles.first} key={prompt}>
						<summary>Compare with your first version</summary>
						<p tabIndex={0}>{exercise.first}</p>
					</details>
				)}
				<div className={styles.row}>
					<label htmlFor={id + '-writing'}>{exercise.first === undefined ? 'Your writing' : 'Second version'}</label>
					{open && <WritingTimer />}
				</div>
				<textarea id={id + '-writing'} ref={writing} rows={6}
					aria-describedby={exercise.first === undefined ? id + '-prompt' : `${id}-prompt ${id}-revision`}
					className={styles.paper} autoComplete="off" spellCheck={false} placeholder="A sentence is enough to begin."
					value={exercise.text} onChange={event => dispatch({ prompt, type: 'write', text: event.target.value })} />
				<div className={styles.row}>
					<span>{words} {words === 1 ? 'word' : 'words'}</span>
					{exercise.first === undefined && (
						<button type="button" className={styles.link} disabled={!words} onClick={() => {
							dispatch({ prompt, type: 'revise' })
							writing.current?.focus()
						}}>Try a second version</button>
					)}
				</div>
				<p id={id + '-revision'} className={styles.question} aria-live="polite">
					{exercise.first !== undefined && (revision ?? 'Which detail made you pause? Change one word and see what you imagine now.')}
				</p>
				<div className={styles.actions}>
					<button type="button" disabled={!text.trim()} onClick={() => keep('download')}>{both ? 'Download both' : 'Download text'}</button>
					<button type="button" disabled={!text.trim()} onClick={() => keep('copy')}>{both ? 'Copy both' : 'Copy text'}</button>
				</div>
				<p role="status" className={styles.status}>{exercise.message}</p>
				{exercise.awaitingConfirmation && needsCopy(exercise) && (
					<button type="button" className={styles.link} onClick={() => dispatch({
						prompt, type: 'export', text, success: true, message: 'Download confirmed.',
					})}>I’ve checked my download</button>
				)}
			</dialog>
		</>
	)
}
