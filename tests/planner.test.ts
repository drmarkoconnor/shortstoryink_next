import test from 'node:test'
import assert from 'node:assert/strict'
import { conversations } from '../lib/conversations'
import { durations, handoutText, planWorkshop } from '../lib/planner/workshop'
import { publicWorkshopInput, readVariation } from '../lib/planner/variation'

test('all workshop lengths fit, identify the reading and leave the interpretation to the tutor', () => {
	for (const lesson of conversations) {
		for (const duration of durations) {
			const stages = planWorkshop(lesson, duration, lesson)
			assert.equal(stages.reduce((total, stage) => total + stage.minutes, 0), duration)
			assert.ok(stages.every(stage => stage.minutes > 0 && stage.prompt.trim().length))
			const handout = handoutText(lesson.title, stages, lesson.reflection)
			for (const content of [lesson.title, lesson.original, lesson.attribution, lesson.variation,
				lesson.question, lesson.exercise, lesson.revision, lesson.reflection, ...lesson.sources.map(source => source.href)]) {
				assert.ok(handout.includes(content))
			}
			assert.ok(!handout.includes(lesson.interpretation))
		}
	}
})

test('edits affect only the local handout and an empty prompt falls back to the original', () => {
	const lesson = conversations[0]
	const edited = planWorkshop(lesson, 60, { question: 'Who noticed first?', exercise: ' ' })
	const text = handoutText(lesson.title, edited, lesson.reflection)
	assert.ok(text.includes('Who noticed first?'))
	assert.ok(text.includes(lesson.exercise))
	assert.ok(!text.includes(lesson.question))
	const input = publicWorkshopInput(lesson.slug, 60)
	assert.ok(input)
	assert.equal(input.discussion.prompt, lesson.question)
	assert.ok(!JSON.stringify(input).includes('Who noticed first?'))
	assert.equal(publicWorkshopInput(lesson.slug, '60'), null)
	assert.equal(publicWorkshopInput({ slug: lesson.slug }, 60), null)
	assert.equal(publicWorkshopInput('not-in-the-catalogue', 60), null)
	assert.equal(publicWorkshopInput(lesson.slug, 1_000), null)
})

test('AI suggestions must be a complete pair of bounded plain strings', () => {
	const response = (text: string, status = 'completed') => ({
		status, output: [{ type: 'message', content: [{ type: 'output_text', text }] }],
	})
	const pair = { question: 'Which word stands out?', exercise: 'Change one verb.' }
	assert.deepEqual(readVariation(response(JSON.stringify(pair))), pair)
	assert.equal(readVariation(response(JSON.stringify(pair), 'incomplete')), null)
	for (const input of [null, {}, response('incomplete'), response('{}'), response(JSON.stringify({ ...pair, exercise: ' ' })),
		response(JSON.stringify({ ...pair, question: 'a'.repeat(401) })), response(JSON.stringify({ ...pair, exercise: 4 }))]) {
		assert.equal(readVariation(input), null)
	}
})
