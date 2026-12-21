import test from 'node:test'
import assert from 'node:assert/strict'
import { addPersonToGroupSchema, createGroupSchema, membershipSchema } from '../validations/group.validation.js'

const envelope = (body, params = {}) => ({ body, params, query: {} })

test('group creation accepts the supported categories and normalizes budget', () => {
  const result = createGroupSchema.safeParse(envelope({ name: 'Goa trip', category: 'travel', budget: '15000' }))
  assert.equal(result.success, true)
  assert.equal(result.data.body.budget, 15000)
})

test('member invitations normalize email casing', () => {
  const result = addPersonToGroupSchema.safeParse(envelope({ name: 'Tejinder', email: 'TEJINDER@EXAMPLE.COM' }, { id: 'group-id' }))
  assert.equal(result.success, true)
  assert.equal(result.data.body.email, 'tejinder@example.com')
})

test('membership decisions only accept accepted or declined', () => {
  assert.equal(membershipSchema.safeParse(envelope({ status: 'accepted' }, { id: 'group-id' })).success, true)
  assert.equal(membershipSchema.safeParse(envelope({ status: 'pending' }, { id: 'group-id' })).success, false)
})
