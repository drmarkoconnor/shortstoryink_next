import type { Conversation } from '@/lib/conversations'

export const durations = [30, 60, 90] as const
export type Duration = (typeof durations)[number]
export type Prompts = Pick<Conversation, 'question' | 'exercise'>
export type Stage = {
	title: string
	prompt: string
	minutes: number
	sources?: Conversation['sources']
	comparison?: Pick<Conversation, 'original' | 'attribution' | 'variation'>
}

// Leave enough uninterrupted time for the longest listening extract even in a short workshop.
const timings = {
	30: [2, 6, 4, 9, 4, 5],
	60: [4, 10, 8, 16, 10, 12],
	90: [6, 14, 12, 24, 16, 18],
} as const

export function planWorkshop(conversation: Conversation, duration: Duration, edits: Prompts): Stage[] {
	const [arrive, read, discuss, write, share, revise] = timings[duration]
	return [
		{
			title: 'Settle in',
			prompt: 'Recall a small detail you noticed today. Give it one sentence in your notebook.',
			minutes: arrive,
		},
		{
			title: 'Read or listen',
			prompt: 'Choose a short passage or clip together. Which detail would you like to return to?',
			minutes: read,
			sources: conversation.sources,
		},
		{
			title: 'Look closer',
			prompt: edits.question.trim() || conversation.question,
			minutes: discuss,
			comparison: { original: conversation.original, attribution: conversation.attribution, variation: conversation.variation },
		},
		{
			title: 'Write privately',
			prompt: edits.exercise.trim() || conversation.exercise,
			minutes: write,
		},
		{
			title: 'Where did it turn?',
			prompt: 'Read to a partner if you like. Ask which words changed their first impression. Working alone? Mark the turn in your own draft.',
			minutes: share,
		},
		{
			title: 'Try a second draft',
			prompt: conversation.revision,
			minutes: revise,
		},
	]
}

export function handoutText(title: string, stages: Stage[], reflection: string) {
	return [
		'shortstory.ink  ·  ' + title,
		...stages.map(stage => [
			stage.title + '  ·  ' + stage.minutes + ' min',
			...(stage.comparison ? [
				stage.comparison.original + ' — ' + stage.comparison.attribution,
				stage.comparison.variation + ' — Workshop variation',
			] : []),
			stage.prompt,
			...(stage.sources?.map(source => source.label + ' — ' + source.href) ?? []),
		].join('\n')),
		'Take away\n' + reflection,
	].join('\n\n')
}
