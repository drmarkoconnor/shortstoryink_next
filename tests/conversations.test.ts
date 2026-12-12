import assert from 'node:assert/strict'
import test from 'node:test'
import { conversations, getConversation } from '../lib/conversations'
import { illustrations } from '../lib/illustrations/catalog'

test('published conversation links resolve exactly and only once', () => {
	const slugs = conversations.map(item => item.slug)
	assert.equal(new Set(slugs).size, slugs.length)
	for (const slug of ['the-bench', 'a-love-letter', 'make-it-visible']) {
		assert.ok(getConversation(slug))
	}
	for (const item of conversations) {
		assert.match(item.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
		assert.equal(getConversation(item.slug), item)
	}
	for (const unknown of ['', 'not-a-lesson', '../app', 'constructor', '__proto__']) {
		assert.equal(getConversation(unknown), undefined)
	}
})

test('each reading and its workshop plan have two attributed versions, a question and a revision task', () => {
	for (const item of conversations) {
		assert.ok(illustrations.some(illustration => illustration.src === item.image))
		assert.notEqual(item.original.trim(), item.variation.trim())
		for (const text of [item.original, item.attribution, item.variation, item.question, item.interpretation,
			item.exercise, item.revision, item.reflection]) {
			assert.ok(text.trim().length > 0, item.slug)
		}
		assert.ok(item.sources.length > 0)
		for (const source of item.sources) {
			const url = new URL(source.href)
			assert.equal(url.protocol, 'https:')
			assert.equal(url.username + url.password, '')
			assert.ok(source.label.trim().length > 0)
		}
	}
})

test('the visual-writing chapter starts at the advertised time', () => {
	const clip = getConversation('make-it-visible')?.sources[0]
	assert.ok(clip)
	const url = new URL(clip.href)
	assert.equal(url.hostname, 'www.youtube.com')
	assert.equal(url.searchParams.get('v'), 'nBQPnvmaNcE')
	assert.equal(url.searchParams.get('t'), '425s')
	assert.match(clip.label, /07:05–11:50/)
})
