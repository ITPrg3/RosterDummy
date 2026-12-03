import { useMemo, useState } from 'react'
import pilotInfo from './Assets/pilotinfo.json'
import berthCredits from './Assets/berthcredits.json'
import berthGroups from './Assets/berths.json'
import { Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, Bell, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, CreditCard, FileText, LayoutDashboard, LogOut, Menu, Ship, Search, Send, Settings, ShieldCheck, Users, X } from 'lucide-react'

type Role = 'Pilot' | 'Admin' | 'Operator'
type Page = 'Overview' | 'Personal info' | 'My credits' | 'Leave management' | 'Credit transfers' | 'Queue position' | 'Assignment transfer' | 'Upcoming assignments' | 'All assignments' | 'Users' | 'Pilot info' | 'Operations' | 'Pilots On Duty' | 'Credit Scheme'
type User = { id: string; english: string; chinese: string; code: string; group: string; leaveGroup: string; status: 'Active' | 'Inactive'; loa: string; role: string; avatar: string }
type Assignment = { id: string; userId: string; from: string; to: string; vessel: string; date: string; time: string; credit: number; status: 'Confirmed' | 'Pending' | 'Completed'; coPilotId: string; loa: number; draft: number; h: string; q: string; inTow: string; typhoon: string; detention1: string; detention2: string; cancel: string }
type CreditTransfer = { id: number; from: string; to: string; credit: number; date: string; note: string; type: 'in' | 'out'; executor: 'Self transfer' | 'Admin transfer' }

const users: User[] = pilotInfo.map(pilot => ({
  id: `u${pilot.id}`,
  english: pilot.name,
  chinese: pilot.shortName,
  code: String(pilot.code),
  group: pilot.group ?? 'Unassigned',
  leaveGroup: String(pilot.leaveGroup),
  status: pilot.status === 'active' ? 'Active' : 'Inactive',
  loa: `${pilot.loa}m`,
  role: 'Pilot',
  avatar: pilot.name.split(/\s+/).slice(0, 2).map(part => part[0]).join(''),
}))
const loggedInPilot = users[0]
const initialAssignments: Assignment[] = berthCredits
  .filter(berth => berth.from !== '?WA' && berth.to !== '?WA')
  .slice(0, 5)
  .map((berth, index) => ({
  id: `A-${2048 + index}`,
  userId: 'u1',
  from: berth.from,
  to: berth.to,
  vessel: ['Ever Given', 'SPECTRUM OF THE SEAS', 'TAURUS', 'MSC MAKALU III', 'MSC IRINA'][index],
  date: ['2026-12-03', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'][index],
  time: ['08:00', '16:00', '06:15', '10:40', '14:30'][index],
  credit: berth.credit,
  status: (['Confirmed', 'Confirmed', 'Pending', 'Confirmed', 'Pending'] as Assignment['status'][])[index],
  coPilotId: ['u2', 'u3', 'u4', 'u2', 'u5'][index],
  loa: [399.9, 347.0, 243.0, 365.0, 399.8][index],
  draft: [14.5, 13.2, 10.8, 14.0, 14.2][index],
  h: ['No', 'Yes', 'No', 'No', 'No'][index],
  q: ['No', 'No', 'Yes', 'No', 'No'][index],
  inTow: ['No', 'No', 'No', 'Yes', 'No'][index],
  typhoon: ['No', 'No', 'No', 'No', 'No'][index],
  detention1: ['0 min', '15 min', '0 min', '0 min', '5 min'][index],
  detention2: ['0 min', '0 min', '10 min', '0 min', '0 min'][index],
  cancel: ['No', 'No', 'No', 'Yes', 'No'][index],
}))
const navItems: Record<Role, { page: Page; icon: typeof Ship }[]> = {
  Pilot: [{page:'Overview',icon:LayoutDashboard},{page:'Personal info',icon:FileText},{page:'My credits',icon:CreditCard},{page:'Credit Scheme',icon:CreditCard},{page:'Leave management',icon:Calendar},{page:'Credit transfers',icon:ArrowRight},{page:'Queue position',icon:Users},{page:'Assignment transfer',icon:Send},{page:'Upcoming assignments',icon:Ship},{page:'All assignments',icon:Activity}],
  Admin: [{page:'Overview',icon:LayoutDashboard},{page:'Pilots On Duty',icon:Users},{page:'Users',icon:Users},{page:'All assignments',icon:Calendar},{page:'Credit Scheme',icon:CreditCard},{page:'Credit transfers',icon:CreditCard},{page:'Leave management',icon:FileText},{page:'Operations',icon:Activity}],
  Operator: [{page:'Overview',icon:LayoutDashboard},{page:'Pilots On Duty',icon:Users},{page:'Operations',icon:Activity},{page:'All assignments',icon:Calendar},{page:'Credit Scheme',icon:CreditCard},{page:'Queue position',icon:Users},{page:'Assignment transfer',icon:Send}],
}

function Logo({light=false}:{light?:boolean}) { return <div className={`brand ${light?'light':''}`}><div className="brand-mark"><Ship size={21}/></div><div><strong>HKPA</strong><span>ROSTER</span></div></div> }
function Badge({children,tone='green'}:{children:React.ReactNode,tone?:string}) { return <span className={`badge ${tone}`}><i/>{children}</span> }
function Modal({title,onClose,children}:{title:string,onClose:()=>void,children:React.ReactNode}) { return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={18}/></button></div>{children}</div></div> }

export default function App() {
  const [role,setRole]=useState<Role|null>(null)
  const [page,setPage]=useState<Page>('Overview')
  const [mobileOpen,setMobileOpen]=useState(false)
  const [assignments,setAssignments]=useState(initialAssignments)
  const [toast,setToast]=useState('')
  const [credits,setCredits]=useState(142)
  const [transfers,setTransfers]=useState<CreditTransfer[]>([
    {id:1,from:`${loggedInPilot.code} · ${loggedInPilot.english}`,to:`${users[1].code} · ${users[1].english}`,credit:60,date:'Nov 28, 2026',note:'Duty exchange',type:'out',executor:'Self transfer'},
    {id:2,from:`${users[2].code} · ${users[2].english}`,to:`${loggedInPilot.code} · ${loggedInPilot.english}`,credit:45,date:'Nov 25, 2026',note:'Credit adjustment',type:'in',executor:'Admin transfer'},
    {id:3,from:`${loggedInPilot.code} · ${loggedInPilot.english}`,to:`${users[3].code} · ${users[3].english}`,credit:55,date:'Nov 21, 2026',note:'Roster coverage',type:'out',executor:'Admin transfer'},
    {id:4,from:`${users[4].code} · ${users[4].english}`,to:`${loggedInPilot.code} · ${loggedInPilot.english}`,credit:53,date:'Nov 18, 2026',note:'Assignment exchange',type:'in',executor:'Self transfer'},
    {id:5,from:`${loggedInPilot.code} · ${loggedInPilot.english}`,to:`${users[5].code} · ${users[5].english}`,credit:52,date:'Nov 14, 2026',note:'Duty reassignment',type:'out',executor:'Self transfer'},
    {id:6,from:`${loggedInPilot.code} · ${loggedInPilot.english}`,to:`${users[6].code} · ${users[6].english}`,credit:60,date:'Nov 10, 2026',note:'Administrative correction',type:'out',executor:'Admin transfer'},
  ])
  const [leaves,setLeaves]=useState([{id:1,type:'Time off',date:'Dec 18, 2026',duration:'8 hours',status:'Approved'}])
  const notify=(s:string)=>{setToast(s);setTimeout(()=>setToast(''),3200)}
  const openPage=(p:Page)=>{setPage(p);setMobileOpen(false)}
  if(!role) return <Login onLogin={r=>{setRole(r);setPage('Overview')}}/>
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}><div className="sidebar-top"><Logo/><button className="sidebar-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div><nav>{navItems[role].map(({page:p,icon:Icon})=><button key={p} className={page===p?'active':''} onClick={()=>openPage(p)}><Icon size={18}/><span>{p}</span>{p==='Leave management'&&<em>2</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="system-status"><span/><div><b>All systems operational</b><small>Last synced just now</small></div></div><button className="account" onClick={()=>{setRole(null)}}><span className="avatar">{loggedInPilot.avatar}</span><span><b>{role==='Pilot'?loggedInPilot.english:'Alex Morgan'}</b><small>{role}</small></span><LogOut size={16}/></button></div>
    </aside>{mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>}
    <main><header><button className="menu-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">HKPA / <b>{page}</b></div><div className="header-actions"><button className="search-btn"><Search size={17}/><span>Search anything...</span><kbd>⌘ K</kbd></button><button className="icon-btn bell"><Bell size={19}/><i/></button><div className="header-user"><span className="avatar small">{loggedInPilot.avatar}</span><ChevronDown size={14}/></div></div></header>
      <div className="content"><div className="page-heading"><div><p>{page==='Overview'?'WEDNESDAY, 2 DECEMBER 2026':'PILOT WORKSPACE'}</p><h1>{page==='Overview'?`Good morning, ${role==='Pilot'?loggedInPilot.english:role}.`:page}</h1><span>{page==='Overview'?'Here’s what’s happening with your schedule today.':page==='All assignments'?'A unified view across the entire pilot roster.':'Manage your pilot records and operations.'}</span></div>{page==='Overview'&&role==='Pilot'&&<button className="button dark" onClick={()=>openPage('Upcoming assignments')}><Calendar size={16}/> View schedule <ArrowRight size={16}/></button>}</div>
        {page==='Overview'?<Overview role={role} credits={credits} assignments={assignments} openPage={openPage}/>:null}
        {page==='Personal info'?<PersonalInfo/>:null}
        {page==='My credits'?<Credits credits={credits} transfers={transfers} openPage={openPage}/>:null}
        {page==='Leave management'?<Leave role={role} credit={credits} leaves={leaves} setLeaves={setLeaves} notify={notify}/>:null}
        {page==='Credit transfers'?<Transfers role={role} credits={credits} setCredits={setCredits} transfers={transfers} setTransfers={setTransfers} notify={notify}/>:null}
        {page==='Queue position'?<Queue/>:null}
        {page==='Assignment transfer'?<TransferAssignment assignments={assignments} setAssignments={setAssignments} notify={notify}/>:null}
        {page==='Upcoming assignments'?<Assignments own assignments={assignments}/>:null}
        {page==='All assignments'?<Assignments assignments={assignments}/>:null}
        {page==='Users'?<UsersPage/>:null}
        {page==='Pilot info'?<UsersPage activeOnly/>:null}
        {page==='Operations'?<Operations assignments={assignments} openPage={openPage}/>:null}
        {page==='Pilots On Duty'?<PilotsOnDuty/>:null}
        {page==='Credit Scheme'?<CreditScheme/>:null}
      </div>
    </main>{toast&&<div className="toast"><Check size={17}/>{toast}</div>}
  </div>
}

function Login({onLogin}:{onLogin:(r:Role)=>void}) { const [role,setRole]=useState<Role>('Pilot');const [email,setEmail]=useState('pilot@hkpa.example');const [show,setShow]=useState(false);const selectRole=(nextRole:Role)=>{setRole(nextRole);setEmail(`${nextRole.toLowerCase()}@hkpa.example`)};return <div className="login-page"><div className="login-left"><Logo light/><div className="login-copy"><span className="eyebrow">MARITIME OPERATIONS, SIMPLIFIED</span><h1>Every pilot.<br/>Every assignment.<br/><em>One clear view.</em></h1><p>A modern operations platform designed for Hong Kong's pilots. Stay connected, organized, and ready for what's next.</p><div className="login-features"><span><Check/> Role-aware workspace</span><span><Check/> Real-time operations</span><span><Check/> Secure by design</span></div></div><footer>© 2026 HKPA Roster <span>Hong Kong, 22.3193° N</span></footer></div><div className="login-right"><div className="login-card"><div className="mobile-logo"><Logo/></div><div className="login-title"><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your workspace</h2><p>Choose your role to explore the platform.</p></div><div className="role-switch">{(['Pilot','Admin','Operator'] as Role[]).map(r=><button key={r} className={role===r?'selected':''} onClick={()=>selectRole(r)}><span>{r==='Pilot'?<Ship/>:r==='Admin'?<ShieldCheck/>:<Activity/>}</span>{r}</button>)}</div><form onSubmit={e=>{e.preventDefault();onLogin(role)}}><label>Email address<div className="input-icon"><span>@</span><input value={email} onChange={e=>setEmail(e.target.value)} type="email"/></div></label><label>Password<div className="input-row"><input type={show?'text':'password'} defaultValue="hkpa2026"/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div></label><div className="form-meta"><label className="check"><input type="checkbox" defaultChecked/> Keep me signed in</label><button type="button">Forgot password?</button></div><button className="button login-submit" type="submit">Continue as {role} <ArrowRight size={18}/></button></form><div className="demo-note"><ShieldCheck size={17}/><span>Demo workspace · No real credentials required</span></div></div></div></div> }

function Overview({role,credits,assignments,openPage}:{role:Role,credits:number,assignments:Assignment[],openPage:(p:Page)=>void}) { const upcoming=assignments.filter(a=>a.status!=='Completed').slice(0,3);return <><div className="stats-grid">{role==='Pilot'?<Stat label="Available credits" value={String(Math.trunc(credits))} unit="" icon={CreditCard} foot="+7 this week" tone="green"/>:<button className="stat-card-link" onClick={()=>openPage('Pilot info')}><Stat label="Active pilots" value={String(users.filter(u=>u.status==='Active').length)} unit="on roster" icon={Users} foot="View active pilot list" tone="green"/></button>}<Stat label={role==='Pilot'?'Upcoming assignments':'Assignments today'} value={role==='Pilot'?'4':'16'} unit={role==='Pilot'?'this week':'scheduled'} icon={Calendar} foot="Next at 08:30" tone="blue"/>{role==='Pilot'&&<><Stat label="Queue position" value="03" unit="of 24 pilots" icon={Users} foot="2 positions up" tone="orange"/><Stat label="Current status" value="Active" unit="On duty" icon={Activity} foot="Since 07:00 today" tone="green"/></>}{role!=='Pilot'&&<Stat label="Leave requests" value="02" unit="pending" icon={Users} foot="Awaiting review" tone="orange"/>}</div><div className="overview-grid"><section className="panel schedule-panel"><div className="panel-title"><div><h3>Upcoming assignments</h3><p>{role==='Pilot'?'Your next scheduled pilot duties':'Assignments across the pilot roster'}</p></div><button className="link-btn" onClick={()=>openPage(role==='Pilot'?'Upcoming assignments':'All assignments')}>View all <ArrowRight size={15}/></button></div><div className="table-wrap"><table><thead><tr><th>ASSIGNMENT</th><th>DATE & TIME</th><th>BASIC CREDITS</th><th>STATUS</th></tr></thead><tbody>{upcoming.map(a=><tr key={a.id}><td><div className="route"><span className="route-icon"><Ship size={17}/></span><div><b>{a.from} → {a.to}</b><small>{a.vessel} · {a.id}</small></div></div></td><td><b>{new Date(a.date+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}</b><small>{a.time}</small></td><td>{a.credit}</td><td><Badge tone={a.status==='Pending'?'orange':'green'}>{a.status}</Badge></td></tr>)}</tbody></table></div></section>{role==='Pilot'&&<section className="panel queue-card"><div className="panel-title"><div><h3>Queue position</h3><p>Live dispatch queue</p></div><button className="icon-btn"><Activity size={16}/></button></div><div className="queue-number"><span>YOUR POSITION</span><strong>03</strong><p>of 24 active pilots</p></div><div className="queue-line"><div style={{width:'13%'}}/></div><div className="queue-person"><div className="stacked"><span>JT</span><span>SL</span><span className="you">AL</span><span>+21</span></div><small>2 positions closer since 07:00</small></div><button className="button muted full" onClick={()=>openPage('Queue position')}>View full queue <ArrowRight size={15}/></button></section>}</div><div className="lower-grid"><section className="panel quick-actions"><div className="panel-title"><div><h3>Quick actions</h3><p>Common tasks, one click away</p></div></div><div className="action-grid">{[{p:'Leave management' as Page,l:'Apply for leave',i:Calendar},{p:'Credit transfers' as Page,l:'Transfer credits',i:ArrowUpRight},{p:'Assignment transfer' as Page,l:'Transfer assignment',i:Send},{p:'Personal info' as Page,l:'Personal info',i:FileText}].map(x=><button key={x.l} onClick={()=>openPage(x.p)}><span><x.i size={19}/></span><b>{x.l}</b><ChevronRight size={16}/></button>)}</div></section><section className="panel activity-card"><div className="panel-title"><div><h3>Recent activity</h3><p>Updates from your workspace</p></div></div><div className="activity"><span className="dot green"><Check size={14}/></span><div><b>Assignment confirmed</b><p>Ever Given · Dec 3</p><small>12 minutes ago</small></div></div><div className="activity"><span className="dot blue"><ArrowDownLeft size={14}/></span><div><b>3 credits received</b><p>From Carmen Wong</p><small>2 hours ago</small></div></div><div className="activity"><span className="dot orange"><Calendar size={14}/></span><div><b>Leave request approved</b><p>December 18 · Annual leave</p><small>Yesterday</small></div></div></section></div></> }
function Stat({label,value,unit,icon:Icon,foot,tone}:{label:string,value:string,unit:string,icon:typeof Ship,foot:string,tone:string}) {return <section className="stat-card"><div className="stat-top"><span>{label}</span><i className={tone}><Icon size={18}/></i></div><div className="stat-value">{value} <small>{unit}</small></div><div className={`stat-foot ${tone}`}><ArrowUpRight size={13}/>{foot}</div></section>}

function PersonalInfo(){const u=users[0];return <section className="panel profile-card"><div className="profile-top"><span className="avatar large">AL</span><div><h2>{u.english}</h2><p>{u.chinese}</p><Badge>{u.status}</Badge></div></div><div className="info-grid">{[['English Name',u.english],['Chinese Name',u.chinese],['Pilot Code',u.code],['Group',u.group],['Leave Group',u.leaveGroup],['Status',u.status],['LOA (Length Overall)',u.loa],['Classification',u.role]].map(([l,v])=><div key={l}><span>{l}</span><b>{v}</b></div>)}</div></section>}

type CreditActivitySortKey = 'activity' | 'detail' | 'date' | 'credit'

function Credits({credits,transfers,openPage}:{credits:number,transfers:CreditTransfer[],openPage:(p:Page)=>void}){
  const [preset,setPreset]=useState(7)
  const [from,setFrom]=useState('2026-11-26')
  const [to,setTo]=useState('2026-12-02')
  const [sort,setSort]=useState<{key:CreditActivitySortKey;direction:'asc'|'desc'}>({key:'date',direction:'desc'})
  const activities=useMemo(()=>{
    const transferRows=transfers.map(t=>({
      id:`transfer-${t.id}`,
      activity:t.type==='out'?'Transfer sent':'Credit received',
      detail:t.type==='out'?t.to:t.from,
      date:t.date,
      credit:t.type==='out'?-t.credit:t.credit,
    }))
    const rows=[
      ...transferRows,
      {id:'assignment-1',activity:'Assignment completed',detail:'TAURUS',date:'Dec 2, 2026',credit:60},
      {id:'assignment-2',activity:'Assignment completed',detail:'EVER CHANT',date:'Nov 29, 2026',credit:55},
    ]
    return rows.sort((a,b)=>{
      let result=0
      if(sort.key==='credit') result=a.credit-b.credit
      else if(sort.key==='date') result=new Date(a.date).getTime()-new Date(b.date).getTime()
      else result=a[sort.key].localeCompare(b[sort.key])
      return sort.direction==='asc'?result:-result
    })
  },[transfers,sort])
  const sortBy=(key:CreditActivitySortKey)=>setSort(current=>({key,direction:current.key===key&&current.direction==='asc'?'desc':'asc'}))
  return <>
    <div className="credit-summary"><div><span>CURRENT BALANCE</span><strong>{credits}</strong><p>Last updated just now</p></div><div><span>EARNED THIS PERIOD</span><strong className="positive">+115</strong></div><div><span>TRANSFERS</span><strong>−60</strong></div></div>
    <section className="panel"><div className="panel-title"><div><h3>Credit activity</h3><p>Review earned and transferred credit by date</p></div><div className="presets">{[[7,'7 days'],[30,'1 month'],[60,'2 months']].map(([d,l])=><button className={preset===d?'active':''} key={d} onClick={()=>setPreset(Number(d))}>{l}</button>)}</div></div>
      <div className="filters"><label>Start date<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><span>to</span><label>End date<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label><div className="filter-period">Showing selected {preset}-day period</div><button className="button dark transfer-credits-btn" onClick={()=>openPage('Credit transfers')}><Send size={16}/> Transfer credits</button></div>
      <div className="table-wrap"><table><thead><tr>{([
        ['activity','ACTIVITY'],
        ['detail','DETAIL'],
        ['date','DATE'],
        ['credit','CREDITS'],
      ] as [CreditActivitySortKey,string][]).map(([key,label])=><th key={key} aria-sort={sort.key===key?(sort.direction==='asc'?'ascending':'descending'):'none'}><button className="table-sort" onClick={()=>sortBy(key)}>{label}<span aria-hidden="true">{sort.key===key?(sort.direction==='asc'?'↑':'↓'):'↕'}</span></button></th>)}</tr></thead><tbody>{activities.map(row=><tr key={row.id}><td><b>{row.activity}</b></td><td>{row.detail}</td><td>{row.date}</td><td className={row.credit<0?'negative':'positive'}>{row.credit>0?'+':''}{row.credit}</td></tr>)}</tbody></table></div>
    </section>
  </>
}

function Leave({role,credit,leaves,setLeaves,notify}:{role:Role;credit:number;leaves:any[];setLeaves:React.Dispatch<React.SetStateAction<any[]>>;notify:(s:string)=>void}){
  const [modal,setModal]=useState(false)
  const [start,setStart]=useState('')
  const [end,setEnd]=useState('')
  const adminLeaves=[
    {pilot:users[0].english,type:'Time Off',start:'2026-12-03 08:00',end:'2026-12-03 12:00',executor:'Pilot'},
    {pilot:users[1].english,type:'A',start:'2026-12-04',end:'2026-12-06',executor:'Operation System'},
    {pilot:users[2].english,type:'B',start:'2026-12-08',end:'2026-12-09',executor:'Admin'},
    {pilot:users[3].english,type:'例',start:'2026-12-10',end:'2026-12-10',executor:'Pilot'},
    {pilot:users[4].english,type:'公事',start:'2026-12-12',end:'2026-12-12',executor:'Operation System'},
    {pilot:users[5].english,type:'大假',start:'2026-12-15',end:'2026-12-22',executor:'Admin'},
    {pilot:users[6].english,type:'長假',start:'2027-01-04',end:'2027-01-18',executor:'Operation System'},
  ]
  const apply=()=>{if(credit<=-2000){notify(`你的 Credit 已達到 ${credit}，禁止請假`);return}setModal(true)}
  const submit=()=>{if(credit<=-2000)return notify(`你的 Credit 已達到 ${credit}，禁止請假`);const a=new Date(start).getTime(),b=new Date(end).getTime();if(!a||!b)return notify('Choose a start and end time');if(b-a<2*60*60*1000)return notify('Minimum time off duration is 2 hours');if(a-Date.now()<6*60*60*1000)return notify('Submit time off at least 6 hours in advance');setLeaves([{id:Date.now(),type:'Time Off',date:new Date(start).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),duration:`${(b-a)/3600000} hours`,status:'Pending'},...leaves]);setModal(false);notify('Time off request submitted')}
  if(role==='Admin')return <section className="panel"><div className="panel-title"><div><h3>Leave management</h3><p>All pilot leave requests</p></div></div><div className="table-wrap"><table><thead><tr><th>PILOT</th><th>LEAVE TYPE</th><th>START DATE</th><th>END DATE</th><th>EXECUTOR</th></tr></thead><tbody>{adminLeaves.map((leave,index)=><tr key={`${leave.pilot}-${index}`}><td><b>{leave.pilot}</b></td><td><Badge tone={leave.type==='Time Off'?'blue':'gray'}>{leave.type}</Badge></td><td>{leave.start}</td><td>{leave.end}</td><td><Badge tone={leave.executor==='Admin'?'orange':leave.executor==='Pilot'?'blue':'green'}>{leave.executor}</Badge></td></tr>)}</tbody></table></div></section>
  return <><div className="section-bar"><div className="mini-stat"><Calendar/><div><span>AVAILABLE TIME OFF</span><b>18 days</b></div></div><button className="button dark" onClick={apply}><span>+</span> Apply for time off</button></div><section className="panel"><div className="panel-title"><div><h3>My time off history</h3><p>Your current and previous requests</p></div></div><div className="table-wrap"><table><thead><tr><th>TYPE</th><th>DATE</th><th>DURATION</th><th>STATUS</th></tr></thead><tbody>{leaves.map(l=><tr key={l.id}><td><b>{l.type}</b></td><td>{l.date}</td><td>{l.duration}</td><td><Badge tone={l.status==='Pending'?'orange':'green'}>{l.status}</Badge></td></tr>)}</tbody></table></div></section>{modal&&<Modal title="Apply for time off" onClose={()=>setModal(false)}><div className="modal-body"><label>Leave type<select><option>Time Off</option></select></label><div className="form-grid"><label>Start date & time<input type="datetime-local" value={start} onChange={e=>setStart(e.target.value)}/></label><label>End date & time<input type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)}/></label></div><label>Reason<textarea placeholder="Optional note for your request"/></label><div className="notice"><Clock3 size={16}/> Minimum 2 hours · Submit at least 6 hours in advance</div><div className="modal-actions"><button className="button muted" onClick={()=>setModal(false)}>Cancel</button><button className="button dark" onClick={submit}>Submit request</button></div></div></Modal>}</>
}

type TransferSortKey = 'to' | 'credit' | 'date' | 'note' | 'executor'
const transferColumns: { key: TransferSortKey; label: string }[] = [
  { key: 'to', label: 'TO' },
  { key: 'credit', label: 'CREDIT' },
  { key: 'date', label: 'DATE' },
  { key: 'note', label: 'NOTE' },
  { key: 'executor', label: 'EXECUTOR' },
]

function Transfers({role,credits,setCredits,transfers,setTransfers,notify}:{role:Role;credits:number;setCredits:(n:number)=>void;transfers:CreditTransfer[];setTransfers:(x:CreditTransfer[])=>void;notify:(s:string)=>void}){
  const [to,setTo]=useState(String(users[1].id))
  const [credit,setCredit]=useState(1)
  const [modal,setModal]=useState(false)
  const [recipientFilter,setRecipientFilter]=useState('')
  const [sort,setSort]=useState<{key:TransferSortKey;direction:'asc'|'desc'}>({key:'date',direction:'desc'})
  const recipients=useMemo(()=>Array.from(new Set(transfers.map(t=>t.to))).sort((a,b)=>a.localeCompare(b)),[transfers])
  const sortedTransfers=useMemo(()=>transfers.filter(t=>!recipientFilter||t.to===recipientFilter).sort((a,b)=>{
    let result=0
    if(sort.key==='credit') result=a.credit-b.credit
    else if(sort.key==='date') result=new Date(a.date).getTime()-new Date(b.date).getTime()
    else result=a[sort.key].localeCompare(b[sort.key])
    return sort.direction==='asc'?result:-result
  }),[transfers,recipientFilter,sort])
  const sortBy=(key:TransferSortKey)=>setSort(current=>({key,direction:current.key===key&&current.direction==='asc'?'desc':'asc'}))
  const submit=()=>{
    if(!Number.isInteger(credit)||credit<=0)return notify('Credit must be a positive integer')
    if(credit>credits)return notify('Insufficient credit balance')
    const target=users.find(u=>u.id===to)!
    setCredits(credits-credit)
    setTransfers([{id:Date.now(),from:`${loggedInPilot.code} · ${loggedInPilot.english}`,to:`${target.code} · ${target.english}`,credit,date:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),note:'Credit transfer',type:'out',executor:role==='Admin'?'Admin transfer':'Self transfer'},...transfers])
    setModal(false)
    notify(`${credit} credits transferred to ${target.english}`)
  }
  return <>
    <div className="section-bar"><div className="transfer-balance"><span>YOUR AVAILABLE CREDIT</span><b>{credits}</b></div><button className="button dark" onClick={()=>setModal(true)}><Send size={16}/> Transfer credits</button></div>
    <section className="panel"><div className="panel-title"><div><h3>All credit transfer history</h3><p>Transfers across all users in your workspace</p></div><label className="transfer-recipient-filter">Transfer to<select value={recipientFilter} onChange={e=>setRecipientFilter(e.target.value)}><option value="">All recipients</option>{recipients.map(recipient=><option key={recipient} value={recipient}>{recipient}</option>)}</select></label></div>
      <div className="table-wrap"><table><thead><tr>{transferColumns.map(column=><th key={column.key} aria-sort={sort.key===column.key?(sort.direction==='asc'?'ascending':'descending'):'none'}><button className="table-sort" onClick={()=>sortBy(column.key)}>{column.label}<span aria-hidden="true">{sort.key===column.key?(sort.direction==='asc'?'↑':'↓'):'↕'}</span></button></th>)}</tr></thead><tbody>{sortedTransfers.map(t=><tr key={t.id}><td><b>{t.to}</b></td><td className={t.type==='out'?'negative':'positive'}>{t.type==='out'?'-':''}{t.credit}</td><td>{t.date}</td><td>{t.note}</td><td><Badge tone={t.executor==='Admin transfer'?'orange':'blue'}>{t.executor}</Badge></td></tr>)}</tbody></table></div>
    </section>
    {modal&&<Modal title="Transfer your credits" onClose={()=>setModal(false)}><div className="modal-body"><div className="notice"><ShieldCheck size={17}/> From is fixed to {loggedInPilot.english} ({loggedInPilot.code}).</div><label>From<input value={`${loggedInPilot.english} · ${loggedInPilot.code}`} disabled/></label><label>To<select value={to} onChange={e=>setTo(e.target.value)}>{users.filter(u=>u.id!==loggedInPilot.id).map(u=><option key={u.id} value={u.id}>{u.english} · {u.code}</option>)}</select></label><label>Credit<input type="number" min="1" step="1" value={credit} onChange={e=>setCredit(Number(e.target.value))}/></label><label>Note<input placeholder="Optional transfer note"/></label><div className="transfer-preview"><span>Credit after transfer</span><b>{credits-credit}</b></div><div className="modal-actions"><button className="button muted" onClick={()=>setModal(false)}>Cancel</button><button className="button dark" onClick={submit}>Confirm transfer</button></div></div></Modal>}
  </>
}

function Queue(){const queue=users.map((u,i)=>({...u,pos:i+3})).reverse();queue.unshift({...users[0],pos:1},{...users[1],pos:2});return <div className="queue-layout"><section className="panel queue-hero"><div className="queue-number"><span>YOUR LIVE POSITION</span><strong>03</strong><p>of 24 active pilots</p></div><Badge>Queue moving normally</Badge><p className="muted-copy">Estimated time to next dispatch<br/><b>1 hour 45 minutes</b></p></section><section className="panel"><div className="panel-title"><div><h3>Live dispatch queue</h3><p>Automatically updates as assignments are released</p></div><Badge>Live</Badge></div>{queue.slice(0,6).map((u,i)=><div className={`queue-row ${i===2?'mine':''}`} key={u.id+i}><strong>{String(i+1).padStart(2,'0')}</strong><span className="avatar small">{u.avatar}</span><div><b>{u.english}{i===2&&' (You)'}</b><small>{u.code} · {u.group}</small></div><span>{i===0?'Dispatched':i===1?'Standby':'Available'}</span></div>)}</section></div>}

function TransferAssignment({assignments,setAssignments,notify}:{assignments:Assignment[];setAssignments:React.Dispatch<React.SetStateAction<Assignment[]>>;notify:(s:string)=>void}){const [selected,setSelected]=useState('');const [target,setTarget]=useState('u2');const own=assignments.filter(a=>a.userId==='u1'&&a.status!=='Completed');const submit=()=>{if(!selected)return notify('Choose an assignment to transfer');setAssignments(assignments.map(a=>a.id===selected?{...a,userId:target,status:'Pending'}:a));setSelected('');notify('Assignment transferred and awaiting confirmation')};return <><div className="notice page-notice"><ShieldCheck/> Transfers are restricted to your assignments and qualified pilots.</div><div className="form-layout"><section className="panel"><div className="panel-title"><div><h3>Select your assignment</h3><p>Choose an upcoming duty to transfer</p></div></div><div className="assignment-options">{own.map(a=><button className={selected===a.id?'selected':''} onClick={()=>setSelected(a.id)} key={a.id}><span className="radio"/><div><b>{a.from} → {a.to}</b><small>{a.vessel} · {a.id} · Credit {a.credit}</small></div><span>{new Date(a.date+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}<small>{a.time}</small></span></button>)}</div></section><section className="panel"><div className="panel-title"><div><h3>Transfer details</h3><p>Send to an eligible pilot</p></div></div><div className="modal-body no-pad"><label>Qualified pilot<select value={target} onChange={e=>setTarget(e.target.value)}>{users.filter(u=>u.id!=='u1'&&u.status==='Active').map(u=><option key={u.id} value={u.id}>{u.english} · {u.code}</option>)}</select></label><label>Transfer note<textarea placeholder="Add context for the receiving pilot"/></label><button className="button dark full" onClick={submit} disabled={!own.length}>Transfer assignment <Send size={16}/></button></div></section></div></>}

function Assignments({own=false,assignments}:{own?:boolean;assignments:Assignment[]}){
  const [q,setQ]=useState('')
  const [expanded,setExpanded]=useState<string[]>([])
  const rows=assignments.filter(a=>(!own||a.userId==='u1')&&`${a.from} ${a.to} ${a.vessel} ${a.id} ${users.find(u=>u.id===a.userId)?.english ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const toggleDetails=(id:string)=>setExpanded(current=>current.includes(id)?current.filter(item=>item!==id):[...current,id])
  const nameFor=(id:string)=>users.find(u=>u.id===id)?.english ?? 'Unassigned'
  const dateTimeFor=(date:string,time:string)=>{
    const day=date.split('-')[2]
    return <b>{`${day}/${time.replace(':','')}`}</b>
  }
  const optionalValues=(a:Assignment)=>[['H',a.h],['Q',a.q],['In Tow',a.inTow],['Typhoon',a.typhoon],['Detention 1',a.detention1],['Detention 2',a.detention2],['Cancel',a.cancel]]
  return <section className="panel">
    <div className="panel-title"><div><h3>{own?'Your upcoming assignments':'Roster assignments'}</h3><p>{rows.length} assignments · all dates</p></div><div className="table-search"><Search size={15}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search assignments"/></div></div>
    <div className="table-wrap assignment-table-wrap"><table className="assignment-table"><thead><tr><th>DATE / TIME</th>{!own&&<th>PILOT NAME</th>}<th>COPILOT NAME</th><th>FROM</th><th>TO</th><th>SHIP NAME</th><th>LOA</th><th>DRAFT</th><th>EST. CREDITS</th><th className="assignment-secondary">H</th><th className="assignment-secondary">Q</th><th className="assignment-secondary">IN TOW</th><th className="assignment-secondary">TYPHOON</th><th className="assignment-secondary">DETENTION 1</th><th className="assignment-secondary">DETENTION 2</th><th className="assignment-secondary">CANCEL</th><th className="assignment-more-column">MORE</th></tr></thead>
      <tbody>{rows.map(a=><tr key={a.id}><td>{dateTimeFor(a.date,a.time)}</td>{!own&&<td><b>{nameFor(a.userId)}</b></td>}<td>{nameFor(a.coPilotId)}</td><td>{a.from}</td><td>{a.to}</td><td><b>{a.vessel}</b><small>{a.id}</small></td><td>{a.loa.toFixed(1)} m</td><td>{a.draft.toFixed(1)} m</td><td><b>{a.credit}</b></td><td className="assignment-secondary">{a.h}</td><td className="assignment-secondary">{a.q}</td><td className="assignment-secondary">{a.inTow}</td><td className="assignment-secondary">{a.typhoon}</td><td className="assignment-secondary">{a.detention1}</td><td className="assignment-secondary">{a.detention2}</td><td className="assignment-secondary">{a.cancel}</td><td className="assignment-more-column"><button className="assignment-more" aria-expanded={expanded.includes(a.id)} aria-label={`More details for ${a.id}`} onClick={()=>toggleDetails(a.id)}>...</button>{expanded.includes(a.id)&&<div className="assignment-details">{optionalValues(a).map(([label,value])=><div key={label}><span>{label}</span><b>{value}</b></div>)}</div>}</td></tr>)}</tbody>
    </table></div>
  </section>
}
type PilotSortKey = 'english' | 'code' | 'group' | 'loa' | 'role' | 'status'

function UsersPage({activeOnly=false}:{activeOnly?:boolean}){
  const [sort,setSort]=useState<{key:PilotSortKey;direction:'asc'|'desc'}>({key:'english',direction:'asc'})
  const [pilotList,setPilotList]=useState<User[]>(users)
  const [modal,setModal]=useState(false)
  const [draft,setDraft]=useState({english:'',chinese:'',code:'',group:'A',leaveGroup:'1',loa:'0',status:'Active' as User['status']})
  const columns:{key:PilotSortKey;label:string}[]=[{key:'english',label:'PILOT'},{key:'code',label:'CODE'},{key:'group',label:'GROUP'},{key:'loa',label:'LOA'},{key:'role',label:'CLASSIFICATION'},{key:'status',label:'STATUS'}]
  const rows=useMemo(()=>pilotList.filter(u=>!activeOnly||u.status==='Active').sort((a,b)=>{
    const valueA=String(a[sort.key])
    const valueB=String(b[sort.key])
    const result=valueA.localeCompare(valueB,undefined,{numeric:true})
    return sort.direction==='asc'?result:-result
  }),[activeOnly,pilotList,sort])
  const sortBy=(key:PilotSortKey)=>setSort(current=>({key,direction:current.key===key&&current.direction==='asc'?'desc':'asc'}))
  const addPilot=()=>{
    if(!draft.english.trim()||!draft.code.trim())return
    const initials=draft.english.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('')
    setPilotList(current=>[...current,{id:`u${Date.now()}`,english:draft.english.trim(),chinese:draft.chinese.trim()||'—',code:draft.code.trim(),group:draft.group,leaveGroup:draft.leaveGroup,loa:`${draft.loa}m`,status:draft.status,role:'Pilot',avatar:initials}])
    setDraft({english:'',chinese:'',code:'',group:'A',leaveGroup:'1',loa:'0',status:'Active'})
    setModal(false)
  }
  return <><section className="panel"><div className="panel-title"><div><h3>{activeOnly?'Active pilot information':'Pilot directory'}</h3><p>{rows.length} {activeOnly?'active pilots':'registered pilots'}</p></div><button className="button dark" onClick={()=>setModal(true)}><span>+</span> Add pilot</button></div><div className="table-wrap"><table><thead><tr>{columns.map(column=><th key={column.key} aria-sort={sort.key===column.key?(sort.direction==='asc'?'ascending':'descending'):'none'}><button className="table-sort" onClick={()=>sortBy(column.key)}>{column.label}<span aria-hidden="true">{sort.key===column.key?(sort.direction==='asc'?'↑':'↓'):'↕'}</span></button></th>)}</tr></thead><tbody>{rows.map(u=><tr key={u.id}><td><div className="route"><span className="avatar">{u.avatar}</span><div><b>{u.english}</b><small>{u.chinese}</small></div></div></td><td>{u.code}</td><td>{u.group}</td><td>{u.loa}</td><td>{u.role}</td><td><Badge tone={u.status==='Active'?'green':'gray'}>{u.status}</Badge></td></tr>)}</tbody></table></div></section>
    {modal&&<Modal title="Add new pilot" onClose={()=>setModal(false)}><div className="modal-body"><div className="form-grid"><label>English name<input required value={draft.english} onChange={e=>setDraft({...draft,english:e.target.value})} placeholder="e.g. CHAN T.M."/></label><label>Chinese name<input value={draft.chinese} onChange={e=>setDraft({...draft,chinese:e.target.value})} placeholder="繁體中文"/></label><label>Pilot code<input required value={draft.code} onChange={e=>setDraft({...draft,code:e.target.value})}/></label><label>Group<select value={draft.group} onChange={e=>setDraft({...draft,group:e.target.value})}><option>A</option><option>B</option><option>C</option></select></label><label>Leave group<input type="number" min="0" value={draft.leaveGroup} onChange={e=>setDraft({...draft,leaveGroup:e.target.value})}/></label><label>LOA (m)<input type="number" min="0" step="0.1" value={draft.loa} onChange={e=>setDraft({...draft,loa:e.target.value})}/></label><label>Status<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value as User['status']})}><option>Active</option><option>Inactive</option></select></label></div><div className="modal-actions"><button className="button muted" onClick={()=>setModal(false)}>Cancel</button><button className="button dark" disabled={!draft.english.trim()||!draft.code.trim()} onClick={addPilot}>Create pilot</button></div></div></Modal>}
  </>
}

type DutyLeaveType = 'Time Off' | 'A' | 'B' | '例' | '大假' | '長假'

function PilotsOnDuty(){
  const leaveSamples: {pilotId:string;type?:DutyLeaveType;timeOffStart?:string;timeOffEnd?:string;enteredQueue?:boolean}[]=[
    {pilotId:users[0].id,enteredQueue:true},
    {pilotId:users[2].id,type:'Time Off',timeOffStart:'10:31',timeOffEnd:'12:00'},
    {pilotId:users[4].id},
    {pilotId:users[6].id,enteredQueue:true},
    {pilotId:users[9].id},
    {pilotId:users[1].id,type:'A'},
    {pilotId:users[3].id,type:'B'},
    {pilotId:users[5].id,type:'大假'},
    {pilotId:users[7].id,type:'長假'},
    {pilotId:users[8].id,type:'例'},
  ]
  const periods=[
    {label:'08:31–10:30',start:'08:31',end:'10:30'},
    {label:'10:31–12:00',start:'10:31',end:'12:00'},
    {label:'12:01–14:00',start:'12:01',end:'14:00'},
    {label:'14:01–16:00',start:'14:01',end:'16:00'},
    {label:'16:01–18:00',start:'16:01',end:'18:00'},
    {label:'18:01–20:00',start:'18:01',end:'20:00'},
  ]
  const excludedTypes: DutyLeaveType[]=['A','B','例','大假','長假']
  const rows=leaveSamples
    .map(sample=>({...sample,pilot:users.find(user=>user.id===sample.pilotId)!}))
    .filter(sample=>sample.pilot.status==='Active')
    .filter(sample=>!sample.type||!excludedTypes.includes(sample.type))
  const overlaps=(periodStart:string,periodEnd:string,timeOffStart?:string,timeOffEnd?:string)=>
    Boolean(timeOffStart&&timeOffEnd&&periodStart<=timeOffEnd&&periodEnd>=timeOffStart)
  return <section className="panel"><div className="panel-title"><div><h3>Pilots On Duty</h3><p>Available pilot coverage for the next 24 hours</p></div><Badge tone="blue">{rows.length} available</Badge></div><div className="duty-legend"><span><i className="green"/>On duty</span><span><i className="gray"/>Time Off</span><span><i className="orange"/>Partial availability</span><span><i className="blue"/>入轆</span></div><div className="table-wrap"><table className="duty-table"><thead><tr><th>PILOT</th><th>CODE</th><th>GROUP</th><th>STATUS</th><th>TIME OFF</th><th>ON DUTY PERIOD</th></tr></thead><tbody>{rows.map(({pilot,type,timeOffStart,timeOffEnd,enteredQueue})=><tr key={pilot.id}><td><div className="route"><span className="avatar small">{pilot.avatar}</span><div><b>{pilot.english}</b><small>{pilot.chinese}</small></div></div></td><td>{pilot.code}</td><td>{pilot.group}</td><td><Badge tone={enteredQueue?'blue':type==='Time Off'?'orange':'green'}>{enteredQueue?'入轆':type==='Time Off'?'Partial':'On duty'}</Badge></td><td>{type==='Time Off'&&timeOffStart&&timeOffEnd?`${timeOffStart}–${timeOffEnd}`:'—'}</td><td><div className="duty-periods">{periods.map(period=>{const isOff=type==='Time Off'&&overlaps(period.start,period.end,timeOffStart,timeOffEnd);return <span className={`duty-block ${isOff?'off':'on'}`} title={`${period.label}: ${isOff?'Time Off':'On duty'}`} key={period.label}>{period.label}</span>})}</div></td></tr>)}</tbody></table></div><p className="table-note">Pilots with A, B, 例, 大假 or 長假 are excluded. Green blocks indicate on duty; gray blocks indicate Time Off.</p></section>
}

function CreditScheme(){
  const [time,setTime]=useState('08:30')
  const [from,setFrom]=useState('EQA')
  const [to,setTo]=useState('WA1')
  const [shipName,setShipName]=useState('')
  const [loa,setLoa]=useState('300')
  const [loaScheme,setLoaScheme]=useState('Arrive KC LOA')
  const [draft,setDraft]=useState('12')
  const [detention,setDetention]=useState('0')
  const [shipType,setShipType]=useState('Standard')
  const [otherBonus,setOtherBonus]=useState('None')
  const [showBonusRules,setShowBonusRules]=useState(false)
  const berths=useMemo(()=>Array.from(new Set(berthGroups.flatMap(group=>group.berths))).filter(berth=>berth!=='?WA').sort(),[])
  const loaRules=[
    {name:'Tanker Bulker(H) LOA',rows:[{loa:150,credit:10},{loa:184,credit:15},{loa:220,credit:20},{loa:250,credit:25}]},
    {name:'Arrive KC LOA',rows:[{loa:330,credit:5},{loa:360,credit:10},{loa:380,credit:15}]},
    {name:'Tanker Bulker(W) LOA',rows:[{loa:150,credit:10},{loa:184,credit:15},{loa:220,credit:20},{loa:250,credit:25}]},
    {name:'Arrive URMA',rows:[{loa:220,credit:0}]},
    {name:'Depart KC LOA',rows:[{loa:360,credit:5},{loa:380,credit:10}]},
    {name:'Depart KC Arrive URMA',rows:[{loa:220,credit:0},{loa:390,credit:0}]},
    {name:'Depart YANTIAN LOA',rows:[{loa:360,credit:5},{loa:380,credit:10}]},
    {name:'Arrive YANTIAN LOA',rows:[{loa:330,credit:5},{loa:350,credit:10},{loa:380,credit:15}]},
  ]
  const routeCredit=useMemo(()=>berthCredits.find(item=>item.from===from&&item.to===to)?.credit??berthCredits.find(item=>item.from===from&&item.to==='?WA')?.credit??0,[from,to])
  const minutes=(()=>{
    const [hours,minute]=time.split(':').map(Number)
    return hours*60+minute
  })()
  const nightBonus=minutes<=330||(minutes>=1380&&minutes<=1438)?20:minutes>=331&&minutes<=390?10:0
  const loaBonus=[...(loaRules.find(rule=>rule.name===loaScheme)?.rows??[])].reverse().find(rule=>Number(loa)>=rule.loa)?.credit??0
  const zeroDraftBonusShip=['Tanker','Bulker','Drafter'].includes(shipType)&&Number(draft)>=12
  const draftBonus=zeroDraftBonusShip?0:Number(draft)>=14?5:0
  const detentionRules=[
    {minutes:31,credit:5},
    {minutes:61,credit:10},
    {minutes:91,credit:15},
    {minutes:121,credit:20},
    {minutes:151,credit:25},
    {minutes:181,credit:30},
    {minutes:211,credit:35},
    {minutes:241,credit:40},
    {minutes:271,credit:45},
    {minutes:301,credit:50},
    {minutes:331,credit:55},
    {minutes:361,credit:60},
    {minutes:391,credit:65},
  ]
  const detentionBonus=[...detentionRules].reverse().find(rule=>Number(detention)>=rule.minutes)?.credit??0
  const shipBonus=shipType==='Cruise ship'?8:shipType==='Very large vessel'?6:0
  const miscBonus=otherBonus==='Typhoon signal'?10:otherBonus==='Towage assistance'?6:0
  const bonus=nightBonus+loaBonus+draftBonus+detentionBonus+shipBonus+miscBonus
  return <div className="credit-scheme-layout">
    <section className="panel"><div className="panel-title"><div><h3>Quick Calculator</h3><p>Calculate basic credits and applicable bonuses</p></div></div><div className="credit-calculator">
      <div className="calculator-fields">
        <label>Time<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>
        <label>From<select value={from} onChange={e=>setFrom(e.target.value)}>{berths.map(berth=><option key={berth}>{berth}</option>)}</select></label>
        <label>To<select value={to} onChange={e=>setTo(e.target.value)}>{berths.map(berth=><option key={berth}>{berth}</option>)}</select></label>
        <label>Ship Name<input value={shipName} onChange={e=>setShipName(e.target.value)} placeholder="Enter vessel name"/></label>
        <label>LOA (m)<input type="number" min="0" step="0.1" value={loa} onChange={e=>setLoa(e.target.value)}/></label>
        <label>LOA Rule Set<select value={loaScheme} onChange={e=>setLoaScheme(e.target.value)}>{loaRules.map(rule=><option key={rule.name}>{rule.name}</option>)}</select></label>
        <label>Draft (m)<input type="number" min="0" step="0.1" value={draft} onChange={e=>setDraft(e.target.value)}/></label>
        <label>Detention 1 (minutes)<input type="number" min="0" step="1" value={detention} onChange={e=>setDetention(e.target.value)}/></label>
        <label>Ship<select value={shipType} onChange={e=>setShipType(e.target.value)}><option>Standard</option><option>Tanker</option><option>Bulker</option><option>Drafter</option><option>Cruise ship</option><option>Very large vessel</option></select></label>
        <label>Other<select value={otherBonus} onChange={e=>setOtherBonus(e.target.value)}><option>None</option><option>Typhoon signal</option><option>Towage assistance</option></select></label>
      </div>
      <div className="credit-result-stack"><button className="credit-result bonus" onClick={()=>setShowBonusRules(true)} aria-label="View bonus rules"><span>BONUS</span><strong>+{bonus}</strong><small>{[nightBonus&&`Time +${nightBonus}`,loaBonus&&`LOA +${loaBonus}`,draftBonus&&`Draft +${draftBonus}`,detentionBonus&&`Detention 1 +${detentionBonus}`,shipBonus&&`Ship +${shipBonus}`,miscBonus&&`Other +${miscBonus}`].filter(Boolean).join(' · ')||'No bonus applied'} <ArrowRight size={13}/></small></button><div className="credit-result basic"><span>BASIC CREDITS</span><strong>{routeCredit}</strong><small>{from} → {to}</small></div><div className="credit-total"><span>TOTAL CREDITS</span><b>{routeCredit+bonus}</b></div></div>
    </div></section>
    {showBonusRules&&<div className="drawer-backdrop" onMouseDown={()=>setShowBonusRules(false)}><aside className="bonus-drawer" onMouseDown={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="eyebrow">CREDIT SCHEME</span><h3>Bonus rules</h3></div><button className="icon-btn" onClick={()=>setShowBonusRules(false)}><X size={18}/></button></div><p className="drawer-intro">Applicable bonuses are calculated automatically from the Quick Calculator inputs.</p>{[
      ['Time',`00:00–05:30 adds 20 credits; 05:31–06:30 adds 10 credits; 23:00–23:58 adds 20 credits. Current: ${time} / +${nightBonus}`],
      ['LOA',`Current rule set: ${loaScheme}. LOA: ${loa} m / +${loaBonus} credits.`],
      ['Draft',`Draft of 14 m or more adds 5 credits. Tanker / Bulker / Drafter: 12 m or above adds 0. Current: ${draft} m, ${shipType} / +${draftBonus}`],
      ['Detention 1',`Every completed 30 minutes adds 5 credits, up to 20. Current: ${detention} min / +${detentionBonus}`],
      ['Ship',`Cruise ship adds 8; very large vessel adds 6. Current: ${shipType} / +${shipBonus}`],
      ['Other',`Typhoon signal adds 10; towage assistance adds 6. Current: ${otherBonus} / +${miscBonus}`],
    ].map(([title,description])=><section className="bonus-rule" key={title}><h4>{title}</h4>{title==='Time'?<div className="time-bonus-ranges"><div className={minutes<=330?'active':''}><span>00:00–05:30</span><b>+20 credits</b></div><div className={minutes>=331&&minutes<=390?'active':''}><span>05:31–06:30</span><b>+10 credits</b></div><div className={minutes>=1380&&minutes<=1438?'active':''}><span>23:00–23:58</span><b>+20 credits</b></div></div>:title==='LOA'?<><p>{description}</p><div className="loa-rule-grid">{loaRules.map(rule=>{const activeRule=[...rule.rows].reverse().find(row=>Number(loa)>=row.loa);return <div className={`loa-rule-card ${rule.name===loaScheme?'selected':''}`} key={rule.name}><h5>{rule.name}</h5><div className="loa-rule-head"><span>LOWER BOUND</span><span>CREDIT</span></div>{rule.rows.map(row=><div className={rule.name===loaScheme&&activeRule===row?'active':''} key={`${rule.name}-${row.loa}`}><span>{row.loa}m or above</span><b>+{row.credit}</b></div>)}</div>})}</div></>:title==='Detention 1'?<div className="detention-rules">{detentionRules.map((rule,index)=>{const nextRule=detentionRules[index+1];const selected=Number(detention)>=rule.minutes&&(!nextRule||Number(detention)<nextRule.minutes);return <div className={selected?'active':''} key={rule.minutes}><span>{rule.minutes}m or above</span><b>+{rule.credit}</b></div>})}</div>:<p>{description}</p>}</section>)}<div className="drawer-total"><span>Current bonus</span><b>+{bonus}</b></div></aside></div>}
  </div>
}

function Operations({assignments,openPage}:{assignments:Assignment[],openPage:(p:Page)=>void}){
  const [traffic,setTraffic]=useState([
    {time:'02/1600',callSign:'VRAX7',from:'EQA',to:'WA1',workingPilot:'A. Lee',boardingLocation:'SWIM',workingCoPilot:'C. Wong',assignedPilot:'A. Lee',assignedCoPilot:'J. Chan',loa:'399.9 m',draft:'14.5 m'},
    {time:'03/0800',callSign:'VRBW3',from:'SKCWA',to:'EQA',workingPilot:'S. Lam',boardingLocation:'SUNG',workingCoPilot:'J. Ho',assignedPilot:'S. Lam',assignedCoPilot:'M. Yip',loa:'347.0 m',draft:'13.2 m'},
    {time:'03/1600',callSign:'VRCM6',from:'KEL-1',to:'WA2',workingPilot:'A. Lee',boardingLocation:'SST',workingCoPilot:'T. Cheung',assignedPilot:'A. Lee',assignedCoPilot:'T. Cheung',loa:'243.0 m',draft:'10.8 m'},
    {time:'04/0615',callSign:'VRDS2',from:'JBBA',to:'JBDGA',workingPilot:'K. Ng',boardingLocation:'TWP',workingCoPilot:'P. Lau',assignedPilot:'K. Ng',assignedCoPilot:'P. Lau',loa:'365.0 m',draft:'14.0 m'},
    {time:'05/1040',callSign:'VRET9',from:'TSTE-WA',to:'EQA',workingPilot:'W. Chow',boardingLocation:'TCK(E)',workingCoPilot:'D. Mak',assignedPilot:'W. Chow',assignedCoPilot:'D. Mak',loa:'399.8 m',draft:'14.2 m'},
  ])
  const [pendingChange,setPendingChange]=useState<{index:number;field:'workingPilot'|'workingCoPilot';pilot:string}|null>(null)
  const activePilots=users.filter(user=>user.status==='Active')
  const choosePilot=(index:number,field:'workingPilot'|'workingCoPilot',pilot:string)=>setPendingChange({index,field,pilot})
  const confirmChange=()=>{
    if(!pendingChange)return
    setTraffic(current=>current.map((row,index)=>index===pendingChange.index?{...row,[pendingChange.field]:pendingChange.pilot}:row))
    setPendingChange(null)
  }
  return <>
    <div className="stats-grid"><Stat label="Scheduled today" value={String(assignments.length)} unit="movements" icon={Calendar} foot="2 awaiting confirmation" tone="blue"/><button className="stat-card-link" onClick={()=>openPage('Pilots On Duty')}><Stat label="Pilots on duty" value="18" unit="active" icon={Users} foot="View 24-hour availability" tone="green"/></button><Stat label="Port movements" value="42" unit="today" icon={Activity} foot="16% above average" tone="orange"/></div>
    <section className="panel"><div className="panel-title"><div><h3>Traffic List</h3><p>Live vessel movement assignments</p></div></div><div className="table-wrap"><table><thead><tr><th>TIME</th><th>CALLSIGN</th><th>FROM</th><th>TO</th><th>W. PILOT</th><th>B. LOC</th><th>W. COPILOT</th><th>A. PILOT</th><th>A. COPILOT</th><th>LOA</th><th>DRAFT</th></tr></thead><tbody>{traffic.map((row,index)=><tr key={`${row.time}-${index}`}><td><b>{row.time}</b></td><td><b>{row.callSign}</b></td><td>{row.from}</td><td>{row.to}</td><td><select className="pilot-select" value={activePilots.some(p=>p.english===row.workingPilot)?row.workingPilot:''} onChange={e=>choosePilot(index,'workingPilot',e.target.value)}>{!activePilots.some(p=>p.english===row.workingPilot)&&<option value="">{row.workingPilot}</option>}{activePilots.map(p=><option key={p.id} value={p.english}>{p.english}</option>)}</select></td><td>{row.boardingLocation}</td><td><select className="pilot-select" value={activePilots.some(p=>p.english===row.workingCoPilot)?row.workingCoPilot:''} onChange={e=>choosePilot(index,'workingCoPilot',e.target.value)}>{!activePilots.some(p=>p.english===row.workingCoPilot)&&<option value="">{row.workingCoPilot}</option>}{activePilots.map(p=><option key={p.id} value={p.english}>{p.english}</option>)}</select></td><td>{row.assignedPilot}</td><td>{row.assignedCoPilot}</td><td>{row.loa}</td><td>{row.draft}</td></tr>)}</tbody></table></div></section>
    {pendingChange&&<Modal title="Change working assignment?" onClose={()=>setPendingChange(null)}><div className="modal-body"><p className="confirm-copy">Change {pendingChange.field==='workingPilot'?'W. Pilot':'W. CoPilot'} to <b>{pendingChange.pilot}</b>?</p><div className="modal-actions"><button className="button muted" onClick={()=>setPendingChange(null)}>Cancel</button><button className="button dark" onClick={confirmChange}>Confirm change</button></div></div></Modal>}
  </>
}

