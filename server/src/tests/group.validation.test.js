import test from 'node:test'
import assert from 'node:assert/strict'
import { addPersonToGroupSchema, createGroupExpenseSchema, createGroupSchema, groupIdSchema, membershipSchema, nestedExpenseIdSchema, updateGroupExpenseSchema } from '../validations/group.validation.js'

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

test('nested group routes validate group and expense ids', () => {
  const groupId = '507f1f77bcf86cd799439011'
  const expenseId = '507f1f77bcf86cd799439012'
  assert.equal(groupIdSchema.safeParse(envelope({}, { id: groupId })).success, true)
  assert.equal(createGroupExpenseSchema.safeParse(envelope({ description: 'Dinner', amount: 900 }, { id: groupId })).success, true)
  assert.equal(updateGroupExpenseSchema.safeParse(envelope({ amount: 950 }, { id: groupId, expenseId })).success, true)
  assert.equal(nestedExpenseIdSchema.safeParse(envelope({}, { id: groupId, expenseId: 'bad-id' })).success, false)
})
