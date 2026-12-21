import test from 'node:test'
import assert from 'node:assert/strict'
import { loginSchema, registerSchema } from '../validations/auth.validation.js'

const envelope = (body) => ({ body, params: {}, query: {} })

test('registration requires a valid name, email, and password', () => {
  const valid = registerSchema.safeParse(envelope({ name: 'Shikha', email: 'shikha@example.com', password: 'secret123' }))
  const invalid = registerSchema.safeParse(envelope({ name: 'S', email: 'not-an-email', password: '123' }))
  assert.equal(valid.success, true)
  assert.equal(invalid.success, false)
})

test('login requires a valid email and a non-empty password', () => {
  const valid = loginSchema.safeParse(envelope({ email: 'shikha@example.com', password: 'secret123' }))
  const invalid = loginSchema.safeParse(envelope({ email: 'not-an-email', password: '' }))
  assert.equal(valid.success, true)
  assert.equal(invalid.success, false)
})
