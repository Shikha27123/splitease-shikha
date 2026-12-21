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
  if (!response.ok) throw new Error(payload.message || 'Request failed')
  return payload.data
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  listGroups: () => request('/groups'),
  createGroup: (body) => request('/groups', { method: 'POST', body: JSON.stringify(body) }),
  addPerson: (groupId, body) => request(`/groups/${groupId}/people`, { method: 'POST', body: JSON.stringify(body) }),
  updateMembership: (groupId, status) => request(`/groups/${groupId}/membership`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  addExpense: (body) => request('/expenses', { method: 'POST', body: JSON.stringify(body) }),
  updateExpense: (id, body) => request(`/expenses/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
}

export function normalizeGroup(group) {
  return { ...group, id: group.id || group._id, people: (group.people || group.memberIds || []).map((person) => ({ ...person, id: person.id || person._id || person.personId, personId: person.personId || person._id, status: person.status || 'accepted' })), expenses: (group.expenses || []).map((expense) => ({ ...expense, id: expense.id || expense._id, paidBy: typeof expense.paidBy === 'object' ? expense.paidBy._id : expense.paidBy })) }
}
