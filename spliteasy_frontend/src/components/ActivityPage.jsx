import PageIntro from './PageIntro'
import Panel from './Panel'
import { formatAmount } from '../utils/calculations'
export default function ActivityPage({ expenses }) { return <><PageIntro eyebrow="Activity" title="A clear history of changes." text="Recent expense activity from every group." /><Panel title="Recent activity">{expenses.map((item) => <div className="row" key={item.id}><span><strong>{item.description} was added</strong><small>{item.group.name}</small></span><b>{formatAmount(item.amount)}</b></div>)}{!expenses.length && <p className="empty">Activity will appear as your groups change.</p>}</Panel></> }
