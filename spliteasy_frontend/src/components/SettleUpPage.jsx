import { useEffect, useState } from 'react'
import PageIntro from './PageIntro'
import Panel from './Panel'
import { api } from '../api/client'
import { formatAmount } from '../utils/calculations'

export default function SettleUpPage({ groups, selectedGroup, onOpen }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const activeGroups = groups.filter((group) => group.isOwner || group.membershipStatus === 'accepted')
  const canSettle = selectedGroup && (selectedGroup.isOwner || selectedGroup.membershipStatus === 'accepted')

  useEffect(() => {
    if (!canSettle) {
      setSummary(null)
      setError('')
      return undefined
    }

    let current = true
    setLoading(true)
    setError('')
    api.getSettlements(selectedGroup.id)
      .then((data) => { if (current) setSummary(data) })
      .catch((requestError) => { if (current) setError(requestError.message) })
      .finally(() => { if (current) setLoading(false) })

    return () => { current = false }
  }, [canSettle, selectedGroup?.id])

  return <>
    <PageIntro eyebrow="Settle up" title="Close the loop on shared spending." text="Choose a group to see exactly who should pay whom." />
    {activeGroups.length ? <div className="group-cards">{activeGroups.map((group) => <button className={`group-card ${selectedGroup?.id === group.id ? 'selected' : ''}`} key={group.id} onClick={() => onOpen(group.id)}><span className="group-icon">{group.name.charAt(0)}</span><span><strong>{group.name}</strong><small>{group.people.filter((person) => person.status !== 'pending' && person.status !== 'declined').length} active members</small></span><span className="arrow">→</span></button>)}</div> : <p className="empty">Accept a group invitation or create a group to see settlements.</p>}
    {!selectedGroup && <p className="muted settle-note">Select a group above to calculate its settlement plan.</p>}
    {selectedGroup && !canSettle && <p className="error-message">Accept this group invitation before viewing settlements.</p>}
    {canSettle && loading && <Panel title="Settlement summary"><p className="empty">Calculating the settlement plan...</p></Panel>}
    {canSettle && !loading && error && <p className="error-message">{error}</p>}
    {canSettle && !loading && !error && summary && <SettlementSummary summary={summary} />}
  </>
}

function SettlementSummary({ summary }) {
  return <section className="settlement-layout">
    <div className="settlement-metrics">
      <div className="metric green"><span>Total spent</span><strong>{formatAmount(summary.total)}</strong><small>Across this group</small></div>
      <div className="metric blue"><span>Equal share</span><strong>{formatAmount(summary.share)}</strong><small>Per active member</small></div>
    </div>
    <Panel title="Recommended payments">
      {summary.payments.map((payment) => <div className="settlement-payment" key={`${payment.fromId}-${payment.toId}-${payment.amount}`}><span><strong>{payment.from}</strong> pays <strong>{payment.to}</strong></span><b>{formatAmount(payment.amount)}</b></div>)}
      {!summary.payments.length && <div className="all-settled"><strong>All settled</strong><span>Everyone has paid their equal share.</span></div>}
    </Panel>
    <Panel title="Member balances">
      {summary.balances.map((person) => <div className="settlement-payment" key={person.id}><span><strong>{person.name}</strong><small>{person.balance > 0 ? 'is owed' : person.balance < 0 ? 'owes' : 'settled'}</small></span><b className={person.balance > 0 ? 'positive' : person.balance < 0 ? 'negative' : ''}>{person.balance > 0 ? '+' : ''}{formatAmount(person.balance)}</b></div>)}
    </Panel>
  </section>
}
