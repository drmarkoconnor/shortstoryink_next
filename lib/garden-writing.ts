// Guest exercises live only in memory in this document. They never join account drafts.
export type Exercise = {
	text: string
	first?: string
	exported?: string
	awaitingConfirmation?: boolean
	message?: string
}

export type Exercises = ReadonlyMap<string, Exercise>

type ExerciseAction =
	| { prompt: string; type: 'write'; text: string }
	| { prompt: string; type: 'revise' }
	| { prompt: string; type: 'export'; text: string; success: boolean; awaitingConfirmation?: boolean; message: string }

export function exerciseText({ text, first }: Exercise) {
	if (first === undefined || first === text) return text
	if (!text.trim()) return first
	return `First version\n\n${first}\n\nSecond version\n\n${text}`
}

export function needsCopy(exercise: Exercise) {
	const content = exerciseText(exercise)
	return Boolean(content.trim()) && content !== exercise.exported
}

export function updateExercises(exercises: Exercises, action: ExerciseAction): Exercises {
	const current = exercises.get(action.prompt) ?? { text: '' }
	let next: Exercise
	switch (action.type) {
		case 'write':
			next = { ...current, text: action.text, message: undefined, awaitingConfirmation: false }
			break
		case 'revise':
			if (!current.text.trim() || current.first !== undefined) return exercises
			next = { ...current, first: current.text, message: undefined, awaitingConfirmation: false }
			break
		case 'export':
			// Clipboard access may finish after the writer has continued typing.
			if (exerciseText(current) !== action.text) return exercises
			next = {
				...current, exported: action.success ? action.text : current.exported,
				awaitingConfirmation: action.awaitingConfirmation, message: action.message,
			}
	}
	return new Map(exercises).set(action.prompt, next)
}
