import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateSettlementSummary, calculateSettlements } from '../utils/settlements.js'

const members = (...names) => names.map((name) => ({ id: name, name, status: 'accepted' }))
const expense = (paidBy, amount) => ({ paidBy, amount })

function balancesAfterPayments(summary) {
  const balances = new Map(summary.balances.map((person) => [person.id, person.balance]))
  for (const payment of summary.payments) {
    balances.set(payment.fromId, Math.round((balances.get(payment.fromId) + payment.amount) * 100) / 100)
    balances.set(payment.toId, Math.round((balances.get(payment.toId) - payment.amount) * 100) / 100)
  }
  return [...balances.values()]
}

test('three people produce the expected payments', () => {
  const payments = calculateSettlements(
    members('Aman', 'Riya', 'Karan'),
    [expense('Aman', 900), expense('Riya', 300), expense('Karan', 0)],
  )

  assert.deepEqual(payments.map(({ from, to, amount }) => ({ from, to, amount })), [
    { from: 'Karan', to: 'Aman', amount: 400 },
    { from: 'Riya', to: 'Aman', amount: 100 },
  ])
})

test('four people settle with at most members minus one payments', () => {
  const summary = calculateSettlementSummary(
    members('A', 'B', 'C', 'D'),
    [expense('A', 1000), expense('B', 600), expense('C', 0), expense('D', 0)],
  )

  assert.equal(summary.payments.length, 3)
  assert.deepEqual(balancesAfterPayments(summary), [0, 0, 0, 0])
})

test('already even expenses require no payments', () => {
  const payments = calculateSettlements(
    members('A', 'B', 'C'),
    [expense('A', 100), expense('B', 100), expense('C', 100)],
  )

  assert.deepEqual(payments, [])
})

test('no expenses return no payments without crashing', () => {
  const summary = calculateSettlementSummary(members('A', 'B', 'C'), [])

  assert.equal(summary.total, 0)
  assert.equal(summary.share, 0)
  assert.deepEqual(summary.payments, [])
  assert.deepEqual(summary.balances.map((person) => person.balance), [0, 0, 0])
})
