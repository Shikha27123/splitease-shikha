const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const token = localStorage.getItem('spliteasy-token')
  let response
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } })
  } catch {
    throw new Error('Unable to reach the SplitEasy API. Check the deployed API URL and try again.')
  }
  const payload = await response.json().catch(() => ({}))
  if (response.status === 401 && token) {
    localStorage.removeItem('spliteasy-token')
    window.dispatchEvent(new Event('spliteasy:unauthorized'))
  }
  if (!response.ok) throw new Error(payload.message || 'Request failed')
  return payload.data
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  listGroups: () => request('/groups'),
  createGroup: (body) => request('/groups', { method: 'POST', body: JSON.stringify(body) }),
  deleteGroup: (groupId) => request(`/groups/${groupId}`, { method: 'DELETE' }),
  addPerson: (groupId, body) => request(`/groups/${groupId}/people`, { method: 'POST', body: JSON.stringify(body) }),
  updateMembership: (groupId, status) => request(`/groups/${groupId}/membership`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  listPeople: () => request('/people'),
  createPerson: (body) => request('/people', { method: 'POST', body: JSON.stringify(body) }),
  deletePerson: (id) => request(`/people/${id}`, { method: 'DELETE' }),
  addExpense: (body) => request('/expenses', { method: 'POST', body: JSON.stringify(body) }),
  updateExpense: (id, body) => request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
  listGroupExpenses: (groupId) => request(`/groups/${groupId}/expenses`),
  addGroupExpense: (groupId, body) => request(`/groups/${groupId}/expenses`, { method: 'POST', body: JSON.stringify(body) }),
  updateGroupExpense: (groupId, expenseId, body) => request(`/groups/${groupId}/expenses/${expenseId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteGroupExpense: (groupId, expenseId) => request(`/groups/${groupId}/expenses/${expenseId}`, { method: 'DELETE' }),
  getSettlements: (groupId) => request(`/groups/${groupId}/settlements`),
}

export function normalizeGroup(group) {
  return { ...group, id: group.id || group._id, people: (group.people || group.memberIds || []).map((person) => ({ ...person, id: person.id || person._id || person.personId, personId: person.personId || person._id, status: person.status || 'accepted' })), expenses: (group.expenses || []).map((expense) => ({ ...expense, id: expense.id || expense._id, paidBy: typeof expense.paidBy === 'object' ? expense.paidBy._id : expense.paidBy })) }
}
