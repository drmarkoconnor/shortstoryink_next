import assert from 'node:assert/strict'
import test from 'node:test'
import React, { act } from 'react'
import { JSDOM } from 'jsdom'
import { SharingPicker } from '../components/writer/sharing-picker'

// Exercise the real picker without invoking any server action or sending notifications.
function picker(selectedRecipientIds: string[]) {
	return React.createElement(SharingPicker, {
		title: 'A short walk',
		groupTitle: 'Thursday writers',
		readers: ['Anne', 'Ben', 'Cara'].map(id => ({
			id, displayName: id, selected: selectedRecipientIds.includes(id),
		})),
		selectedRecipientIds,
		saveAction: () => assert.fail('Unexpected share'),
		stopAction: () => assert.fail('Unexpected revocation'),
	})
}

test('sharing starts empty, keeps only eligible saved readers and resets after stopping', async () => {
	const dom = new JSDOM('<div id="root"></div>')
	const globals = { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true }
	const originals = Object.keys(globals).map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const)
	for (const [name, value] of Object.entries(globals)) {
		Object.defineProperty(globalThis, name, { value, configurable: true })
	}
	const { createRoot } = await import('react-dom/client')
	const host = dom.window.document.getElementById('root')!
	const root = createRoot(host)
	const render = (saved: string[]) => act(() => root.render(picker(saved)))
	const submit = () => host.querySelector<HTMLButtonElement>('button[type="submit"]')!
	const recipients = () => new dom.window.FormData(host.querySelector('form')!).getAll('recipientId')
	try {
		await render([])
		assert.deepEqual(recipients(), [])
		assert.equal(submit().disabled, true)
		assert.doesNotMatch(host.textContent ?? '', /Stop sharing/)
		await act(() => host.querySelector<HTMLInputElement>('input[value="Ben"]')!.click())
		assert.deepEqual(recipients(), ['Ben'])
		assert.equal(submit().textContent, 'Share with 1 writer')
		assert.equal(submit().disabled, false)

		await render(['Anne', 'Former member'])
		assert.deepEqual(recipients(), ['Anne'])
		assert.equal(submit().textContent, 'Update sharing with 1 writer')
		assert.match(host.textContent ?? '', /Stop sharing/)
		await act(() => host.querySelector<HTMLButtonElement>('button[type="button"]')!.click())
		assert.deepEqual(recipients(), ['Anne', 'Ben', 'Cara'])

		// A successful Stop sharing can render the same route with no saved recipients.
		await render([])
		assert.deepEqual(recipients(), [])
		assert.equal(submit().disabled, true)
	} finally {
		await act(() => root.unmount())
		dom.window.close()
		for (const [name, original] of originals) {
			if (original) Object.defineProperty(globalThis, name, original)
			else Reflect.deleteProperty(globalThis, name)
		}
	}
})
