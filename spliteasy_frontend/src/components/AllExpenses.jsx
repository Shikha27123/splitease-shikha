import PageIntro from './PageIntro'
import Panel from './Panel'
import { categoryLabels, formatAmount } from '../utils/calculations'
export default function AllExpenses({ expenses }) { return <><PageIntro eyebrow="All expenses" title="Every transaction in one place." text="Review spending across all your groups." /><Panel title={`${expenses.length} transactions`}>{expenses.map((item) => <div className="row" key={item.id}><span><strong>{item.description}</strong><small>{item.group.name} · {categoryLabels[item.group.category]}</small></span><b>{formatAmount(item.amount)}</b></div>)}{!expenses.length && <p className="empty">No expenses have been added yet.</p>}</Panel></> }
