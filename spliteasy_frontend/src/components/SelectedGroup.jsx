import { calculateTotal, categoryLabels } from '../utils/calculations'
import ExpenseForm from './ExpenseForm'
import ExpenseList from './ExpenseList'
import BalanceView from './BalanceView'
import Totals from './Totals'
import Panel from './Panel'

export default function SelectedGroup({ group, onAddPerson, onAddExpense, onRemoveExpense }) {
  return <section className="selected-group"><div className="selected-heading"><div><p className="eyebrow">Selected group</p><h2>{group.name}</h2><p className="muted">{group.description}</p></div><span className="category-tag">{categoryLabels[group.category]}</span></div><Totals total={calculateTotal(group.expenses)} budget={group.budget} /><div className="detail-grid"><Panel title="People"><div className="people">{group.people.map((person) => <span className="person" key={person.id}><span className="avatar">{person.name.charAt(0)}</span>{person.name}<small>{person.email}</small></span>)}</div><form className="person-form" onSubmit={onAddPerson}><input name="name" placeholder="Person name" required /><input name="email" type="email" placeholder="Email" required /><button className="secondary button">Add person</button></form></Panel><ExpenseForm group={group} onSubmit={onAddExpense} /></div><BalanceView group={group} /><ExpenseList group={group} onRemove={onRemoveExpense} /></section>
}
