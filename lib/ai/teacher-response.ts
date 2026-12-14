type TeacherResponseRequest = {
	input: unknown
	instructions?: string
	text: { format: Record<string, unknown> }
	max_output_tokens: number
}

// Both teacher tools use this setting. The retired snippet-only variable is
// intentionally ignored so an old deployment value cannot undo the migration.
function teacherModel() {
	return process.env.OPENAI_MODEL?.trim() || 'gpt-6.3-astra'
}

export async function requestTeacherResponse(apiKey: string, request: TeacherResponseRequest) {
	const model = teacherModel()
	const response = await fetch('https://api.openai.com/v1/responses', {
		method: 'POST',
		// Leave room for authentication, database reads and error handling within
		// Netlify's 60-second synchronous function limit.
		signal: AbortSignal.timeout(40_000),
		cache: 'no-store',
		headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({
			...request,
			model,
			reasoning: { effort: 'low' },
			store: false,
		}),
	})
	const payload: unknown = await response.json().catch(() => null)
	return { model, ok: response.ok, payload }
}

// Reasoning can precede the message. Never offer a partial batch when the
// combined reasoning/output budget was exhausted, or when the model refused.
export function completedResponseText(payload: unknown) {
	if (!payload || typeof payload !== 'object') return ''
	const response = payload as { status?: unknown; output?: unknown }
	if (response.status !== 'completed' || !Array.isArray(response.output)) return ''
	const text: string[] = []
	for (const item of response.output) {
		if (item?.type !== 'message' || !Array.isArray(item.content)) continue
		for (const content of item.content) {
			if (content?.type === 'refusal') return ''
			if (content?.type === 'output_text' && typeof content.text === 'string') text.push(content.text)
		}
	}
	return text.join('')
}
