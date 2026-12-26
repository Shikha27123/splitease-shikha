import PageIntro from './PageIntro'
import Panel from './Panel'
export default function ProfilePage({ user }) { return <><PageIntro eyebrow="Profile" title="Your SplitEasy profile." text="Your SplitEasy account information." /><Panel title="Account"><div className="profile"><span className="profile-avatar">{user.name.charAt(0)}</span><div><h3>{user.name}</h3><p className="muted">{user.email}</p><small className="muted">Your account and group data are securely stored in MongoDB through the SplitEasy API.</small></div></div></Panel></> }
