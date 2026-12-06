import Panel from './Panel'
import { calculateBalances, formatAmount } from '../utils/calculations'
export default function BalanceView({ group }) { return <Panel title="Balances">{calculateBalances(group).map((person) => <div className="row" key={person.id}><span><strong>{person.name}</strong><small>Paid {formatAmount(person.paid)}</small></span><b className={person.balance >= 0 ? 'positive' : 'negative'}>{person.balance >= 0 ? '+' : ''}{formatAmount(person.balance)}</b></div>)}</Panel> }
