import { getConversation } from '@/lib/conversations'
import { planWorkshop, type Prompts } from './workshop'

// Only the public catalogue and fixed time choices can supply model input.
// No editor controls, notes, group information or student text belong here.
export function publicWorkshopInput(slug: unknown, duration: unknown) {
	if (typeof slug !== 'string') return null
	const lesson = getConversation(slug)
	if (!lesson || (duration !== 30 && duration !== 60 && duration !== 90)) return null
	const stages = planWorkshop(lesson, duration, lesson)
	return {
		title: lesson.title,
		theme: lesson.theme,
		reading: lesson.sources.map(source => source.label),
		introduction: lesson.introduction,
		discussion: stages[2],
		writing: stages[3],
		revision: lesson.revision,
	}
}

export function readVariation(data: unknown): Prompts | null {
	if (!data || typeof data !== 'object' || !('status' in data) || data.status !== 'completed'
		|| !('output' in data) || !Array.isArray(data.output)) return null
	const message = data.output.find(item => item?.type === 'message')
	if (!Array.isArray(message?.content) || message.content.length !== 1) return null
	const content = message.content[0]
	if (content?.type !== 'output_text' || typeof content.text !== 'string') return null
	try {
		const candidate = JSON.parse(content.text)
		if (typeof candidate?.question !== 'string' || typeof candidate?.exercise !== 'string') return null
		const question = candidate.question.trim()
		const exercise = candidate.exercise.trim()
		if (!question || !exercise || question.length > 400 || exercise.length > 800) return null
		return { question, exercise }
	} catch {
		return null
	}
}
