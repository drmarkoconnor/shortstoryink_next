import test from 'node:test'
import assert from 'node:assert/strict'
import { requestTeacherResponse, completedResponseText } from '../lib/ai/teacher-response'
import { publicWorkshopInput, readVariation } from '../lib/planner/variation'
import { conversations } from '../lib/conversations'

const pair = { question: 'Which detail changes the mood?', exercise: 'Change one detail and compare the effect.' }
const completed = {
	status: 'completed',
	output: [
		{ type: 'reasoning', summary: [] },
		{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(pair) }] },
	],
}
const format = {
	type: 'json_schema', name: 'workshop_variation', strict: true,
	schema: {
		type: 'object', additionalProperties: false, required: ['question', 'exercise'],
		properties: { question: { type: 'string' }, exercise: { type: 'string' } },
	},
}
const request = {
	input: JSON.stringify(publicWorkshopInput(conversations[0].slug, 60)),
	instructions: 'Offer a question and exercise in plain British English.',
	text: { format },
	max_output_tokens: 8_000,
}

test('teacher requests migrate stale model configuration and preserve the structured public workshop input', async t => {
	const previousModel = process.env.OPENAI_MODEL
	const previousLegacy = process.env.OPENAI_SNIPPET_TRIAGE_MODEL
	t.after(() => {
		if (previousModel === undefined) delete process.env.OPENAI_MODEL
		else process.env.OPENAI_MODEL = previousModel
		if (previousLegacy === undefined) delete process.env.OPENAI_SNIPPET_TRIAGE_MODEL
		else process.env.OPENAI_SNIPPET_TRIAGE_MODEL = previousLegacy
	})
	process.env.OPENAI_MODEL = ' '
	process.env.OPENAI_SNIPPET_TRIAGE_MODEL = 'gpt-5.4-mini'
	const bodies: Record<string, unknown>[] = []
	t.mock.method(globalThis, 'fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
		assert.equal(url, 'https://api.openai.com/v1/responses')
		assert.equal(init?.method, 'POST')
		assert.equal(init?.cache, 'no-store')
		assert.ok(init?.signal)
		assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer synthetic-test-key')
		const body = JSON.parse(String(init?.body))
		bodies.push(body)
		assert.deepEqual(body.input, request.input)
		assert.deepEqual(body.text, request.text)
		assert.equal(body.instructions, request.instructions)
		assert.equal(body.store, false)
		assert.deepEqual(body.reasoning, { effort: 'low' })
		for (const unsupported of ['temperature', 'top_p', 'max_tokens', 'service_tier']) {
			assert.equal(unsupported in body, false)
		}
		return Response.json(completed)
	})

	const result = await requestTeacherResponse('synthetic-test-key', request)
	assert.equal(result.ok, true)
	assert.equal(result.model, 'gpt-6.3-astra')
	assert.equal(bodies[0].model, result.model)
	assert.equal(bodies[0].max_output_tokens, 8_000)
	assert.deepEqual(readVariation(result.payload), pair)

	// A deliberate new deployment override still works for both teacher tools.
	process.env.OPENAI_MODEL = ' gpt-6.2-astra '
	const overridden = await requestTeacherResponse('synthetic-test-key', { ...request, max_output_tokens: 16_000 })
	assert.equal(overridden.model, 'gpt-6.2-astra')
	assert.equal(bodies[1].model, overridden.model)
	assert.equal(bodies[1].max_output_tokens, 16_000)
})

test('response readers skip reasoning and reject incomplete or refused results even if JSON is present', () => {
	assert.equal(completedResponseText(completed), JSON.stringify(pair))
	assert.deepEqual(readVariation(completed), pair)
	for (const status of ['incomplete', 'failed', 'queued', 'in_progress']) {
		const partial = { ...completed, status, output_text: JSON.stringify(pair) }
		assert.equal(completedResponseText(partial), '')
		assert.equal(readVariation(partial), null)
	}
	const refusal = {
		...completed,
		output: [{ type: 'message', content: [
			{ type: 'output_text', text: JSON.stringify(pair) },
			{ type: 'refusal', refusal: 'Unable to help.' },
		] }],
	}
	assert.equal(completedResponseText(refusal), '')
	assert.equal(readVariation(refusal), null)
	for (const invalid of [null, {}, { status: 'completed', output: {} }, { status: 'completed', output: [null] }]) {
		assert.equal(completedResponseText(invalid), '')
	}
})

test('a bounded 30-snippet response can be read without treating reasoning as suggestions', () => {
	const suggestions = Array.from({ length: 30 }, (_, i) => ({ id: `synthetic-${i}`, reason: 'A concrete detail.' }))
	const response = {
		...completed,
		output: [completed.output[0], { type: 'message', content: [
			{ type: 'output_text', text: JSON.stringify({ suggestions }) },
		] }],
	}
	assert.deepEqual(JSON.parse(completedResponseText(response)).suggestions, suggestions)
	assert.equal(completedResponseText({ ...response, status: 'incomplete' }), '')
})

test('provider errors and invalid JSON are returned once without retrying another model', async t => {
	let calls = 0
	t.mock.method(globalThis, 'fetch', async () => {
		calls++
		return calls === 1
			? Response.json({ error: { message: 'Model access unavailable.' } }, { status: 403 })
			: new Response('Invalid response', { status: 502 })
	})
	const denied = await requestTeacherResponse('synthetic-test-key', request)
	assert.equal(denied.ok, false)
	assert.deepEqual(denied.payload, { error: { message: 'Model access unavailable.' } })
	assert.equal(calls, 1)
	const invalid = await requestTeacherResponse('synthetic-test-key', request)
	assert.equal(invalid.ok, false)
	assert.equal(invalid.payload, null)
	assert.equal(calls, 2)
})

test('timeout and network failure reject once so callers can preserve the current plan and snippets', async t => {
	t.mock.method(AbortSignal, 'timeout', (milliseconds: number) => {
		assert.equal(milliseconds, 40_000)
		return AbortSignal.abort(new DOMException('Timed out', 'TimeoutError'))
	})
	let calls = 0
	t.mock.method(globalThis, 'fetch', async (_url: RequestInfo | URL, init?: RequestInit) => {
		calls++
		init?.signal?.throwIfAborted()
		throw new Error('Request should already have aborted')
	})
	await assert.rejects(requestTeacherResponse('synthetic-test-key', request), { name: 'TimeoutError' })
	assert.equal(calls, 1)
	t.mock.method(globalThis, 'fetch', async () => { calls++; throw new TypeError('Network unavailable') })
	await assert.rejects(requestTeacherResponse('synthetic-test-key', request), { name: 'TypeError' })
	assert.equal(calls, 2)
})
