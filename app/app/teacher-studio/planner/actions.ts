'use server'

import { requireTeacher } from '@/lib/auth/get-current-profile'
import { publicWorkshopInput, readVariation } from '@/lib/planner/variation'
import type { Prompts } from '@/lib/planner/workshop'

// Limit accidental repeats in each warm function instance. This is not a global quota.
const recentRequests = new Map<string, number>()

export async function suggestVariation(slug: string, duration: number): Promise<Prompts | { error: string }> {
	const { user } = await requireTeacher()
	const input = publicWorkshopInput(slug, duration)
	if (!input) return { error: 'Choose a listed conversation and workshop length.' }
	const apiKey = process.env.OPENAI_API_KEY
	if (!apiKey) return { error: 'AI is unavailable. You can still edit the workshop below.' }

	const now = Date.now()
	for (const [teacher, time] of recentRequests) {
		if (now - time >= 30_000) recentRequests.delete(teacher)
	}
	if (recentRequests.has(user.id)) return { error: 'Please wait 30 seconds between suggestions.' }
	recentRequests.set(user.id, now)

	const unavailable = { error: 'No suggestion came through. Your plan is unchanged and ready to edit.' }
	try {
		const response = await fetch('https://api.openai.com/v1/responses', {
			method: 'POST',
			signal: AbortSignal.timeout(15_000),
			cache: 'no-store',
			headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				model: process.env.OPENAI_SNIPPET_TRIAGE_MODEL || 'gpt-5.4-mini',
				store: false,
				max_output_tokens: 750,
				instructions: [
					'Plan a fresh variation on the given adult creative writing workshop in plain British English.',
					'Offer one brief, open-ended question about the craft of the reading and one concrete fiction exercise.',
					'Keep both grounded in the supplied material, achievable within the specified minutes and suited to the existing revision.',
					'Avoid invented quotations, links, personal disclosures, sample answers, scores and markdown.',
					'Limit the question to 35 words and the exercise to 70 words.',
				].join(' '),
				input: JSON.stringify(input),
				text: {
					format: {
						type: 'json_schema', name: 'workshop_variation', strict: true,
						schema: {
							type: 'object', additionalProperties: false, required: ['question', 'exercise'],
							properties: { question: { type: 'string' }, exercise: { type: 'string' } },
						},
					},
				},
			}),
		})
		if (!response.ok) return unavailable
		return readVariation(await response.json()) ?? unavailable
	} catch {
		return unavailable
	}
}
