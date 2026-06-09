import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
	AbortError,
	ClaudeError,
	ConfigParseError,
	ShellError,
	classifyAxiosError,
	errorMessage,
	getErrnoCode,
	getErrnoPath,
	hasExactErrorMessage,
	isAbortError,
	isENOENT,
	isFsInaccessible,
	shortErrorStack,
	toError,
} from '../errors.js'

describe('ClaudeError', () => {
	it('sets constructor name', () => {
		const err = new ClaudeError('test')
		assert.equal(err.name, 'ClaudeError')
		assert.equal(err.message, 'test')
	})
})

describe('AbortError', () => {
	it('sets name to AbortError', () => {
		const err = new AbortError('cancelled')
		assert.equal(err.name, 'AbortError')
		assert.equal(err.message, 'cancelled')
	})
})

describe('isAbortError', () => {
	it('returns true for AbortError instance', () => {
		assert.equal(isAbortError(new AbortError()), true)
	})

	it('returns true for DOMException-like AbortError', () => {
		const err = new Error('aborted')
		err.name = 'AbortError'
		assert.equal(isAbortError(err), true)
	})

	it('returns false for regular Error', () => {
		assert.equal(isAbortError(new Error('nope')), false)
	})

	it('returns false for non-Error', () => {
		assert.equal(isAbortError('string'), false)
		assert.equal(isAbortError(null), false)
	})
})

describe('ConfigParseError', () => {
	it('stores filePath and defaultConfig', () => {
		const err = new ConfigParseError('bad config', '/path/to/config', { key: 'value' })
		assert.equal(err.name, 'ConfigParseError')
		assert.equal(err.filePath, '/path/to/config')
		assert.deepEqual(err.defaultConfig, { key: 'value' })
	})
})

describe('ShellError', () => {
	it('stores stdout, stderr, code, and interrupted', () => {
		const err = new ShellError('out', 'err', 1, false)
		assert.equal(err.name, 'ShellError')
		assert.equal(err.stdout, 'out')
		assert.equal(err.stderr, 'err')
		assert.equal(err.code, 1)
		assert.equal(err.interrupted, false)
	})
})

describe('hasExactErrorMessage', () => {
	it('returns true for exact match', () => {
		assert.equal(hasExactErrorMessage(new Error('exact'), 'exact'), true)
	})

	it('returns false for partial match', () => {
		assert.equal(hasExactErrorMessage(new Error('exact match'), 'exact'), false)
	})

	it('returns false for non-Error', () => {
		assert.equal(hasExactErrorMessage('string', 'string'), false)
	})
})

describe('toError', () => {
	it('returns Error instance unchanged', () => {
		const err = new Error('test')
		assert.equal(toError(err), err)
	})

	it('wraps string in Error', () => {
		const err = toError('oops')
		assert.ok(err instanceof Error)
		assert.equal(err.message, 'oops')
	})

	it('wraps number in Error', () => {
		const err = toError(42)
		assert.ok(err instanceof Error)
		assert.equal(err.message, '42')
	})
})

describe('errorMessage', () => {
	it('returns message from Error', () => {
		assert.equal(errorMessage(new Error('msg')), 'msg')
	})

	it('stringifies non-Error', () => {
		assert.equal(errorMessage('plain string'), 'plain string')
		assert.equal(errorMessage(123), '123')
		assert.equal(errorMessage(null), 'null')
	})
})

describe('getErrnoCode', () => {
	it('extracts code from errno-like object', () => {
		const e = { code: 'ENOENT' }
		assert.equal(getErrnoCode(e), 'ENOENT')
	})

	it('returns undefined for non-object', () => {
		assert.equal(getErrnoCode('string'), undefined)
		assert.equal(getErrnoCode(null), undefined)
	})

	it('returns undefined when code is not a string', () => {
		assert.equal(getErrnoCode({ code: 42 }), undefined)
	})
})

describe('isENOENT', () => {
	it('returns true for ENOENT', () => {
		assert.equal(isENOENT({ code: 'ENOENT' }), true)
	})

	it('returns false for other codes', () => {
		assert.equal(isENOENT({ code: 'EACCES' }), false)
	})
})

describe('getErrnoPath', () => {
	it('extracts path from errno-like object', () => {
		assert.equal(getErrnoPath({ path: '/tmp/test' }), '/tmp/test')
	})

	it('returns undefined for non-object', () => {
		assert.equal(getErrnoPath(null), undefined)
	})

	it('returns undefined when path is not a string', () => {
		assert.equal(getErrnoPath({ path: 42 }), undefined)
	})
})

describe('isFsInaccessible', () => {
	it('returns true for ENOENT', () => {
		assert.equal(isFsInaccessible({ code: 'ENOENT' }), true)
	})

	it('returns true for EACCES', () => {
		assert.equal(isFsInaccessible({ code: 'EACCES' }), true)
	})

	it('returns true for EPERM', () => {
		assert.equal(isFsInaccessible({ code: 'EPERM' }), true)
	})

	it('returns true for ENOTDIR', () => {
		assert.equal(isFsInaccessible({ code: 'ENOTDIR' }), true)
	})

	it('returns true for ELOOP', () => {
		assert.equal(isFsInaccessible({ code: 'ELOOP' }), true)
	})

	it('returns false for EEXIST', () => {
		assert.equal(isFsInaccessible({ code: 'EEXIST' }), false)
	})
})

describe('shortErrorStack', () => {
	it('returns String() for non-Error', () => {
		assert.equal(shortErrorStack('oops'), 'oops')
	})

	it('returns message when no stack', () => {
		const err = new Error('msg')
		err.stack = undefined
		assert.equal(shortErrorStack(err), 'msg')
	})

	it('returns full stack when within maxFrames', () => {
		const err = new Error('test')
		// The default maxFrames is 5; most test stacks have fewer frames
		const result = shortErrorStack(err)
		assert.ok(result.includes('Error: test'))
	})

	it('truncates stack to maxFrames', () => {
		const err = new Error('test')
		err.stack = [
			'Error: test',
			'    at fn1 (/a.js:1:1)',
			'    at fn2 (/b.js:2:2)',
			'    at fn3 (/c.js:3:3)',
			'    at fn4 (/d.js:4:4)',
			'    at fn5 (/e.js:5:5)',
			'    at fn6 (/f.js:6:6)',
		].join('\n')
		const result = shortErrorStack(err, 2)
		const lines = result.split('\n')
		assert.equal(lines.length, 3) // header + 2 frames
		assert.ok(lines[0]!.includes('Error: test'))
		assert.ok(lines[1]!.includes('fn1'))
		assert.ok(lines[2]!.includes('fn2'))
	})
})

describe('classifyAxiosError', () => {
	it('returns "other" for non-axios errors', () => {
		const result = classifyAxiosError(new Error('regular'))
		assert.equal(result.kind, 'other')
	})

	it('returns "other" for null', () => {
		const result = classifyAxiosError(null)
		assert.equal(result.kind, 'other')
	})

	it('returns "auth" for 401 status', () => {
		const err = {
			isAxiosError: true,
			message: 'Unauthorized',
			response: { status: 401 },
		}
		const result = classifyAxiosError(err)
		assert.equal(result.kind, 'auth')
		assert.equal(result.status, 401)
	})

	it('returns "auth" for 403 status', () => {
		const err = {
			isAxiosError: true,
			message: 'Forbidden',
			response: { status: 403 },
		}
		const result = classifyAxiosError(err)
		assert.equal(result.kind, 'auth')
		assert.equal(result.status, 403)
	})

	it('returns "timeout" for ECONNABORTED', () => {
		const err = {
			isAxiosError: true,
			message: 'timeout',
			code: 'ECONNABORTED',
		}
		const result = classifyAxiosError(err)
		assert.equal(result.kind, 'timeout')
	})

	it('returns "network" for ECONNREFUSED', () => {
		const err = {
			isAxiosError: true,
			message: 'connection refused',
			code: 'ECONNREFUSED',
		}
		const result = classifyAxiosError(err)
		assert.equal(result.kind, 'network')
	})

	it('returns "network" for ENOTFOUND', () => {
		const err = {
			isAxiosError: true,
			message: 'not found',
			code: 'ENOTFOUND',
		}
		const result = classifyAxiosError(err)
		assert.equal(result.kind, 'network')
	})

	it('returns "http" for other axios errors', () => {
		const err = {
			isAxiosError: true,
			message: 'server error',
			response: { status: 500 },
		}
		const result = classifyAxiosError(err)
		assert.equal(result.kind, 'http')
		assert.equal(result.status, 500)
	})
})
