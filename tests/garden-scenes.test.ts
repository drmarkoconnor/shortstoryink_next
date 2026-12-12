import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { gardenScenes } from '../lib/garden-scenes'
import { settingIllustrations } from '../lib/illustrations/catalog'

test('six distinct guest drafts use the established illustrated settings and local assets', () => {
	assert.equal(gardenScenes.length, 6)
	assert.equal(gardenScenes[0].id, 'park')
	assert.equal(new Set(gardenScenes.map(s => s.opening)).size, 6)
	assert.deepEqual(gardenScenes.map(s => s.id), settingIllustrations.map(s => s.id))
	for (const scene of gardenScenes) {
		assert.ok(scene.opening.trim() && scene.alt.trim() && scene.title.trim())
		assert.match(scene.detail, /\?$/)
		for (const file of [scene.src, scene.thumbnail]) {
			assert.match(file, /^\/(garden|illustrations)\/[a-z-]+\.webp$/)
			assert.ok(existsSync('public' + file))
		}
	}
})
