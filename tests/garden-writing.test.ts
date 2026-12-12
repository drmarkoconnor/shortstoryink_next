import assert from 'node:assert/strict'
import test from 'node:test'
import { exerciseText, needsCopy, updateExercises } from '../lib/garden-writing'

const prompt = 'The park'
const text = '  She turned.\n\nA long pause.  '

test('guest writing stays separate for each prompt and the first version stays intact', () => {
	const first = updateExercises(new Map(), { type: 'write', prompt, text })
	const second = updateExercises(first, { type: 'revise', prompt })
	const different = updateExercises(second, { type: 'write', prompt: 'The café', text: 'A table by the window.' })
	const edited = updateExercises(different, { type: 'write', prompt, text: 'She turned again.' })
	assert.equal(edited.size, 2)
	assert.equal(edited.get('The café')?.text, 'A table by the window.')
	assert.equal(edited.get(prompt)?.first, text)
	assert.equal(first.get(prompt)?.first, undefined)
	assert.equal(exerciseText(second.get(prompt)!), text)
	assert.equal(exerciseText(edited.get(prompt)!), 'First version\n\n' + text + '\n\nSecond version\n\nShe turned again.')
	assert.equal(updateExercises(edited, { type: 'revise', prompt }), edited)
	const erased = updateExercises(edited, { type: 'write', prompt, text: '' })
	assert.equal(exerciseText(erased.get(prompt)!), text)
	assert.equal(needsCopy(erased.get(prompt)!), true)
})

test('only a successful export of this exact exercise removes the leave warning', () => {
	const first = updateExercises(new Map(), { type: 'write', prompt, text })
	const failed = updateExercises(first, { type: 'export', prompt, text, success: false, message: 'Failed' })
	assert.equal(needsCopy(failed.get(prompt)!), true)
	const copied = updateExercises(first, { type: 'export', prompt, text, success: true, message: 'Copied' })
	assert.equal(needsCopy(copied.get(prompt)!), false)
	const edited = updateExercises(copied, { type: 'write', prompt, text: text + '…' })
	const stale = updateExercises(edited, { type: 'export', prompt, text, success: true, message: 'Copied' })
	assert.equal(needsCopy(stale.get(prompt)!), true)
	assert.equal(stale.get(prompt)?.message, undefined)
	assert.equal(needsCopy({ text: '   ' }), false)
})

test('requesting a download does not clear the leave warning until confirmed', () => {
	const first = updateExercises(new Map(), { type: 'write', prompt, text })
	const request = updateExercises(first, { type: 'export', prompt, text, success: false, awaitingConfirmation: true, message: 'Check your files' })
	assert.equal(needsCopy(request.get(prompt)!), true)
	assert.equal(request.get(prompt)?.awaitingConfirmation, true)
	const edited = updateExercises(request, { type: 'write', prompt, text: text + '!' })
	assert.equal(edited.get(prompt)?.awaitingConfirmation, false)
	const confirmed = updateExercises(request, { type: 'export', prompt, text, success: true, message: 'Confirmed' })
	assert.equal(needsCopy(confirmed.get(prompt)!), false)
})
