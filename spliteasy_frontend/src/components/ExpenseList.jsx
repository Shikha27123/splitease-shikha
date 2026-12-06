import Panel from './Panel'
import ExpenseItem from './ExpenseItem'
export default function ExpenseList({ group, onRemove }) { return <Panel title="Transactions">{group.expenses.map((expense) => <ExpenseItem key={expense.id} expense={expense} group={group} onRemove={onRemove} />)}{!group.expenses.length && <p className="empty">No transactions in this group yet.</p>}</Panel> }
