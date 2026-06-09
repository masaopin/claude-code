import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { objectGroupBy } from '../objectGroupBy.js'

describe('objectGroupBy', () => {
	it('returns empty object for empty input', () => {
		const result = objectGroupBy([], () => 'key')
		assert.deepEqual(result, Object.create(null))
	})

	it('groups items by key', () => {
		const items = [
			{ type: 'fruit', name: 'apple' },
			{ type: 'veggie', name: 'carrot' },
			{ type: 'fruit', name: 'banana' },
		]
		const result = objectGroupBy(items, (item) => item.type)
		assert.deepEqual(result.fruit, [
			{ type: 'fruit', name: 'apple' },
			{ type: 'fruit', name: 'banana' },
		])
		assert.deepEqual(result.veggie, [{ type: 'veggie', name: 'carrot' }])
	})

	it('passes index to key selector', () => {
		const result = objectGroupBy([10, 20, 30], (_, i) => (i < 2 ? 'first' : 'second'))
		assert.deepEqual(result.first, [10, 20])
		assert.deepEqual(result.second, [30])
	})

	it('works with numeric keys', () => {
		const result = objectGroupBy([1, 2, 3, 4, 5], (x) => x % 2)
		assert.deepEqual(result[0], [2, 4])
		assert.deepEqual(result[1], [1, 3, 5])
	})

	it('accepts any iterable', () => {
		const set = new Set(['a', 'bb', 'ccc', 'dd'])
		const result = objectGroupBy(set, (s) => s.length)
		assert.deepEqual(result[1], ['a'])
		assert.deepEqual(result[2], ['bb', 'dd'])
		assert.deepEqual(result[3], ['ccc'])
	})
})
