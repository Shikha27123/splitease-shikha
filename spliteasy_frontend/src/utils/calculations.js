export const GROUP_CATEGORIES = [{ value: 'travel', label: 'Travel' }, { value: 'groceries', label: 'Groceries' }, { value: 'other', label: 'Other' }]
export const categoryLabels = Object.fromEntries(GROUP_CATEGORIES.map((category) => [category.value, category.label]))
export function formatAmount(value) { return `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` }
export function calculateTotal(expenses = []) { return expenses.reduce((total, expense) => total + Number(expense.amount || 0), 0) }
export function calculateEqualShare(group) { return calculateTotal(group.expenses) / Math.max(group.people.filter((person) => person.status !== 'pending' && person.status !== 'declined').length, 1) }
export function calculateBalances(group) { const participants = group.people.filter((person) => person.status !== 'pending' && person.status !== 'declined'); const share = calculateEqualShare(group); return participants.map((person) => { const paid = group.expenses.filter((expense) => expense.paidBy === (person.id || person.personId)).reduce((total, expense) => total + Number(expense.amount || 0), 0); return { ...person, paid, balance: paid - share } }) }
export function flattenExpenses(groups = []) { return groups.flatMap((group) => group.expenses.map((expense) => ({ ...expense, group }))) }
