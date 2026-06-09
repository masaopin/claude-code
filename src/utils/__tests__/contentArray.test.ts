import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { insertBlockAfterToolResults } from '../contentArray.js'

describe('insertBlockAfterToolResults', () => {
	it('inserts after the last tool_result block', () => {
		const content = [
			{ type: 'tool_result', id: '1' },
			{ type: 'tool_result', id: '2' },
			{ type: 'text', text: 'hello' },
		]
		const block = { type: 'text', text: 'inserted' }
		insertBlockAfterToolResults(content, block)
		assert.equal(content.length, 4)
		assert.deepEqual(content[2], block)
	})

	it('appends text continuation when inserted block is last', () => {
		const content = [{ type: 'tool_result', id: '1' }]
		const block = { type: 'cache_control', value: true }
		insertBlockAfterToolResults(content, block)
		assert.equal(content.length, 3)
		assert.deepEqual(content[1], block)
		assert.deepEqual(content[2], { type: 'text', text: '.' })
	})

	it('inserts before last block when no tool_result blocks exist', () => {
		const content = [
			{ type: 'text', text: 'first' },
			{ type: 'text', text: 'last' },
		]
		const block = { type: 'text', text: 'inserted' }
		insertBlockAfterToolResults(content, block)
		assert.equal(content.length, 3)
		assert.deepEqual(content[1], block)
		assert.deepEqual(content[2], { type: 'text', text: 'last' })
	})

	it('inserts at index 0 when content is empty', () => {
		const content: unknown[] = []
		const block = { type: 'text', text: 'inserted' }
		insertBlockAfterToolResults(content, block)
		assert.equal(content.length, 1)
		assert.deepEqual(content[0], block)
	})

	it('inserts at index 0 for single non-tool_result block', () => {
		const content = [{ type: 'text', text: 'only' }]
		const block = { type: 'text', text: 'inserted' }
		insertBlockAfterToolResults(content, block)
		assert.equal(content.length, 2)
		assert.deepEqual(content[0], block)
		assert.deepEqual(content[1], { type: 'text', text: 'only' })
	})

	it('finds tool_result among mixed content types', () => {
		const content = [
			{ type: 'text', text: 'a' },
			{ type: 'tool_result', id: 'tr1' },
			{ type: 'text', text: 'b' },
			{ type: 'text', text: 'c' },
		]
		const block = { type: 'injected' }
		insertBlockAfterToolResults(content, block)
		assert.equal(content.length, 5)
		assert.deepEqual(content[2], block)
	})
})
