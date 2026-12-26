import { useEffect, useState } from 'react'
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
import { api, normalizeGroup } from './api/client'
import { flattenExpenses } from './utils/calculations'

export default function App() {
  const [session, setSession] = useState(() => localStorage.getItem('spliteasy-token'))
  const [user, setUser] = useState(null)
  const [groups, setGroups] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(Boolean(session))

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem('spliteasy-token')
      setSession(null)
      setUser(null)
      setGroups([])
      setError('Your session expired. Please sign in again.')
    }
    window.addEventListener('spliteasy:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('spliteasy:unauthorized', handleUnauthorized)
  }, [])

  async function loadWorkspace() { const [profile, savedGroups] = await Promise.all([api.me(), api.listGroups()]); setUser(profile.user); setGroups(savedGroups.map(normalizeGroup)) }
  useEffect(() => { if (!session) return; loadWorkspace().catch((requestError) => { setError(requestError.message); localStorage.removeItem('spliteasy-token'); setSession(null) }).finally(() => setLoading(false)) }, [session])

  async function authenticate(action, data) { setError(''); setLoading(true); try { const result = await action(data); localStorage.setItem('spliteasy-token', result.token); setSession(result.token); setUser(result.user) } catch (requestError) { setError(requestError.message) } finally { setLoading(false) } }
  function logout() { localStorage.removeItem('spliteasy-token'); setSession(null); setUser(null); setGroups([]) }
  if (loading && !user) return <main className="auth-page"><p className="muted">Connecting to SplitEasy server...</p></main>
  if (!user) return <AuthScreen error={error} loading={loading} onLogin={(data) => authenticate(api.login, data)} onRegister={(data) => authenticate(api.register, data)} />
  return <Workspace user={user} groups={groups} setGroups={setGroups} onLogout={logout} setError={setError} error={error} />
}

function Workspace({ user, groups, setGroups, onLogout, setError, error }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [busyAction, setBusyAction] = useState('')
  const selectedGroup = groups.find((group) => group.id === selectedGroupId)
  const allExpenses = flattenExpenses(groups)
  const run = async (operation, action = '') => { setError(''); setBusyAction(action); try { return await operation() } catch (requestError) { setError(requestError.message); return null } finally { setBusyAction('') } }
  const openGroup = (groupId) => { setSelectedGroupId(groupId); setActiveTab('my-groups') }
  const openSettleUp = (groupId) => { setSelectedGroupId(groupId); setActiveTab('settle') }
  async function createGroup(event) { event.preventDefault(); const form = event.currentTarget; const data = { name: form.name.value.trim(), description: form.description.value.trim(), category: form.category.value, budget: Number(form.budget.value) || 0 }; const created = await run(() => api.createGroup(data), 'create-group'); if (created) { setGroups((current) => [normalizeGroup(created), ...current]); setSelectedGroupId(created.id || created._id); form.reset() } }
  async function addPerson(event) { event.preventDefault(); const form = event.currentTarget; if (!selectedGroup) return; const person = await run(() => api.addPerson(selectedGroup.id, { name: form.name.value.trim(), email: form.email.value.trim().toLowerCase() }), 'invite-person'); if (person) { setGroups((current) => current.map((group) => group.id === selectedGroup.id ? { ...group, people: [...group.people.filter((item) => item.email !== person.email), normalizeGroup({ people: [person] }).people[0]] } : group)); form.reset() } }
  async function addExpense(event) { event.preventDefault(); const form = event.currentTarget; if (!selectedGroup) return; const expense = await run(() => api.addExpense({ description: form.description.value.trim(), amount: Number(form.amount.value), groupId: selectedGroup.id, category: selectedGroup.category }), 'add-expense'); if (expense) { const nextExpense = { ...expense, id: expense.id || expense._id, paidBy: typeof expense.paidBy === 'object' ? expense.paidBy._id : expense.paidBy, addedBy: { _id: user.id, name: user.name, email: user.email } }; setGroups((current) => current.map((group) => group.id === selectedGroup.id ? { ...group, expenses: [nextExpense, ...group.expenses] } : group)); form.reset() } }
  async function removeExpense(expenseId) { const removed = await run(() => api.deleteExpense(expenseId), 'delete-expense'); if (removed) setGroups((current) => current.map((group) => group.id === selectedGroup?.id ? { ...group, expenses: group.expenses.filter((expense) => expense.id !== expenseId) } : group)) }
  async function deleteGroup() { if (!selectedGroup || !selectedGroup.isOwner || !window.confirm(`Delete "${selectedGroup.name}" and all its expenses? This cannot be undone.`)) return; const deleted = await run(() => api.deleteGroup(selectedGroup.id), 'delete-group'); if (deleted) { setGroups((current) => current.filter((group) => group.id !== selectedGroup.id)); setSelectedGroupId('') } }
  async function decideMembership(groupId, status) { const updated = await run(() => api.updateMembership(groupId, status), `${status}-invitation`); if (updated) { if (status === 'declined') { setGroups((current) => current.filter((group) => group.id !== groupId)); if (selectedGroupId === groupId) setSelectedGroupId('') } else setGroups((current) => current.map((group) => group.id === groupId ? normalizeGroup(updated) : group)) } }
  return <div className="app-shell"><AppHeader user={user} activeTab={activeTab} onTabChange={setActiveTab} onLogout={onLogout} onAddExpense={() => { setActiveTab('my-groups'); setSelectedGroupId(groups.find((group) => group.membershipStatus === 'accepted')?.id || '') }} /><main className="content">{error && <p className="error-message">{error}</p>}{activeTab === 'overview' && <DashboardOverview user={user} groups={groups} expenses={allExpenses} onOpen={openGroup} onMembershipDecision={decideMembership} />}{activeTab === 'my-groups' && <><PageIntro eyebrow="My groups" title="Plan together, clearly." text="Select a group to manage its people, budget, and transactions." /><GroupSetup groups={groups} selected={selectedGroup} onSelect={openGroup} onCreate={createGroup} busy={busyAction === 'create-group'} />{selectedGroup && <SelectedGroup group={selectedGroup} currentUser={user} onMembershipDecision={(status) => decideMembership(selectedGroup.id, status)} onAddPerson={addPerson} onAddExpense={addExpense} onRemoveExpense={removeExpense} onDeleteGroup={deleteGroup} onOpenSettleUp={() => openSettleUp(selectedGroup.id)} busyAction={busyAction} />}</>}{activeTab === 'all-expenses' && <AllExpenses expenses={allExpenses} />}{activeTab === 'settle' && <SettleUpPage groups={groups} selectedGroup={selectedGroup} onOpen={openSettleUp} />}{activeTab === 'activity' && <ActivityPage expenses={allExpenses} />}{activeTab === 'profile' && <ProfilePage user={user} />}</main><footer>SplitEasy <span>·</span> {user.email}</footer></div>
}
