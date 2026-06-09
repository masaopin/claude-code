import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { difference, every, intersects, union } from '../set.js'

describe('difference', () => {
	it('returns empty set when both sets are empty', () => {
		assert.deepEqual(difference(new Set(), new Set()), new Set())
	})

	it('returns first set when second is empty', () => {
		assert.deepEqual(difference(new Set([1, 2, 3]), new Set()), new Set([1, 2, 3]))
	})

	it('returns empty set when first is subset of second', () => {
		assert.deepEqual(difference(new Set([1, 2]), new Set([1, 2, 3])), new Set())
	})

	it('returns elements only in first set', () => {
		assert.deepEqual(difference(new Set([1, 2, 3]), new Set([2, 4])), new Set([1, 3]))
	})
})

describe('intersects', () => {
	it('returns false for two empty sets', () => {
		assert.equal(intersects(new Set(), new Set()), false)
	})

	it('returns false when first set is empty', () => {
		assert.equal(intersects(new Set(), new Set([1])), false)
	})

	it('returns false when second set is empty', () => {
		assert.equal(intersects(new Set([1]), new Set()), false)
	})

	it('returns false for disjoint sets', () => {
		assert.equal(intersects(new Set([1, 2]), new Set([3, 4])), false)
	})

	it('returns true for overlapping sets', () => {
		assert.equal(intersects(new Set([1, 2, 3]), new Set([3, 4, 5])), true)
	})
})

describe('every', () => {
	it('returns true when first set is empty', () => {
		assert.equal(every(new Set(), new Set([1, 2])), true)
	})

	it('returns true when both sets are empty', () => {
		assert.equal(every(new Set(), new Set()), true)
	})

	it('returns true when first is subset of second', () => {
		assert.equal(every(new Set([1, 2]), new Set([1, 2, 3])), true)
	})

	it('returns false when first has elements not in second', () => {
		assert.equal(every(new Set([1, 4]), new Set([1, 2, 3])), false)
	})
})

describe('union', () => {
	it('returns empty set when both are empty', () => {
		assert.deepEqual(union(new Set(), new Set()), new Set())
	})

	it('returns union of disjoint sets', () => {
		assert.deepEqual(union(new Set([1, 2]), new Set([3, 4])), new Set([1, 2, 3, 4]))
	})

	it('handles overlapping sets', () => {
		assert.deepEqual(union(new Set([1, 2, 3]), new Set([2, 3, 4])), new Set([1, 2, 3, 4]))
	})

	it('returns copy when one set is empty', () => {
		const result = union(new Set([1, 2]), new Set())
		assert.deepEqual(result, new Set([1, 2]))
	})
})
