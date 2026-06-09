import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { partiallySanitizeUnicode, recursivelySanitizeUnicode } from '../sanitization.js'

describe('partiallySanitizeUnicode', () => {
	it('returns plain ASCII unchanged', () => {
		assert.equal(partiallySanitizeUnicode('hello world'), 'hello world')
	})

	it('preserves legitimate Unicode text', () => {
		assert.equal(partiallySanitizeUnicode('日本語テスト'), '日本語テスト')
	})

	it('strips zero-width spaces', () => {
		const input = 'hello\u200Bworld'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, 'helloworld')
	})

	it('strips left-to-right and right-to-left marks', () => {
		const input = 'hello\u200Eworld\u200F!'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, 'helloworld!')
	})

	it('strips directional formatting characters', () => {
		const input = 'a\u202Ab\u202Ec'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, 'abc')
	})

	it('strips directional isolates', () => {
		const input = '\u2066hello\u2069'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, 'hello')
	})

	it('strips byte order mark', () => {
		const input = '\uFEFFhello'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, 'hello')
	})

	it('strips BMP private use area characters', () => {
		const input = 'hello\uE000\uF8FFworld'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, 'helloworld')
	})

	it('handles empty string', () => {
		assert.equal(partiallySanitizeUnicode(''), '')
	})

	it('handles string with only dangerous characters', () => {
		const input = '\u200B\u200C\u200D\uFEFF'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, '')
	})

	it('applies NFKC normalization', () => {
		// ﬁ (U+FB01) normalizes to "fi" under NFKC
		const input = '\uFB01le'
		const result = partiallySanitizeUnicode(input)
		assert.equal(result, 'file')
	})
})

describe('recursivelySanitizeUnicode', () => {
	it('sanitizes string values', () => {
		assert.equal(recursivelySanitizeUnicode('hello\u200Bworld'), 'helloworld')
	})

	it('sanitizes arrays of strings', () => {
		const input = ['hello\u200B', 'world\uFEFF']
		const result = recursivelySanitizeUnicode(input)
		assert.deepEqual(result, ['hello', 'world'])
	})

	it('sanitizes object keys and values', () => {
		const input = { 'ke\u200By': 'val\u200Bue' }
		const result = recursivelySanitizeUnicode(input)
		assert.deepEqual(result, { key: 'value' })
	})

	it('sanitizes nested objects', () => {
		const input = { outer: { inner: 'text\u200B' } }
		const result = recursivelySanitizeUnicode(input)
		assert.deepEqual(result, { outer: { inner: 'text' } })
	})

	it('returns numbers unchanged', () => {
		assert.equal(recursivelySanitizeUnicode(42), 42)
	})

	it('returns booleans unchanged', () => {
		assert.equal(recursivelySanitizeUnicode(true), true)
	})

	it('returns null unchanged', () => {
		assert.equal(recursivelySanitizeUnicode(null), null)
	})

	it('returns undefined unchanged', () => {
		assert.equal(recursivelySanitizeUnicode(undefined), undefined)
	})

	it('sanitizes mixed nested structures', () => {
		const input = {
			name: 'test\u200B',
			items: ['a\uFEFF', 'b'],
			meta: { count: 5, label: 'x\u200D' },
		}
		const result = recursivelySanitizeUnicode(input)
		assert.deepEqual(result, {
			name: 'test',
			items: ['a', 'b'],
			meta: { count: 5, label: 'x' },
		})
	})
})
