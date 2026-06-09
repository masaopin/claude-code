import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CircularBuffer } from '../CircularBuffer.js'

describe('CircularBuffer', () => {
	it('starts empty', () => {
		const buf = new CircularBuffer<number>(3)
		assert.equal(buf.length(), 0)
		assert.deepEqual(buf.toArray(), [])
	})

	it('adds items up to capacity', () => {
		const buf = new CircularBuffer<number>(3)
		buf.add(1)
		buf.add(2)
		buf.add(3)
		assert.equal(buf.length(), 3)
		assert.deepEqual(buf.toArray(), [1, 2, 3])
	})

	it('evicts oldest items when full', () => {
		const buf = new CircularBuffer<number>(3)
		buf.add(1)
		buf.add(2)
		buf.add(3)
		buf.add(4)
		assert.equal(buf.length(), 3)
		assert.deepEqual(buf.toArray(), [2, 3, 4])
	})

	it('handles wrapping multiple times', () => {
		const buf = new CircularBuffer<number>(2)
		buf.add(1)
		buf.add(2)
		buf.add(3)
		buf.add(4)
		buf.add(5)
		assert.deepEqual(buf.toArray(), [4, 5])
	})

	it('addAll adds multiple items', () => {
		const buf = new CircularBuffer<number>(5)
		buf.addAll([10, 20, 30])
		assert.equal(buf.length(), 3)
		assert.deepEqual(buf.toArray(), [10, 20, 30])
	})

	it('addAll wraps correctly', () => {
		const buf = new CircularBuffer<number>(3)
		buf.addAll([1, 2, 3, 4, 5])
		assert.deepEqual(buf.toArray(), [3, 4, 5])
	})

	it('getRecent returns last N items', () => {
		const buf = new CircularBuffer<number>(5)
		buf.addAll([1, 2, 3, 4, 5])
		assert.deepEqual(buf.getRecent(3), [3, 4, 5])
		assert.deepEqual(buf.getRecent(1), [5])
	})

	it('getRecent returns all when count exceeds size', () => {
		const buf = new CircularBuffer<number>(5)
		buf.addAll([1, 2])
		assert.deepEqual(buf.getRecent(10), [1, 2])
	})

	it('getRecent works after wrapping', () => {
		const buf = new CircularBuffer<number>(3)
		buf.addAll([1, 2, 3, 4, 5])
		assert.deepEqual(buf.getRecent(2), [4, 5])
	})

	it('clear resets the buffer', () => {
		const buf = new CircularBuffer<number>(3)
		buf.addAll([1, 2, 3])
		buf.clear()
		assert.equal(buf.length(), 0)
		assert.deepEqual(buf.toArray(), [])
	})

	it('works with string type', () => {
		const buf = new CircularBuffer<string>(2)
		buf.add('hello')
		buf.add('world')
		assert.deepEqual(buf.toArray(), ['hello', 'world'])
		buf.add('!')
		assert.deepEqual(buf.toArray(), ['world', '!'])
	})
})
