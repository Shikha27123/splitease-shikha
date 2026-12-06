import { useState } from 'react'
import ActivityPage from './components/ActivityPage'
import AllExpenses from './components/AllExpenses'
import AppHeader from './components/AppHeader'
import AuthScreen from './components/AuthScreen'
import DashboardOverview from './components/DashboardOverview'
import GroupSetup from './components/GroupSetup'
import PageIntro from './components/PageIntro'
import ProfilePage from './components/ProfilePage'
import SelectedGroup from './components/SelectedGroup'
import SettleUpPage from './components/SettleUpPage'
import { flattenExpenses } from './utils/calculations'

const USERS_KEY = 'spliteasy-users'
const SESSION_KEY = 'spliteasy-session'
const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback } }

export default function App() {
  const [users, setUsers] = useState(() => read(USERS_KEY, []))
  const [session, setSession] = useState(() => localStorage.getItem(SESSION_KEY))
  const user = users.find((item) => item.id === session)
  function saveUsers(next) { setUsers(next); localStorage.setItem(USERS_KEY, JSON.stringify(next)) }
  if (!user) return <AuthScreen users={users} onChange={saveUsers} makeId={makeId} onLogin={(next) => { setSession(next.id); localStorage.setItem(SESSION_KEY, next.id) }} />
  return <Workspace user={user} users={users} saveUsers={saveUsers} onLogout={() => { setSession(null); localStorage.removeItem(SESSION_KEY) }} />
}

function Workspace({ user, users, saveUsers, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const groups = user.groups || []
  const selectedGroup = groups.find((group) => group.id === selectedGroupId)
  const allExpenses = flattenExpenses(groups)
  function updateGroups(nextGroups) { saveUsers(users.map((item) => item.id === user.id ? { ...item, groups: nextGroups } : item)) }
  function openGroup(groupId) { setSelectedGroupId(groupId); setActiveTab('my-groups') }
  function mutateSelected(updater) { if (selectedGroup) updateGroups(groups.map((group) => group.id === selectedGroup.id ? updater(group) : group)) }
  function createGroup(event) { event.preventDefault(); const form = event.currentTarget; const group = { id: makeId('group'), name: form.name.value.trim(), description: form.description.value.trim() || 'Shared expense group', category: form.category.value, budget: Number(form.budget.value) || 0, people: [{ id: makeId('person'), name: user.name, email: user.email }], expenses: [] }; if (!group.name) return; updateGroups([...groups, group]); setSelectedGroupId(group.id); form.reset() }
  function addPerson(event) { event.preventDefault(); const form = event.currentTarget; const name = form.name.value.trim(); const email = form.email.value.trim().toLowerCase(); if (!selectedGroup || !name || !email || selectedGroup.people.length >= 6 || selectedGroup.people.some((person) => person.email === email)) return; mutateSelected((group) => ({ ...group, people: [...group.people, { id: makeId('person'), name, email }] })); form.reset() }
  function addExpense(event) { event.preventDefault(); const form = event.currentTarget; const description = form.description.value.trim(); const amount = Number(form.amount.value); if (!selectedGroup || !description || !amount || amount < 0) return; mutateSelected((group) => ({ ...group, expenses: [...group.expenses, { id: makeId('expense'), description, amount, paidBy: form.paidBy.value }] })); form.reset() }
  const removeExpense = (expenseId) => mutateSelected((group) => ({ ...group, expenses: group.expenses.filter((expense) => expense.id !== expenseId) }))
  return <div className="app-shell"><AppHeader user={user} activeTab={activeTab} onTabChange={setActiveTab} onLogout={onLogout} onAddExpense={() => { setActiveTab('my-groups'); setSelectedGroupId(groups[0]?.id || '') }} /><main className="content">{activeTab === 'overview' && <DashboardOverview user={user} groups={groups} expenses={allExpenses} onOpen={openGroup} />}{activeTab === 'my-groups' && <><PageIntro eyebrow="My groups" title="Plan together, clearly." text="Select a group to manage its people, budget, and transactions." /><GroupSetup groups={groups} selected={selectedGroup} onSelect={openGroup} onCreate={createGroup} />{selectedGroup && <SelectedGroup group={selectedGroup} onAddPerson={addPerson} onAddExpense={addExpense} onRemoveExpense={removeExpense} />}</>}{activeTab === 'all-expenses' && <AllExpenses expenses={allExpenses} />}{activeTab === 'settle' && <SettleUpPage groups={groups} user={user} onOpen={openGroup} />}{activeTab === 'activity' && <ActivityPage expenses={allExpenses} />}{activeTab === 'profile' && <ProfilePage user={user} />}</main><footer>SplitEasy <span>·</span> {user.email}</footer></div>
}
