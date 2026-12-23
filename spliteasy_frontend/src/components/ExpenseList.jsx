import Panel from './Panel'
import ExpenseItem from './ExpenseItem'
export default function ExpenseList({ group, currentUser, onRemove, busy }) { return <Panel title="Transactions">{group.expenses.map((expense) => <ExpenseItem key={expense.id} expense={expense} group={group} currentUser={currentUser} onRemove={onRemove} busy={busy} />)}{!group.expenses.length && <p className="empty">No transactions in this group yet.</p>}</Panel> }
