function roundToCents(value) {
  const rounded = Math.round((Number(value) + Number.EPSILON) * 100) / 100
  return Object.is(rounded, -0) ? 0 : rounded
}

function memberId(member) {
  return member.personId || member.person?.id || member.person?._id || member.id || member._id || member.userId
}

function payerId(expense) {
  const payer = expense.paidBy
  return typeof payer === 'object' && payer !== null ? payer.id || payer._id || payer.personId : payer
}

function sameIdentity(left, right) {
  return left !== undefined && right !== undefined && left.toString() === right.toString()
}

function acceptedMembers(members = []) {
  return members.filter((member) => member.status !== 'pending' && member.status !== 'declined')
}

function paidByMember(member, expense) {
  const payer = expense.paidBy
  const id = payerId(expense)
  return sameIdentity(memberId(member), id)
    || (typeof payer === 'string' && (payer === member.name || payer.toLowerCase() === member.email?.toLowerCase()))
}

function createBalances(members, expenses, share) {
  return members.map((member) => {
    const paid = roundToCents(expenses
      .filter((expense) => paidByMember(member, expense))
      .reduce((total, expense) => total + Number(expense.amount || 0), 0))

    return {
      id: memberId(member),
      name: member.name,
      email: member.email,
      paid,
      balance: roundToCents(paid - share),
    }
  })
}

function buildPayments(balances) {
  const debtors = balances.filter((person) => person.balance < -0.01).map((person) => ({ ...person }))
  const creditors = balances.filter((person) => person.balance > 0.01).map((person) => ({ ...person }))
  const payments = []

  while (debtors.length && creditors.length) {
    debtors.sort((a, b) => a.balance - b.balance)
    creditors.sort((a, b) => b.balance - a.balance)

    const debtor = debtors[0]
    const creditor = creditors[0]
    const amount = roundToCents(Math.min(Math.abs(debtor.balance), creditor.balance))

    if (amount < 0.01) break

    payments.push({
      fromId: debtor.id,
      from: debtor.name,
      toId: creditor.id,
      to: creditor.name,
      amount,
    })

    debtor.balance = roundToCents(debtor.balance + amount)
    creditor.balance = roundToCents(creditor.balance - amount)

    if (Math.abs(debtor.balance) < 0.01) debtors.shift()
    if (Math.abs(creditor.balance) < 0.01) creditors.shift()
  }

  return payments
}

export function calculateSettlementSummary(members = [], expenses = []) {
  const participants = acceptedMembers(members)
  const total = roundToCents(expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0))
  const share = participants.length ? roundToCents(total / participants.length) : 0
  const balances = createBalances(participants, expenses, share)

  return { total, share, balances, payments: buildPayments(balances) }
}

export function calculateSettlements(members = [], expenses = []) {
  return calculateSettlementSummary(members, expenses).payments
}
