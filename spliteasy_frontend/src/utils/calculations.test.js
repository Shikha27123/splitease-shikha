import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBalances, calculateEqualShare, calculateTotal } from './calculations.js'

const group = {
  people: [
    { id: 'shikha', name: 'Shikha', status: 'accepted' },
    { id: 'tejinder', name: 'Tejinder', status: 'accepted' },
    { id: 'pending', name: 'Pending', status: 'pending' },
  ],
  expenses: [
    { amount: 600, paidBy: 'shikha' },
    { amount: 200, paidBy: 'tejinder' },
  ],
}

test('expense totals and equal shares use numeric amounts', () => {
  assert.equal(calculateTotal(group.expenses), 800)
  assert.equal(calculateEqualShare(group), 400)
})

test('balances exclude pending members', () => {
  const balances = calculateBalances(group)
  assert.deepEqual(balances.map((person) => person.name), ['Shikha', 'Tejinder'])
  assert.equal(balances[0].balance, 200)
  assert.equal(balances[1].balance, -200)
})

test('balances match a member personId before a subdocument id', () => {
  const normalizedShape = {
    people: [{ _id: 'subdocument-id', personId: 'person-id', name: 'Shikha', status: 'accepted' }],
    expenses: [{ amount: 500, paidBy: 'person-id' }],
  }
  const balances = calculateBalances(normalizedShape)
  assert.equal(balances[0].paid, 500)
})
