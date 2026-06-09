import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { sequential } from '../sequential.js'

describe('sequential', () => {
	it('executes a single call normally', async () => {
		const fn = sequential(async (x: number) => x * 2)
		const result = await fn(5)
		assert.equal(result, 10)
	})

	it('executes concurrent calls in order', async () => {
		const order: number[] = []
		const fn = sequential(async (id: number) => {
			order.push(id)
			await new Promise((r) => setTimeout(r, 10))
			return id
		})

		const results = await Promise.all([fn(1), fn(2), fn(3)])
		assert.deepEqual(results, [1, 2, 3])
		assert.deepEqual(order, [1, 2, 3])
	})

	it('propagates errors without blocking queue', async () => {
		let callCount = 0
		const fn = sequential(async (shouldFail: boolean) => {
			callCount++
			if (shouldFail) throw new Error('fail')
			return 'ok'
		})

		await assert.rejects(fn(true), { message: 'fail' })
		const result = await fn(false)
		assert.equal(result, 'ok')
		assert.equal(callCount, 2)
	})

	it('returns correct values to each caller', async () => {
		const fn = sequential(async (x: string) => {
			await new Promise((r) => setTimeout(r, 5))
			return `result-${x}`
		})

		const [a, b, c] = await Promise.all([fn('a'), fn('b'), fn('c')])
		assert.equal(a, 'result-a')
		assert.equal(b, 'result-b')
		assert.equal(c, 'result-c')
	})
})
