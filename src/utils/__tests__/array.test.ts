import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { count, intersperse, uniq } from '../array.js'

describe('intersperse', () => {
	it('returns empty array for empty input', () => {
		assert.deepEqual(
			intersperse([], () => 0),
			[],
		)
	})

	it('returns single-element array unchanged', () => {
		assert.deepEqual(
			intersperse([1], () => 0),
			[1],
		)
	})

	it('inserts separator between elements', () => {
		assert.deepEqual(
			intersperse([1, 2, 3], () => 0),
			[1, 0, 2, 0, 3],
		)
	})

	it('passes index to separator function', () => {
		const result = intersperse(['a', 'b', 'c'], (i) => `sep-${i}`)
		assert.deepEqual(result, ['a', 'sep-1', 'b', 'sep-2', 'c'])
	})
})

describe('count', () => {
	it('returns 0 for empty array', () => {
		assert.equal(
			count([], () => true),
			0,
		)
	})

	it('counts matching elements', () => {
		assert.equal(
			count([1, 2, 3, 4, 5], (x) => x > 3),
			2,
		)
	})

	it('returns 0 when nothing matches', () => {
		assert.equal(
			count([1, 2, 3], (x) => x > 10),
			0,
		)
	})

	it('counts all when everything matches', () => {
		assert.equal(
			count([1, 2, 3], () => true),
			3,
		)
	})

	it('treats truthy/falsy correctly', () => {
		assert.equal(
			count([0, '', null, 'a', 1], (x) => x),
			2,
		)
	})
})

describe('uniq', () => {
	it('returns empty array for empty input', () => {
		assert.deepEqual(uniq([]), [])
	})

	it('removes duplicates', () => {
		assert.deepEqual(uniq([1, 2, 2, 3, 1]), [1, 2, 3])
	})

	it('preserves order of first occurrence', () => {
		assert.deepEqual(uniq([3, 1, 2, 1, 3]), [3, 1, 2])
	})

	it('works with strings', () => {
		assert.deepEqual(uniq(['a', 'b', 'a', 'c']), ['a', 'b', 'c'])
	})

	it('accepts any iterable', () => {
		const set = new Set([1, 2, 3])
		assert.deepEqual(uniq(set), [1, 2, 3])
	})
})
