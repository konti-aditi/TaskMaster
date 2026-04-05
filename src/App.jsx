import React, { useState } from 'react';
import { 
  CheckSquare, Plus, ArrowLeft, Clock, Calendar, User, AlignLeft, 
  CheckCircle2, ListTodo, PlayCircle, CalendarCheck, RefreshCw, 
  LayoutDashboard, Check, Users, UsersRound, X, LogIn, LogOut, Tags, Plane,
  GitPullRequest, GitMerge, ExternalLink
} from 'lucide-react';

function useAppViewModel() {
  const [users, setUsers] = useState([
    { id: 'u1', name: 'Aditi Sharma', email: 'aditi@example.com', role: 'Admin', initials: 'AS', skills: ['Project Management', 'Agile'] },
    { id: 'u2', name: 'Sarah Connor', email: 'sarah@example.com', role: 'Manager', initials: 'SC', skills: ['React', 'Node.js', 'API Design'] },
    { id: 'u3', name: 'John Doe', email: 'john@example.com', role: 'Employee', initials: 'JD', skills: ['UI/UX', 'Figma', 'CSS'] }
  ]);

  const [attendance, setAttendance] = useState({
    'u1': { status: 'Present', checkIn: '09:00', checkOut: '', oooReason: '' },
    'u2': { status: 'Present', checkIn: '09:15', checkOut: '', oooReason: '' },
    'u3': { status: 'Absent', checkIn: '--:--', checkOut: '--:--', oooReason: '' }
  });

  const [tasks, setTasks] = useState([
    { id: 't1', title: 'Design Homepage UI', description: 'Create high-fidelity mockups.', assigneeId: 'u3', dueDate: '2026-04-10', priority: 'high', status: 'Pending', durationMin: 120, requiredSkills: ['UI/UX', 'Figma'] },
    { id: 't2', title: 'Write API Documentation', description: 'Document all endpoints.', assigneeId: 'u2', dueDate: '2026-04-12', priority: 'medium', status: 'Pending', durationMin: 90, requiredSkills: ['API Design'] },
    { id: 't3', title: 'Bugfixing Layout', description: 'Fix spacing issue.', assigneeId: 'u1', dueDate: '2026-04-09', priority: 'high', status: 'InProgress', durationMin: 60, requiredSkills: ['CSS'] }
  ]);

  const [pullRequests] = useState([
    { id: 'pr1', title: 'Fix: code segregation & security', repo: 'backend-core API', status: 'Merged', date: '2026-04-03', author: 'u2', assignee: 'u1', url: 'https://github.com/facebook/react/pull/31168' },
    { id: 'pr2', title: 'Feat: OOO attendance module integration', repo: 'ecosystem-ui', status: 'Open', date: '2026-04-04', author: 'u3', assignee: 'u2', url: 'https://github.com/facebook/react/pull/28842' },
    { id: 'pr3', title: 'Chore: Update Lucide-React to v0.3', repo: 'ecosystem-ui', status: 'Merged', date: '2026-04-01', author: 'u1', assignee: 'u3', url: 'https://github.com/tailwindlabs/tailwindcss/pull/13010' }
  ]);

  const [schedule, setSchedule] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prReviews, setPrReviews] = useState({});

  const generatePRReview = (prId) => {
    setPrReviews(prev => ({ ...prev, [prId]: { status: 'loading' } }));
    setTimeout(() => {
      setPrReviews(prev => ({
        ...prev, 
        [prId]: {
          status: 'done',
          summary: "The PR introduces structured logging and fixes a potential ReDoS vulnerability in the API routing layer. Code structure is mostly logical but lacks test coverage for edge cases.",
          critical: [
            "Missing timeout in network request (line 42)",
            "Race condition in state update (line 66)"
          ],
          improvements: [
            "Extract utility functions to a separate file",
            "Use const instead of let for invariant assignments",
            "Rename 'x' and 'y' variables to be more descriptive"
          ],
          suggestions: [
            "Consider adding JSDoc comments to public interfaces",
            "Update the README.md to reflect the new feature"
          ]
        }
      }));
    }, 2000);
  };

  // User Actions
  const addUser = (userData) => {
    const initials = userData.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    const newId = `u${Date.now()}`;
    const skillsArray = userData.skillsText ? userData.skillsText.split(',').map(s => s.trim()).filter(s => s) : [];
    
    setUsers([...users, { ...userData, id: newId, initials, skills: skillsArray }]);
    setAttendance({ ...attendance, [newId]: { status: 'Absent', checkIn: '--:--', checkOut: '--:--', oooReason: '' } });
  };
  const deleteUser = (id) => setUsers(users.filter(u => u.id !== id));

  // Attendance Actions
  const markAttendance = (id, type) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (type === 'in') setAttendance({ ...attendance, [id]: { ...attendance[id], status: 'Present', checkIn: time, oooReason: '' } });
    if (type === 'out') setAttendance({ ...attendance, [id]: { ...attendance[id], checkOut: time } });
  };
  
  const markOOO = (id, reason) => {
    setAttendance({ ...attendance, [id]: { status: 'OOO', checkIn: 'OOO', checkOut: 'OOO', oooReason: reason } });
  };

  // Task Actions
  const addTask = (newTask) => {
    const skillsArray = newTask.skillsText ? newTask.skillsText.split(',').map(s => s.trim()).filter(s => s) : [];
    setTasks([{ ...newTask, id: `t${Date.now()}`, durationMin: parseInt(newTask.durationMin) || 60, requiredSkills: skillsArray }, ...tasks]);
  };
  
  const updateTaskStatus = (id, newStatus) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));
    setSchedule(s => s.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const generateSchedule = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const presentUserIds = Object.keys(attendance).filter(uid => attendance[uid].status === 'Present');
      const resolvableTasks = tasks.filter(t => t.status !== 'Completed' && presentUserIds.includes(t.assigneeId));
      
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      const sorted = [...resolvableTasks].sort((a, b) => {
        if (priorityWeight[b.priority] !== priorityWeight[a.priority]) return priorityWeight[b.priority] - priorityWeight[a.priority];
        return b.durationMin - a.durationMin;
      });

      const newSchedule = [];
      let currentHour = 9, currentMinute = 0;

      sorted.forEach(task => {
        const startTimeStr = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
        let endHour = currentHour + Math.floor((currentMinute + task.durationMin) / 60);
        let endMinute = (currentMinute + task.durationMin) % 60;
        let endTimeStr = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;

        newSchedule.push({ ...task, startTime: startTimeStr, endTime: endTimeStr });

        currentMinute = endMinute + 15;
        currentHour = endHour + Math.floor(currentMinute / 60);
        currentMinute = currentMinute % 60;
      });

      setSchedule(newSchedule);
      setIsGenerating(false);
    }, 600);
  };

  return { users, attendance, tasks, schedule, isGenerating, pullRequests, prReviews, addUser, deleteUser, markAttendance, markOOO, addTask, updateTaskStatus, generateSchedule, generatePRReview };
}

export default function App() {
  const vm = useAppViewModel();
  const [activeScreen, setActiveScreen] = useState('team'); 
  const [subRoute, setSubRoute] = useState(''); 
  const [selectedItem, setSelectedItem] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOOOModalOpen, setIsOOOModalOpen] = useState(false);
  const [selectedPRReview, setSelectedPRReview] = useState(null);

  /* MODALS */
  const UserModal = () => {
    const [form, setForm] = useState({ name: '', email: '', role: 'Employee', skillsText: '' });
    return (
      <div className="modal-overlay">
        <div className="glass-panel modal-content">
          <div className="modal-header">
            <h2>Add Team Member</h2>
            <button className="nav-btn" onClick={() => setIsModalOpen(false)} type="button" style={{width:'32px', height:'32px'}}><X size={16} /></button>
          </div>
          <form onSubmit={e => { e.preventDefault(); vm.addUser(form); setIsModalOpen(false); }}>
            <div className="form-group">
              <label>Name</label>
              <input required type="text" className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input required type="email" className="input-field" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="form-group" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem'}}>
              <div>
                <label>Role</label>
                <select className="input-field" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="Admin">Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
              <div>
                <label>Skills (Comma Sep)</label>
                <input type="text" className="input-field" placeholder="React, UI/UX..." value={form.skillsText} onChange={e => setForm({...form, skillsText: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn" style={{marginTop:'1rem'}}>Save Member</button>
          </form>
        </div>
      </div>
    );
  };

  const OOOModal = () => {
    const defaultUser = vm.users.find(u => vm.attendance[u.id].status !== 'Present');
    const [form, setForm] = useState({ userId: defaultUser?.id || '', reason: '' });
    const availableUsers = vm.users.filter(u => vm.attendance[u.id].status !== 'Present');

    return (
      <div className="modal-overlay">
        <div className="glass-panel modal-content">
          <div className="modal-header">
            <h2>Log Out Of Office</h2>
            <button className="nav-btn" onClick={() => setIsOOOModalOpen(false)} type="button" style={{width:'32px', height:'32px'}}><X size={16} /></button>
          </div>
          {availableUsers.length === 0 ? (
            <div className="empty-state">
              <p>Everyone is currently present!</p>
            </div>
          ) : (
            <form onSubmit={e => { e.preventDefault(); vm.markOOO(form.userId, form.reason); setIsOOOModalOpen(false); }}>
              <div className="form-group">
                <label>Select Absent Employee</label>
                <select className="input-field" required value={form.userId} onChange={e => setForm({...form, userId: e.target.value})}>
                  {availableUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.name} (Currently {vm.attendance[u.id].status})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Reason for Leave (Optional)</label>
                <input type="text" className="input-field" placeholder="Sick leave, Vacation..." value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} />
              </div>
              <button type="submit" className="btn" style={{marginTop:'1rem'}}>Confirm Let Leave</button>
            </form>
          )}
        </div>
      </div>
    );
  };

  const PRReviewModal = () => {
    const pr = vm.pullRequests.find(p => p.id === selectedPRReview);
    const review = vm.prReviews[pr.id];

    return (
      <div className="modal-overlay">
        <div className="glass-panel modal-content" style={{maxWidth: '700px', width: '100%'}}>
          <div className="modal-header">
            <h2>Code Review: {pr.title}</h2>
            <button className="nav-btn" onClick={() => setSelectedPRReview(null)} type="button" style={{width:'32px', height:'32px', display:'flex', alignItems:'center', justifyContent:'center'}}><X size={16} /></button>
          </div>
          
          {!review || review.status === 'loading' ? (
            <div style={{padding: '3rem 2rem', textAlign: 'center'}}>
              {!review ? (
                <button className="btn" onClick={() => vm.generatePRReview(pr.id)}>
                  <RefreshCw size={18} style={{marginRight: '8px'}} /> Run Senior Engineer AI Review
                </button>
              ) : (
                 <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'1rem'}}>
                   <RefreshCw size={32} className="spin" color="var(--primary-color)" />
                   <p style={{color:'var(--text-secondary)'}}>Reviewing code like a senior engineer...</p>
                 </div>
              )}
            </div>
          ) : (
            <div className="content-scroll" style={{maxHeight:'500px', padding:'0', paddingRight:'10px', overflowY:'auto'}}>
              <div style={{display:'flex', flexDirection:'column', gap:'1.25rem', textAlign: 'left', paddingBottom:'1rem'}}>
                <div className="glass-panel" style={{padding:'1.25rem', background:'rgba(22, 27, 34, 0.6)'}}>
                  <h3 style={{marginBottom:'0.75rem', color:'var(--text-primary)', fontSize:'1.1rem', display:'flex', alignItems:'center', gap:'8px'}}><AlignLeft size={18}/> Summary</h3>
                  <p style={{color:'var(--text-secondary)', lineHeight:'1.5'}}>{review.summary}</p>
                </div>
                <div className="glass-panel" style={{padding:'1.25rem', borderLeft: '4px solid var(--danger-color)', background:'rgba(239, 68, 68, 0.05)'}}>
                  <h3 style={{marginBottom:'0.75rem', color:'var(--danger-color)', fontSize:'1.1rem'}}>🔴 Critical Issues</h3>
                  <ul style={{paddingLeft:'1.5rem', margin:0, color:'var(--text-secondary)', display:'flex', flexDirection:'column', gap:'0.5rem'}}>
                    {review.critical.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
                <div className="glass-panel" style={{padding:'1.25rem', borderLeft: '4px solid var(--warning-color)', background:'rgba(245, 158, 11, 0.05)'}}>
                  <h3 style={{marginBottom:'0.75rem', color:'var(--warning-color)', fontSize:'1.1rem'}}>🟡 Improvements</h3>
                  <ul style={{paddingLeft:'1.5rem', margin:0, color:'var(--text-secondary)', display:'flex', flexDirection:'column', gap:'0.5rem'}}>
                    {review.improvements.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
                <div className="glass-panel" style={{padding:'1.25rem', borderLeft: '4px solid var(--success-color)', background:'rgba(16, 185, 129, 0.05)'}}>
                  <h3 style={{marginBottom:'0.75rem', color:'var(--success-color)', fontSize:'1.1rem'}}>🟢 Suggestions</h3>
                  <ul style={{paddingLeft:'1.5rem', margin:0, color:'var(--text-secondary)', display:'flex', flexDirection:'column', gap:'0.5rem'}}>
                    {review.suggestions.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  /* SCREENS */
  const renderTeamScreen = () => (
    <>
      <div style={{display:'flex',justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem'}}>
        <h2>Team Management</h2>
        <button className="btn btn-small" onClick={() => setIsModalOpen(true)} style={{width:'auto'}}><Plus size={16}/> Add User</button>
      </div>
      
      <div className="grid-3" style={{marginBottom:'2rem'}}>
        <div className="summary-card">
          <div className="summary-icon"><UsersRound size={24}/></div>
          <div className="summary-details"><h4>Total Team</h4><span>{vm.users.length}</span></div>
        </div>
        <div className="summary-card">
          <div className="summary-icon present"><CheckCircle2 size={24}/></div>
          <div className="summary-details"><h4>Present Today</h4><span>{Object.values(vm.attendance).filter(a=>a.status==='Present').length}</span></div>
        </div>
        <div className="summary-card">
          <div className="summary-icon absent"><X size={24}/></div>
          <div className="summary-details"><h4>Absent / OOO</h4><span>{Object.values(vm.attendance).filter(a=>a.status!=='Present').length}</span></div>
        </div>
      </div>

      <div className="glass-panel" style={{padding:0, overflow:'hidden'}}>
        <div className="table-container">
          <table>
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Skills</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {vm.users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
                      <div className="user-avatar">{u.initials}</div>
                      <span style={{fontWeight:600}}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{color:'var(--text-secondary)'}}>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <div style={{display:'flex', gap:'4px', flexWrap:'wrap', maxWidth:'180px'}}>
                      {u.skills.map((s, i) => (
                        <span key={i} className="status-badge" style={{background:'rgba(255,255,255,0.05)', color:'var(--text-secondary)', fontWeight:500}}>
                          {s}
                        </span>
                      ))}
                      {u.skills.length === 0 && <span style={{opacity:0.5, fontSize:'0.75rem'}}>No Skills</span>}
                    </div>
                  </td>
                  <td><span className={`status-badge ${vm.attendance[u.id].status}`}>{vm.attendance[u.id].status}</span></td>
                  <td><button className="btn-secondary btn-small" onClick={() => vm.deleteUser(u.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {isModalOpen && <UserModal />}
    </>
  );

  const renderAttendanceScreen = () => (
    <>
      <div style={{display:'flex',justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem'}}>
        <h2>Daily Attendance Tracker</h2>
        <button className="btn btn-small" onClick={() => setIsOOOModalOpen(true)} style={{width:'auto'}}><Plane size={16}/> Log OOO Leave</button>
      </div>
      <div className="glass-panel" style={{padding:0, overflow:'hidden'}}>
        <div className="table-container">
          <table>
            <thead><tr><th>User</th><th>Status</th><th>Check-In</th><th>Check-Out</th><th>Actions</th></tr></thead>
            <tbody>
              {vm.users.map(u => {
                const att = vm.attendance[u.id];
                return (
                  <tr key={u.id}>
                    <td>
                      <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
                        <div className="user-avatar">{u.initials}</div>
                        <div style={{display:'flex', flexDirection:'column'}}>
                          <span style={{fontWeight:600}}>{u.name}</span>
                          {att.status === 'OOO' && att.oooReason && <span style={{fontSize:'0.75rem', color:'var(--text-secondary)'}}>Note: {att.oooReason}</span>}
                        </div>
                      </div>
                    </td>
                    <td><span className={`status-badge ${att.status}`}>{att.status}</span></td>
                    <td style={{color:'var(--text-secondary)'}}>{att.checkIn}</td>
                    <td style={{color:'var(--text-secondary)'}}>{att.checkOut}</td>
                    <td>
                      <div style={{display:'flex', gap:'0.5rem'}}>
                        <button className="btn-secondary btn-small" onClick={() => vm.markAttendance(u.id, 'in')} disabled={att.status==='Present'}><LogIn size={14} style={{marginRight:'4px'}}/> In</button>
                        <button className="btn-secondary btn-small" onClick={() => vm.markAttendance(u.id, 'out')} disabled={att.status==='Absent' || att.status==='OOO' || att.checkOut !== ''}><LogOut size={14} style={{marginRight:'4px'}}/> Out</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {isOOOModalOpen && <OOOModal />}
    </>
  );

  const renderPRReviewsScreen = () => {
    // Generate Custom SVG Matrix mirroring the exact graphic
    const dataPoints = [1, 13, 6, 4, 8, 18, 3, 3, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const maxVal = 20;
    const chartWidth = 1000;
    const chartHeight = 250;

    const parsedPoints = dataPoints.map((val, i) => [
      (i / (dataPoints.length - 1)) * chartWidth,
      chartHeight - (val / maxVal) * chartHeight
    ]);

    let curvePath = `M ${parsedPoints[0][0]},${parsedPoints[0][1]}`;
    for (let i = 0; i < parsedPoints.length - 1; i++) {
        const p1 = parsedPoints[i];
        const p2 = parsedPoints[i + 1];
        const midX = (p1[0] + p2[0]) / 2;
        curvePath += ` C ${midX},${p1[1]} ${midX},${p2[1]} ${p2[0]},${p2[1]}`;
    }
    const fillPath = `${curvePath} L ${chartWidth},${chartHeight} L 0,${chartHeight} Z`;

    return (
      <>
        <div style={{display:'flex',justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem'}}>
          <h2>Code Reviews & Pull Requests</h2>
          <div style={{display:'flex', gap:'0.25rem', background:'rgba(15, 23, 42, 0.6)', padding:'0.25rem', borderRadius:'2rem', border:'1px solid var(--card-border)'}}>
            {['Day', 'Week', 'Month', 'Year'].map(f => (
              <button 
                key={f} 
                className="nav-btn" 
                style={{
                  borderRadius:'2rem', width:'auto', padding:'0.4rem 1rem', height:'auto', 
                  background: f === 'Week' ? 'var(--accent-gradient)' : 'transparent', 
                  border:'none', color: f === 'Week' ? 'white' : 'var(--text-secondary)'
                }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Interactive Analytics Chart mimicking layout */}
        <div className="glass-panel" style={{marginBottom:'2.5rem', padding:'1rem 2rem 2.5rem 1rem'}}>
          <div style={{position:'relative', width:'100%', height:'280px', marginTop:'1rem', paddingLeft: '30px'}}>
            <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" style={{overflow:'visible'}}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(249, 115, 22, 0.4)" />
                  <stop offset="70%" stopColor="rgba(249, 115, 22, 0.05)" />
                  <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
                </linearGradient>
              </defs>
              
              {/* Y Axis Grid & Labels */}
              {[0, 5, 10, 15, 20].map(y => (
                <g key={y}>
                  <text x="-15" y={chartHeight - (y * (chartHeight / maxVal)) + 4} fill="var(--text-secondary)" fontSize="12" textAnchor="end">{y}</text>
                  <line 
                    x1="0" y1={chartHeight - (y * (chartHeight / maxVal))} 
                    x2={chartWidth} y2={chartHeight - (y * (chartHeight / maxVal))} 
                    stroke="rgba(255,255,255,0.05)" strokeWidth="1" 
                  />
                </g>
              ))}

              {/* X Axis Edge */}
              <line x1="0" y1="0" x2="0" y2={chartHeight} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
              <line x1="0" y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />

              {/* X Axis Labels simulating Weeks */}
              {dataPoints.map((_, i) => {
                if (i % 2 !== 0) return null; // Skip every other label for space
                const x = (i / (dataPoints.length - 1)) * chartWidth;
                return <text key={i} x={x} y={chartHeight + 20} fill="var(--text-secondary)" fontSize="11" textAnchor="middle">W{i + 1}</text>
              })}

              {/* Gradient Plot Area & Smooth Curve Line */}
              <path d={fillPath} fill="url(#areaGradient)" />
              <path d={curvePath} fill="none" stroke="var(--primary-color)" strokeWidth="2.5" strokeLinejoin="round" />
              
              {/* Glowing Points */}
              {parsedPoints.map((p, i) => {
                if(dataPoints[i] === 0 && i !== 0 && i !== dataPoints.length - 1) return null;
                return (
                  <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="#0c1117" stroke="var(--primary-color)" strokeWidth="2.5" style={{filter: 'drop-shadow(0 0 6px rgba(249, 115, 22, 0.9))'}} />
                )
              })}
            </svg>
          </div>
        </div>

        <div style={{display:'flex',justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem'}}>
          <h2 style={{fontSize: '1.25rem', textTransform:'uppercase', letterSpacing:'0.05em'}}>Pull Requests</h2>
          <button className="btn btn-small" style={{width:'auto'}}>Show More</button>
        </div>

        {/* PR List visually unified with Task Lists rules */}
        <div className="task-list">
          {vm.pullRequests.map(pr => {
            const author = vm.users.find(u => u.id === pr.author);
            const assignee = vm.users.find(u => u.id === pr.assignee);
            return (
              <div key={pr.id} className="task-item">
                <div className="task-left">
                  <div className="task-icon" style={{background: pr.status === 'Merged' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(249, 115, 22, 0.1)', color: pr.status === 'Merged' ? 'var(--text-secondary)' : 'var(--primary-color)'}}>
                    {pr.status === 'Merged' ? <GitMerge size={20}/> : <GitPullRequest size={20}/>}
                  </div>
                  <div className="task-details-col">
                    <a href={pr.url} target="_blank" rel="noopener noreferrer" className="task-title" style={{fontWeight: 600, color:'var(--text-primary)', textDecoration:'none'}} onMouseOver={e=>e.currentTarget.style.color='var(--primary-color)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-primary)'}>
                      {author ? author.name : 'Unknown Developer'} | {pr.title}
                    </a>
                    <span className="task-subtitle">
                      Assigned Reviewer: <strong style={{color:'white', fontWeight:500}}>{assignee ? assignee.name : 'Unassigned'}</strong> • {pr.repo} • {pr.date}
                    </span>
                  </div>
                </div>
                <div className="task-right" style={{gap: '0.75rem'}}>
                  <button className="btn-secondary btn-small" onClick={() => setSelectedPRReview(pr.id)} style={{display:'flex', alignItems:'center', gap:'0.25rem'}}>
                     🤖 AI Review
                  </button>
                  <a href={pr.url} target="_blank" rel="noopener noreferrer" style={{color: 'var(--text-secondary)', transition: 'color 0.2s', display:'flex', alignItems:'center'}} title="Open PR link on GitHub" onMouseOver={e=>e.currentTarget.style.color='var(--primary-color)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-secondary)'}>
                    <ExternalLink size={18}/>
                  </a>
                  <span className="status-badge" style={{background:'rgba(255,255,255,0.05)', color:'var(--text-secondary)'}}>
                    {pr.status}
                  </span>
                  {author && <div className="user-avatar" title={`Opened by ${author.name}`} style={{width:'32px', height:'32px', fontSize:'0.75rem'}}>{author.initials}</div>}
                </div>
              </div>
            );
          })}
        </div>
        {selectedPRReview && <PRReviewModal />}
      </>
    );
  };

  const renderTaskMasterList = () => (
    <>
      <div style={{display:'flex',justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem'}}>
        <h2>All Tasks</h2>
        <button className="btn btn-small" onClick={() => setSubRoute('create')} style={{width:'auto'}}><Plus size={16}/> Create Task</button>
      </div>
      <div className="task-list">
        {vm.tasks.length === 0 ? (
          <div className="empty-state"><ListTodo size={48} opacity={0.5} /><p>No tasks found.</p></div>
        ) : (
          vm.tasks.map(task => {
            const assignee = vm.users.find(u => u.id === task.assigneeId);
            let StatusIcon = Clock;
            if (task.status === 'InProgress') StatusIcon = PlayCircle;
            if (task.status === 'Completed') StatusIcon = CheckCircle2;

            return (
              <div key={task.id} className="task-item" onClick={() => { setSelectedItem(task.id); setSubRoute('detail'); }}>
                <div className="task-left">
                  <div className={`task-icon ${task.status}`}><StatusIcon size={20} /></div>
                  <div className="task-details-col">
                    <span className="task-title" style={{textDecoration: task.status==='Completed'?'line-through':'none', display:'flex', alignItems:'center', gap:'8px'}}>
                      {task.title}
                      {task.requiredSkills && task.requiredSkills.map(s => <span key={s} style={{fontSize:'0.65rem', padding:'2px 6px', borderRadius:'8px', background:'rgba(249, 115, 22, 0.15)', color:'var(--primary-color)'}}>{s}</span>)}
                    </span>
                    <span className="task-subtitle"><Calendar size={12}/> {task.dueDate} • {task.priority.toUpperCase()}</span>
                  </div>
                </div>
                <div className="task-right">
                  <span className={`status-badge ${task.status}`}>{task.status.replace(/([A-Z])/g, ' $1').trim()}</span>
                  {assignee && <div className="user-avatar" title={assignee.name}>{assignee.initials}</div>}
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );

  const renderTaskMasterCreate = () => {
    const [form, setForm] = useState({ title: '', description: '', assigneeId: vm.users[0]?.id || '', dueDate: '', priority: 'medium', status: 'Pending', durationMin: 60, skillsText: '' });
    
    const handleSkillsChange = (text) => {
      setForm({...form, skillsText: text});
      const typedSkills = text.split(',').map(s => s.trim().toLowerCase()).filter(s => s);
      if (typedSkills.length > 0) {
        let bestUser = vm.users[0];
        let maxMatches = -1;
        vm.users.forEach(u => {
          let matches = 0;
          u.skills.forEach(us => { if (typedSkills.includes(us.toLowerCase())) matches++; });
          if (matches > maxMatches) { maxMatches = matches; bestUser = u; }
        });
        if (maxMatches > 0 && form.assigneeId !== bestUser.id) {
          setForm(prev => ({...prev, assigneeId: bestUser.id}));
        }
      }
    };

    return (
      <div className="glass-panel">
        <div className="app-bar">
          <button className="nav-btn" onClick={() => setSubRoute('')}><ArrowLeft size={20} /></button>
          <h2 style={{fontSize:'1.25rem', fontWeight:600, marginRight:'auto', marginLeft:'1rem'}}>New Task</h2>
        </div>
        <form onSubmit={e => { e.preventDefault(); vm.addTask(form); setSubRoute(''); }}>
          <div className="form-group"><label>Title</label><input required type="text" className="input-field" value={form.title} onChange={e=>setForm({...form, title:e.target.value})}/></div>
          
          <div className="form-group" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem'}}>
            <div><label>Description</label><textarea className="input-field" style={{height:'100px'}} value={form.description} onChange={e=>setForm({...form, description:e.target.value})}></textarea></div>
            <div>
               <label>Required Skills (Comma Sep)</label>
               <input type="text" className="input-field" placeholder="React, Node..." value={form.skillsText} onChange={e=>handleSkillsChange(e.target.value)} />
               <p style={{fontSize:'0.75rem', color:'var(--text-secondary)', marginTop:'0.5rem', fontStyle:'italic'}}>* Typing skills automatically recommends best assignee.</p>
            </div>
          </div>

          <div className="form-group">
            <label>Assignee & Duration (mins)</label>
            <div style={{display:'flex', gap:'1rem'}}>
              <select className="input-field" value={form.assigneeId} onChange={e=>setForm({...form, assigneeId:e.target.value})}>
                {vm.users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role}) - Skills: {u.skills.join(', ') || 'None'}
                  </option>
                ))}
              </select>
              <input required type="number" className="input-field" style={{maxWidth:'120px'}} value={form.durationMin} onChange={e=>setForm({...form, durationMin:e.target.value})}/>
            </div>
          </div>

          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem'}}>
            <div className="form-group"><label>Due Date</label><input required type="date" className="input-field" value={form.dueDate} onChange={e=>setForm({...form, dueDate:e.target.value})}/></div>
            <div className="form-group"><label>Priority</label><select className="input-field" value={form.priority} onChange={e=>setForm({...form, priority:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
          </div>
          <button type="submit" className="btn" style={{marginTop:'1rem'}}>Create Task</button>
        </form>
      </div>
    );
  };

  const renderTaskMasterDetail = () => {
    const task = vm.tasks.find(t => t.id === selectedItem);
    if (!task) return null;
    const assignee = vm.users.find(u => u.id === task.assigneeId);
    return (
      <div className="glass-panel">
        <div className="app-bar">
          <button className="nav-btn" onClick={() => setSubRoute('')}><ArrowLeft size={20} /></button>
          <span className={`status-badge ${task.status}`}>{task.status.replace(/([A-Z])/g, ' $1').trim()}</span>
        </div>
        <div className="detail-header">
          <h2 className="detail-title">{task.title}</h2>
          <div className="detail-meta"><span><Calendar size={14} style={{display:'inline'}}/> {task.dueDate} ({task.durationMin}m)</span><span style={{textTransform:'uppercase', fontWeight:600}}>Pri: {task.priority}</span></div>
        </div>
        
        {task.requiredSkills && task.requiredSkills.length > 0 && (
          <div className="detail-section" style={{padding:'1rem 1.5rem'}}>
            <h3 style={{marginBottom:'0.5rem', borderBottom:'none'}}><Tags size={16} style={{display:'inline', verticalAlign:'sub', marginRight:'0.5rem'}}/> Required Skills</h3>
            <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap', marginTop:'0.5rem'}}>
              {task.requiredSkills.map(s => <span key={s} className="status-badge" style={{background:'rgba(249, 115, 22, 0.2)', color:'var(--primary-color)'}}>{s}</span>)}
            </div>
          </div>
        )}

        <div className="detail-section">
          <h3><AlignLeft size={16} style={{display:'inline', verticalAlign:'sub', marginRight:'0.5rem'}}/> Description</h3>
          <div className="detail-desc">{task.description || 'No description.'}</div>
        </div>
        <div className="detail-section">
          <h3><User size={16} style={{display:'inline', verticalAlign:'sub', marginRight:'0.5rem'}}/> Assigned To</h3>
          {assignee ? (
            <div className="assigned-user-bar">
              <div className="user-avatar" style={{width:'40px', height:'40px'}}>{assignee.initials}</div>
              <div className="assigned-user-info">
                <span className="assigned-name">{assignee.name}</span>
                <span className="assigned-role">{assignee.role} • Skills: {assignee.skills.join(', ') || 'General'}</span>
              </div>
            </div>
          ) : <span style={{opacity:0.5}}>Unassigned</span>}
        </div>
        <div className="detail-section">
          <h3>Manage Status</h3>
          <div className="status-actions">
            <button className={`status-btn ${task.status==='Pending'?'active':''}`} onClick={()=>vm.updateTaskStatus(task.id,'Pending')}>Pending</button>
            <button className={`status-btn ${task.status==='InProgress'?'active':''}`} onClick={()=>vm.updateTaskStatus(task.id,'InProgress')}>In Progress</button>
            <button className={`status-btn ${task.status==='Completed'?'active':''}`} onClick={()=>{vm.updateTaskStatus(task.id,'Completed'); setSubRoute('');}}>Completed</button>
          </div>
        </div>
      </div>
    );
  };

  const renderChronoScreen = () => {
    const totalCount = vm.schedule.length;
    const completedCount = vm.schedule.filter(t => t.status === 'Completed').length;
    const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
    
    return (
      <div className="glass-panel" style={{ minHeight: '600px' }}>
        <div className="timeline-header">
          <div>
            <h2>Today's Chrono Schedule</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Only factors Present workers. OOO are ignored.</p>
          </div>
          {totalCount > 0 && (
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{completedCount} of {totalCount} Completed</span>
              <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', marginTop: '0.5rem' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'var(--success-gradient)', borderRadius: '3px', transition: 'width 0.3s' }}></div>
              </div>
            </div>
          )}
        </div>

        <button className="btn" style={{marginBottom: '1.5rem'}} onClick={vm.generateSchedule} disabled={vm.isGenerating}>
          {vm.isGenerating ? <RefreshCw className="spin" size={20} /> : <CalendarCheck size={20} />}
          {vm.isGenerating ? 'Planning...' : 'Generate Today\'s Plan'}
        </button>

        <div className="timeline-section">
          {vm.schedule.length > 0 ? (
            vm.schedule.map((task, index) => {
              const assignee = vm.users.find(u => u.id === task.assigneeId);
              return (
                <div key={task.id} className="time-block">
                  <div className="time-column"><span>{task.startTime}</span><span style={{opacity:0.5, fontSize:'0.75rem', marginTop:'0.25rem'}}>{task.durationMin}m</span></div>
                  {index < vm.schedule.length - 1 && <div className="time-block-line"></div>}
                  <div className="timeline-card" style={{ opacity: task.status === 'Completed' ? 0.6 : 1 }}>
                    <div className="task-left">
                      <div className="task-icon" style={{ background: task.status === 'Completed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(249, 115, 22, 0.1)', color: task.status === 'Completed' ? 'var(--success-color)' : 'var(--primary-color)' }}>
                        {task.status === 'Completed' ? <Check size={20} /> : <ListTodo size={20} />}
                      </div>
                      <div className="task-details-col">
                        <span className="task-title" style={{ textDecoration: task.status === 'Completed' ? 'line-through' : 'none' }}>{task.title}</span>
                        <div className="task-subtitle">
                          {assignee && <span style={{display:'inline-flex', alignItems:'center', gap:'4px', marginRight:'8px'}}><User size={12}/>{assignee.name}</span>}
                          <span>{task.startTime} - {task.endTime}</span>
                          <span className={`priority-badge ${task.priority}`} style={{marginLeft:'0.5rem'}}>{task.priority}</span>
                        </div>
                      </div>
                    </div>
                    {task.status !== 'Completed' && (
                      <div className="task-right"><button className="complete-btn" onClick={() => vm.updateTaskStatus(task.id, 'Completed')}><Check size={16} /></button></div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-state"><Calendar size={64} opacity={0.2} /><h3>No plan for today</h3><p>Ensure users are marked Present before generating!</p></div>
          )}
        </div>
      </div>
    );
  };

  const getPageTitle = () => {
    switch(activeScreen) {
      case 'team': return 'Team Management';
      case 'attendance': return 'Attendance Tracker';
      case 'taskmaster': return 'TaskMaster';
      case 'chrono': return 'Chrono Day Planner';
      case 'pr-reviews': return 'Code Reviews & PRs';
      default: return 'Dashboard';
    }
  }

  return (
    <div className="app-layout">
      <div className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon"><LayoutDashboard size={20} color="white" /></div>
          <h1>Ecosystem</h1>
        </div>
        <div className="nav-menu">
          <button className={`nav-item ${activeScreen==='team'?'active':''}`} onClick={()=>{setActiveScreen('team'); setSubRoute('');}}><Users size={18}/> Team Members</button>
          <button className={`nav-item ${activeScreen==='attendance'?'active':''}`} onClick={()=>{setActiveScreen('attendance'); setSubRoute('');}}><Clock size={18}/> Attendance</button>
          <div style={{height:'1px', background:'var(--card-border)', margin:'1rem 0'}}></div>
          <button className={`nav-item ${activeScreen==='taskmaster'?'active':''}`} onClick={()=>{setActiveScreen('taskmaster'); setSubRoute('');}}><CheckSquare size={18}/> TaskMaster</button>
          <button className={`nav-item ${activeScreen==='chrono'?'active':''}`} onClick={()=>{setActiveScreen('chrono'); setSubRoute('');}}><Calendar size={18}/> Chrono Planner</button>
          <button className={`nav-item ${activeScreen==='pr-reviews'?'active':''}`} onClick={()=>{setActiveScreen('pr-reviews'); setSubRoute('');}}><GitPullRequest size={18}/> PR Reviews</button>
        </div>
      </div>

      <div className="main-area">
        <div className="top-bar">
          <div className="top-bar-title">{getPageTitle()}</div>
          <div className="top-bar-user">
            <button className="nav-btn"><RefreshCw size={18} /></button>
            <div className="user-avatar" style={{width:'40px', height:'40px'}}>AD</div>
          </div>
        </div>

        <div className="content-scroll">
          <div className="content-container">
            {activeScreen === 'team' && renderTeamScreen()}
            {activeScreen === 'attendance' && renderAttendanceScreen()}
            {activeScreen === 'taskmaster' && subRoute === '' && renderTaskMasterList()}
            {activeScreen === 'taskmaster' && subRoute === 'create' && renderTaskMasterCreate()}
            {activeScreen === 'taskmaster' && subRoute === 'detail' && renderTaskMasterDetail()}
            {activeScreen === 'chrono' && renderChronoScreen()}
            {activeScreen === 'pr-reviews' && renderPRReviewsScreen()}
          </div>
        </div>
      </div>
    </div>
  );
}
