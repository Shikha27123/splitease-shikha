import test from 'node:test'
import assert from 'node:assert/strict'
import { signToken, verifyToken } from '../utils/token.js'

test('signed tokens can be verified and identify the user', () => {
  const token = signToken({ _id: '507f1f77bcf86cd799439011', email: 'shikha@example.com' })
  const payload = verifyToken(token)
  assert.equal(payload.sub, '507f1f77bcf86cd799439011')
  assert.equal(payload.email, 'shikha@example.com')
})

test('tampered tokens are rejected', () => {
  assert.throws(() => verifyToken('not-a-valid-token'))
})
