import test from 'node:test'
import assert from 'node:assert/strict'
import { createSchema, idSchema, listSchema, updateSchema } from '../validations/transaction.validation.js'

const envelope = (body = {}, params = {}, query = {}) => ({ body, params, query })
const validId = '507f1f77bcf86cd799439011'

test('expense listing allows an all-groups request and an optional group filter', () => {
  assert.equal(listSchema.safeParse(envelope({}, {}, {})).success, true)
  assert.equal(listSchema.safeParse(envelope({}, {}, { groupId: validId })).success, true)
})

test('expense creation requires a valid group id and positive amount', () => {
  const valid = createSchema.safeParse(envelope({ description: 'Dinner', amount: 900, groupId: validId }))
  const invalid = createSchema.safeParse(envelope({ description: 'Dinner', amount: 0, groupId: 'not-an-id' }))
  assert.equal(valid.success, true)
  assert.equal(invalid.success, false)
})

test('expense update and delete routes require valid MongoDB ids', () => {
  assert.equal(updateSchema.safeParse(envelope({ amount: 950 }, { id: validId })).success, true)
  assert.equal(idSchema.safeParse(envelope({}, { id: 'not-an-id' })).success, false)
})
