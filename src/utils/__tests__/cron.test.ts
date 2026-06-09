import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { computeNextCronRun, parseCronExpression } from '../cron.js'

describe('parseCronExpression', () => {
	it('parses wildcard expression', () => {
		const result = parseCronExpression('* * * * *')
		assert.ok(result)
		assert.equal(result.minute.length, 60)
		assert.equal(result.hour.length, 24)
		assert.equal(result.dayOfMonth.length, 31)
		assert.equal(result.month.length, 12)
		assert.equal(result.dayOfWeek.length, 7)
	})

	it('parses specific values', () => {
		const result = parseCronExpression('30 9 1 1 0')
		assert.ok(result)
		assert.deepEqual(result.minute, [30])
		assert.deepEqual(result.hour, [9])
		assert.deepEqual(result.dayOfMonth, [1])
		assert.deepEqual(result.month, [1])
		assert.deepEqual(result.dayOfWeek, [0])
	})

	it('parses step values', () => {
		const result = parseCronExpression('*/15 */6 * * *')
		assert.ok(result)
		assert.deepEqual(result.minute, [0, 15, 30, 45])
		assert.deepEqual(result.hour, [0, 6, 12, 18])
	})

	it('parses ranges', () => {
		const result = parseCronExpression('0 9-17 * * *')
		assert.ok(result)
		assert.deepEqual(result.hour, [9, 10, 11, 12, 13, 14, 15, 16, 17])
	})

	it('parses comma-separated lists', () => {
		const result = parseCronExpression('0,30 * * * *')
		assert.ok(result)
		assert.deepEqual(result.minute, [0, 30])
	})

	it('parses ranges with steps', () => {
		const result = parseCronExpression('0 0-12/3 * * *')
		assert.ok(result)
		assert.deepEqual(result.hour, [0, 3, 6, 9, 12])
	})

	it('treats day-of-week 7 as Sunday (0)', () => {
		const result = parseCronExpression('0 0 * * 7')
		assert.ok(result)
		assert.deepEqual(result.dayOfWeek, [0])
	})

	it('returns null for wrong number of fields', () => {
		assert.equal(parseCronExpression('* * *'), null)
		assert.equal(parseCronExpression('* * * * * *'), null)
	})

	it('returns null for invalid values', () => {
		assert.equal(parseCronExpression('60 * * * *'), null) // minute > 59
		assert.equal(parseCronExpression('* 25 * * *'), null) // hour > 23
		assert.equal(parseCronExpression('* * 0 * *'), null) // dayOfMonth < 1
		assert.equal(parseCronExpression('* * * 13 *'), null) // month > 12
		assert.equal(parseCronExpression('* * * * 8'), null) // dayOfWeek > 7
	})

	it('returns null for empty string', () => {
		assert.equal(parseCronExpression(''), null)
	})

	it('handles extra whitespace', () => {
		const result = parseCronExpression('  0  12  *  *  *  ')
		assert.ok(result)
		assert.deepEqual(result.minute, [0])
		assert.deepEqual(result.hour, [12])
	})
})

describe('computeNextCronRun', () => {
	it('computes next minute for every-minute cron', () => {
		const fields = parseCronExpression('* * * * *')!
		const from = new Date('2026-01-15T10:30:00')
		const next = computeNextCronRun(fields, from)
		assert.ok(next)
		assert.equal(next.getMinutes(), 31)
		assert.equal(next.getHours(), 10)
	})

	it('computes next hour boundary', () => {
		const fields = parseCronExpression('0 * * * *')!
		const from = new Date('2026-01-15T10:30:00')
		const next = computeNextCronRun(fields, from)
		assert.ok(next)
		assert.equal(next.getMinutes(), 0)
		assert.equal(next.getHours(), 11)
	})

	it('wraps to next day', () => {
		const fields = parseCronExpression('0 9 * * *')!
		const from = new Date('2026-01-15T10:00:00')
		const next = computeNextCronRun(fields, from)
		assert.ok(next)
		assert.equal(next.getHours(), 9)
		assert.equal(next.getDate(), 16)
	})

	it('computes specific day-of-week', () => {
		// Monday = 1
		const fields = parseCronExpression('0 9 * * 1')!
		const from = new Date('2026-01-12T10:00:00') // Monday
		const next = computeNextCronRun(fields, from)
		assert.ok(next)
		assert.equal(next.getDay(), 1) // Monday
		assert.equal(next.getHours(), 9)
	})

	it('computes specific month', () => {
		const fields = parseCronExpression('0 0 1 6 *')!
		const from = new Date('2026-03-15T00:00:00')
		const next = computeNextCronRun(fields, from)
		assert.ok(next)
		assert.equal(next.getMonth(), 5) // June (0-indexed)
		assert.equal(next.getDate(), 1)
	})

	it('returns strictly after from', () => {
		const fields = parseCronExpression('30 10 * * *')!
		const from = new Date('2026-01-15T10:30:00')
		const next = computeNextCronRun(fields, from)
		assert.ok(next)
		assert.ok(next.getTime() > from.getTime())
	})
})
