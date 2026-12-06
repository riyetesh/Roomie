"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Award, Bell, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Clock3,
  Coins, CreditCard, Flame, Home, ListChecks, Menu, Plus, Receipt, Settings,
  ShieldCheck, Sparkles, Target, Trophy, Users, Wallet, X, Zap, RotateCw,
  Utensils, Trash2, ShoppingBasket, Wrench, Search, MoreHorizontal, CalendarClock,
  CircleDollarSign, ChartNoAxesCombined
} from "lucide-react";

type Member = { id: string; name: string; initials: string; color: string; xp: number; level: number; streak: number };
type Task = { id: number; title: string; category: string; effort: number; difficulty: number; xp: number; due: string; status: "available" | "claimed" | "done" | "assigned" | "vote"; assignee?: string; recurring?: string; votes?: string[]; checklist?: string[] };
type ExpenseItem = { id: number; name: string; amount: number; beneficiaries: string[] };
type Expense = { id: number; title: string; paidBy: string; date: string; items: ExpenseItem[] };

const initialMembers: Member[] = [
  { id: "ritesh", name: "Ritesh", initials: "RY", color: "bg-violet-100 text-violet-700", xp: 1240, level: 4, streak: 7 },
  { id: "maya", name: "Maya", initials: "MK", color: "bg-rose-100 text-rose-700", xp: 1120, level: 4, streak: 5 },
  { id: "alex", name: "Alex", initials: "AJ", color: "bg-sky-100 text-sky-700", xp: 980, level: 3, streak: 3 },
  { id: "sam", name: "Sam", initials: "SP", color: "bg-amber-100 text-amber-700", xp: 760, level: 3, streak: 2 },
];
const initialTasks: Task[] = [
  { id: 1, title: "Deep clean the bathroom", category: "Cleaning", effort: 5, difficulty: 4, xp: 47, due: "Today", status: "claimed", assignee: "maya", recurring: "Every Sunday", checklist: ["Scrub shower and tiles", "Clean sink and mirror", "Disinfect toilet", "Empty bin", "Mop the floor"] },
  { id: 2, title: "Take out recycling", category: "Cleaning", effort: 1, difficulty: 1, xp: 18, due: "Today", status: "available", recurring: "Every 2 days" },
  { id: 3, title: "Cook shared dinner", category: "Cooking", effort: 4, difficulty: 3, xp: 39, due: "Today", status: "assigned", assignee: "alex", recurring: "Every Wednesday" },
  { id: 4, title: "Restock household essentials", category: "Shopping", effort: 3, difficulty: 2, xp: 31, due: "Tomorrow", status: "available" },
  { id: 5, title: "Wipe kitchen surfaces", category: "Cleaning", effort: 2, difficulty: 1, xp: 23, due: "Tomorrow", status: "done", assignee: "ritesh", recurring: "Daily" },
  { id: 6, title: "Check smoke alarm batteries", category: "Maintenance", effort: 2, difficulty: 2, xp: 26, due: "Friday", status: "vote", votes: ["ritesh", "maya", "alex"] },
];
const initialExpenses: Expense[] = [
  { id: 1, title: "Sunday supermarket run", paidBy: "ritesh", date: "Dec 06", items: [
    { id: 11, name: "Milk & bread", amount: 4.5, beneficiaries: ["ritesh", "maya", "alex", "sam"] },
    { id: 12, name: "Chicken", amount: 8.9, beneficiaries: ["ritesh", "maya"] },
    { id: 13, name: "Dish soap", amount: 3.2, beneficiaries: ["ritesh", "maya", "alex", "sam"] },
    { id: 14, name: "Personal shampoo", amount: 5.4, beneficiaries: ["ritesh"] },
  ]},
  { id: 2, title: "Cleaning supplies", paidBy: "maya", date: "Dec 04", items: [
    { id: 21, name: "Floor cleaner", amount: 6.8, beneficiaries: ["ritesh", "maya", "alex", "sam"] },
    { id: 22, name: "Sponges", amount: 2.4, beneficiaries: ["ritesh", "maya", "alex", "sam"] },
  ]},
];

const navItems = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "expenses", label: "Expenses", icon: Wallet },
];
const categoryIcon: Record<string, typeof Utensils> = { Cleaning: Trash2, Cooking: Utensils, Shopping: ShoppingBasket, Maintenance: Wrench, "Shared": Users };

function Avatar({ member, size = "md" }: { member: Member; size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "lg" ? "h-11 w-11 text-xs" : size === "sm" ? "h-7 w-7 text-[9px]" : "h-9 w-9 text-[10px]";
  return <div className={`avatar ${sizeClass} ${member.color}`}>{member.initials}</div>;
}
function money(n: number) { return new Intl.NumberFormat("en-FI", { style: "currency", currency: "EUR" }).format(n); }

export default function RoomieDashboard() {
  const [active, setActive] = useState("overview");
  const [members, setMembers] = useState(initialMembers);
  const [tasks, setTasks] = useState(initialTasks);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [modal, setModal] = useState<"task" | "expense" | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState("Cleaning");
  const [taskEffort, setTaskEffort] = useState("2");
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseItems, setExpenseItems] = useState<{ id: number; name: string; amount: string; beneficiaries: string[] }[]>([{ id: 1, name: "", amount: "", beneficiaries: members.map(m => m.id) }]);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  const taskTotal = tasks.length;
  const completed = tasks.filter(t => t.status === "done").length;
  const activeTasks = tasks.filter(t => t.status !== "done" && t.status !== "vote");
  const totalSpend = expenses.reduce((sum, e) => sum + e.items.reduce((s, i) => s + i.amount, 0), 0);
  const myShare = expenses.reduce((sum, e) => sum + e.items.reduce((s, i) => s + (i.beneficiaries.includes("ritesh") ? i.amount / i.beneficiaries.length : 0), 0), 0);
  const paidByMe = expenses.filter(e => e.paidBy === "ritesh").reduce((sum, e) => sum + e.items.reduce((s, i) => s + i.amount, 0), 0);
  const leaderboard = [...members].sort((a, b) => b.xp - a.xp);
  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()));

  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(""), 2600); }
  function claimTask(id: number) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: "claimed", assignee: "ritesh" } : t));
    notify("Task claimed. It’s yours to complete.");
  }
  function completeTask(id: number) {
    const task = tasks.find(t => t.id === id);
    if (!task || task.status === "done") return;
    const recipient = task.assignee || "ritesh";
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: "done", assignee: recipient } : t));
    setMembers(prev => prev.map(m => m.id === recipient ? { ...m, xp: m.xp + task.xp } : m));
    notify("Task completed. Demo XP has been added to the contributor.");
  }
  function voteTask(id: number) {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      const votes = t.votes || [];
      if (votes.includes("ritesh")) return t;
      const next = [...votes, "ritesh"];
      return next.length > members.length / 2 ? { ...t, status: "available", votes: next } : { ...t, votes: next };
    }));
    notify("Your vote has been recorded.");
  }
  function proposeTask() {
    if (!taskTitle.trim()) return;
    const effort = Number(taskEffort);
    const xp = 10 + effort * 5 + 2 * 3;
    setTasks(prev => [{ id: Date.now(), title: taskTitle.trim(), category: taskCategory, effort, difficulty: 2, xp, due: "Tomorrow", status: "vote", votes: ["ritesh"] }, ...prev]);
    setTaskTitle(""); setModal(null); notify("Task proposal submitted for household voting.");
  }
  function addExpense() {
    const validItems = expenseItems.filter(item => item.name.trim() && Number(item.amount) > 0 && item.beneficiaries.length > 0);
    if (!expenseTitle.trim() || validItems.length !== expenseItems.length || validItems.length === 0) return;
    const receiptId = Date.now();
    setExpenses(prev => [{ id: receiptId, title: expenseTitle.trim(), paidBy: "ritesh", date: "Dec 06", items: validItems.map((item, index) => ({ id: receiptId + index + 1, name: item.name.trim(), amount: Number(item.amount), beneficiaries: item.beneficiaries })) }, ...prev]);
    setExpenseTitle(""); setExpenseItems([{ id: Date.now(), name: "", amount: "", beneficiaries: members.map(m => m.id) }]); setModal(null); notify("Receipt and all item-level splits added to the ledger.");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block flex items-center gap-3 px-3 mb-10">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#7659e8] text-white shadow-lg shadow-violet-200"><Home size={18} strokeWidth={2.5}/></div>
          <div className="brand-word"><div className="text-[20px] font-black tracking-[-1.2px] text-[#242633]">roomie<span className="text-[#7659e8]">.</span></div><div className="text-[9px] font-bold uppercase tracking-[.16em] text-[#a1a4ae]">better, together</div></div>
        </div>
        <div className="side-extra px-3 mb-3 eyebrow">Workspace</div>
        <nav className="flex flex-col gap-1">
          {navItems.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => setActive(item.id)} className={`nav-link ${active === item.id ? "active" : ""}`}><Icon size={18}/><span className="nav-label">{item.label}</span>{item.id === "tasks" && <span className="ml-auto rounded-full bg-[#eeeaff] px-2 py-0.5 text-[10px] font-bold text-[#7659e8]">{activeTasks.length}</span>}</button>; })}
        </nav>
        <div className="side-extra mt-9 px-3 mb-3 eyebrow">Household</div>
        <button onClick={() => setActive("household")} className={`nav-link ${active === "household" ? "active" : ""}`}><Users size={18}/><span className="nav-label">The flat</span></button>
        <button onClick={() => setActive("settings")} className={`nav-link ${active === "settings" ? "active" : ""}`}><Settings size={18}/><span className="nav-label">Settings</span></button>
        <div className="side-extra mt-auto rounded-2xl bg-[#f7f5ff] p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#5d48b5]"><Sparkles size={14}/> Weekly quest</div>
          <p className="mb-3 text-[11px] leading-relaxed text-[#77718d]">Complete 12 household tasks together this week.</p>
          <div className="progress-track"><div className="progress-fill" style={{ width: "67%" }}/></div>
          <div className="mt-2 text-[10px] font-semibold text-[#77718d]">8 of 12 completed</div>
        </div>
        <div className="side-extra mt-5 flex items-center gap-2 border-t border-[#f0f0f3] px-2 pt-4">
          <Avatar member={members[0]}/><div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">Ritesh Yadav</div><div className="text-[10px] text-[#969aa5]">Level 4 · Roommate</div></div><MoreHorizontal size={17} className="text-[#9b9eaa]"/>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar sticky top-0 z-10 flex items-center justify-between border-b border-[#eceef2] bg-[#f7f7fa]/90 px-9 py-5 backdrop-blur-xl">
          <div><div className="text-[11px] font-semibold text-[#969aa5]">MY HOUSEHOLD <span className="mx-1">/</span> <span className="text-[#555b68]">{active === "overview" ? "OVERVIEW" : active.toUpperCase()}</span></div><div className="mt-1 text-[19px] font-extrabold tracking-[-.6px] text-[#242633]">{active === "overview" ? "Your space, in sync." : pageTitle(active)}</div></div>
          <div className="flex items-center gap-3"><div className="hidden items-center gap-2 rounded-full border border-[#e9eaf0] bg-white px-3 py-2 text-[11px] font-semibold text-[#6f7480] sm:flex"><span className="h-2 w-2 rounded-full bg-[#55bf8b]"/><Users size={14}/> The Kupittaa Flat <ChevronDown size={13}/></div><button onClick={() => notify("You’re all caught up.")} className="relative grid h-9 w-9 place-items-center rounded-full border border-[#e9eaf0] bg-white text-[#777d89]"><Bell size={16}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#ed7d70]"/></button><Avatar member={members[0]}/></div>
        </header>

        <div className="page-content mx-auto max-w-[1440px] px-9 py-8">
          {active === "overview" && <Overview members={members} tasks={tasks} leaderboard={leaderboard} totalSpend={totalSpend} myShare={myShare} completed={completed} onNavigate={setActive} onClaim={claimTask} onComplete={completeTask} onNewTask={() => setModal("task")}/>}
          {active === "tasks" && <TasksPage tasks={filteredTasks} search={search} setSearch={setSearch} onClaim={claimTask} onComplete={completeTask} onVote={voteTask} onNew={() => setModal("task")}/>}
          {active === "leaderboard" && <LeaderboardPage members={leaderboard}/>}
          {active === "expenses" && <ExpensesPage expenses={expenses} members={members} totalSpend={totalSpend} myShare={myShare} paidByMe={paidByMe} onNew={() => setModal("expense")}/>}
          {active === "calendar" && <CalendarPage tasks={tasks}/>}
          {active === "household" && <HouseholdPage members={members}/>}
          {active === "settings" && <SettingsPage/>}
        </div>
      </main>

      {modal === "task" && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null); }}><div className="modal-card">
        <div className="mb-5 flex items-start justify-between"><div><div className="eyebrow">New proposal</div><h2 className="mt-1 text-xl font-extrabold">Add a household task</h2><p className="mt-1 text-xs text-[#8a8f9b]">The household votes before this becomes active.</p></div><button onClick={() => setModal(null)} className="rounded-full bg-[#f5f5f8] p-2"><X size={16}/></button></div>
        <form onSubmit={e => { e.preventDefault(); proposeTask(); }} className="space-y-4">
          <label className="block text-xs font-bold text-[#535967]">Task name<input className="input mt-2" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="e.g. Clean the shared bathroom" required/></label>
          <div className="grid grid-cols-2 gap-3"><label className="text-xs font-bold text-[#535967]">Category<select className="input mt-2" value={taskCategory} onChange={e => setTaskCategory(e.target.value)}><option>Cleaning</option><option>Cooking</option><option>Shopping</option><option>Maintenance</option><option>Shared</option></select></label><label className="text-xs font-bold text-[#535967]">Effort<select className="input mt-2" value={taskEffort} onChange={e => setTaskEffort(e.target.value)}><option value="1">1 · Light</option><option value="2">2 · Easy</option><option value="3">3 · Medium</option><option value="4">4 · High</option><option value="5">5 · Heavy</option></select></label></div>
          <div className="rounded-xl bg-[#f8f6ff] p-3 text-xs text-[#71649b]"><div className="flex items-center gap-2 font-bold"><Zap size={14}/> Estimated reward: {10 + Number(taskEffort) * 5 + 6} XP</div><p className="mt-1 text-[11px]">Final XP is based on approved effort and difficulty, then awarded after completion is verified.</p></div>
          <button className="btn-primary w-full" type="submit">Submit for household vote</button>
        </form>
      </div></div>}

      {modal === "expense" && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null); }}><div className="modal-card">
        <div className="mb-5 flex items-start justify-between"><div><div className="eyebrow">Household ledger</div><h2 className="mt-1 text-xl font-extrabold">Add a shopping receipt</h2><p className="mt-1 text-xs text-[#8a8f9b]">Add each item separately and choose who benefited from it.</p></div><button onClick={() => setModal(null)} className="rounded-full bg-[#f5f5f8] p-2"><X size={16}/></button></div>
        <form onSubmit={e => { e.preventDefault(); addExpense(); }} className="space-y-4">
          <label className="block text-xs font-bold text-[#535967]">Receipt / purchase name<input className="input mt-2" value={expenseTitle} onChange={e => setExpenseTitle(e.target.value)} placeholder="e.g. Sunday supermarket run" required/></label>
          <div className="space-y-3">
            {expenseItems.map((item,index)=><div key={item.id} className="rounded-xl border border-[#eceef2] p-3">
              <div className="mb-3 flex items-center justify-between"><span className="text-[11px] font-extrabold text-[#626875]">ITEM {index+1}</span>{expenseItems.length>1&&<button type="button" onClick={()=>setExpenseItems(prev=>prev.filter(x=>x.id!==item.id))} className="text-[10px] font-semibold text-[#c16d67]">Remove</button>}</div>
              <div className="grid grid-cols-[1fr_105px] gap-2"><label className="text-[10px] font-bold text-[#737987]">Item name<input className="input mt-1.5" value={item.name} onChange={e=>setExpenseItems(prev=>prev.map(x=>x.id===item.id?{...x,name:e.target.value}:x))} placeholder="Milk, rice, shampoo..." required/></label><label className="text-[10px] font-bold text-[#737987]">Price (€)<input className="input mt-1.5" type="number" min="0.01" step="0.01" value={item.amount} onChange={e=>setExpenseItems(prev=>prev.map(x=>x.id===item.id?{...x,amount:e.target.value}:x))} placeholder="0.00" required/></label></div>
              <div className="mt-3"><div className="mb-2 text-[10px] font-bold text-[#737987]">Who is this item for?</div><div className="grid grid-cols-2 gap-2">{members.map(m=><label key={m.id} className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#fafafd] p-2 text-[10px]"><input type="checkbox" checked={item.beneficiaries.includes(m.id)} onChange={e=>setExpenseItems(prev=>prev.map(x=>x.id===item.id?{...x,beneficiaries:e.target.checked?[...x.beneficiaries,m.id]:x.beneficiaries.filter(id=>id!==m.id)}:x))} className="accent-violet-600"/><Avatar member={m} size="sm"/>{m.name}</label>)}</div></div>
              <div className="mt-2 text-right text-[10px] text-[#858b97]">{item.beneficiaries.length?money((Number(item.amount)||0)/item.beneficiaries.length)+" per person":"Select at least one beneficiary"}</div>
            </div>)}
          </div>
          <button type="button" onClick={()=>setExpenseItems(prev=>[...prev,{id:Date.now(),name:"",amount:"",beneficiaries:members.map(m=>m.id)}])} className="btn-secondary w-full"><Plus size={13} className="mr-1 inline"/> Add another item</button>
          <div className="flex items-center justify-between rounded-xl bg-[#f7f7fa] p-3"><span className="text-xs font-bold text-[#626875]">Receipt total</span><strong className="text-sm">{money(expenseItems.reduce((sum,item)=>sum+(Number(item.amount)||0),0))}</strong></div>
          <p className="text-[10px] leading-relaxed text-[#999eaa]">You are recorded as the payer. Each item's cost is split only among its selected beneficiaries. This ledger has no connection to XP or rankings.</p>
          <button className="btn-primary w-full" type="submit" disabled={expenseItems.some(item=>!item.name.trim()||Number(item.amount)<=0||item.beneficiaries.length===0)||!expenseTitle.trim()}>Add receipt to monthly ledger</button>
        </form>
      </div></div>}
      {toast && <div className="fixed bottom-24 right-6 z-[80] flex items-center gap-2 rounded-xl bg-[#252633] px-4 py-3 text-xs font-semibold text-white shadow-xl sm:bottom-6"><CheckCircle2 size={16} className="text-[#8fe0b3]"/>{toast}</div>}
    </div>
  );
}

function pageTitle(id: string) { return ({ tasks: "Household tasks", leaderboard: "The leaderboard", calendar: "Household calendar", expenses: "Shared expenses", household: "Your household", settings: "Household settings" } as Record<string, string>)[id] || "Roomie"; }

function Overview({ members, tasks, leaderboard, totalSpend, myShare, completed, onNavigate, onClaim, onComplete, onNewTask }: { members: Member[]; tasks: Task[]; leaderboard: Member[]; totalSpend: number; myShare: number; completed: number; onNavigate: (s: string) => void; onClaim: (id: number) => void; onComplete: (id: number) => void; onNewTask: () => void }) {
  const today = tasks.filter(t => t.due === "Today");
  return <div className="space-y-6">
    <div className="relative overflow-hidden rounded-[22px] bg-[#25263a] p-6 text-white shadow-soft sm:p-8">
      <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[38px] border-white/[.035]"/><div className="absolute right-28 top-24 h-28 w-28 rounded-full bg-[#8066ed]/20 blur-2xl"/>
      <div className="relative z-[1] flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#b8afd9]"><Sparkles size={13}/> Sunday, December 6</div><h1 className="max-w-xl text-3xl font-black tracking-[-1.3px] sm:text-[38px]">Good afternoon, Ritesh<span className="text-[#a995ff]">.</span></h1><p className="mt-2 max-w-md text-sm leading-relaxed text-[#c2c2d1]">A better home is built by everyone. Here’s what’s happening around your flat.</p><div className="mt-6 flex flex-wrap gap-2"><button onClick={onNewTask} className="rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#353047] hover:bg-[#f1edff]"><Plus size={14} className="mr-1 inline"/> Propose a task</button><button onClick={() => onNavigate("tasks")} className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10">View task board <ChevronRight size={13} className="ml-1 inline"/></button></div></div><div className="grid grid-cols-3 gap-5 rounded-2xl border border-white/10 bg-white/[.06] p-4 md:min-w-[280px]"><div><div className="text-2xl font-black">{completed}</div><div className="mt-1 text-[10px] text-[#b8b8c8]">Completed</div></div><div><div className="text-2xl font-black">{tasks.filter(t => t.status !== "done").length}</div><div className="mt-1 text-[10px] text-[#b8b8c8]">Open tasks</div></div><div><div className="text-2xl font-black">{members.length}</div><div className="mt-1 text-[10px] text-[#b8b8c8]">Roommates</div></div></div></div>
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Stat icon={Flame} label="Your streak" value="7 days" note="Keep your rhythm going" tone="orange"/>
      <Stat icon={Trophy} label="Your position" value="#1" note="In this household" tone="purple"/>
      <Stat icon={Zap} label="Total XP" value="1,240" note="Level 4 · Homegrown" tone="yellow"/>
      <Stat icon={Wallet} label="Your expense share" value={money(myShare)} note={`Household spent ${money(totalSpend)}`} tone="blue"/>
    </div>
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
      <section className="panel p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><div className="text-[15px] font-extrabold">Today around the flat</div><div className="mt-1 text-[11px] text-[#999eaa]">Small things add up.</div></div><button onClick={() => onNavigate("tasks")} className="text-[11px] font-bold text-[#7659e8]">All tasks <ChevronRight size={13} className="inline"/></button></div><div className="space-y-2.5">{today.map(t => <TaskLine key={t.id} task={t} members={members} onClaim={onClaim} onComplete={onComplete}/>)}</div><button onClick={onNewTask} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#dcd7ee] py-3 text-xs font-bold text-[#7965c4] hover:bg-[#faf9ff]"><Plus size={15}/> Propose a new task</button></section>
      <section className="panel p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><div className="text-[15px] font-extrabold">Household leaderboard</div><div className="mt-1 text-[11px] text-[#999eaa]">This season · verified XP</div></div><button onClick={() => onNavigate("leaderboard")} className="text-[11px] font-bold text-[#7659e8]">View all</button></div><div className="space-y-4">{leaderboard.map((m, i) => <div key={m.id} className="flex items-center gap-3"><div className={`w-5 text-center text-xs font-black ${i === 0 ? "text-[#d59b38]" : "text-[#a0a4af]"}`}>{i === 0 ? "1st" : i === 1 ? "2nd" : i === 2 ? "3rd" : "4th"}</div><Avatar member={m}/><div className="min-w-0 flex-1"><div className="flex justify-between text-xs"><span className="font-bold">{m.name}</span><span className="font-bold text-[#6d55cf]">{m.xp.toLocaleString()} XP</span></div><div className="mt-2 progress-track"><div className="progress-fill" style={{ width: `${m.xp / leaderboard[0].xp * 100}%` }}/></div></div></div>)}</div><div className="mt-5 rounded-xl bg-[#f8f6ff] p-3"><div className="flex items-center gap-2 text-xs font-bold text-[#6b56c0]"><Target size={14}/> Team quest · 8/12 tasks</div><div className="mt-2 progress-track"><div className="progress-fill" style={{ width: "67%" }}/></div><div className="mt-2 text-[10px] text-[#8c83a8]">One more push to unlock the household reward.</div></div></section>
    </div>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <section className="panel p-5"><div className="mb-4 flex items-center justify-between"><div className="font-extrabold text-[14px]">Your achievements</div><span className="text-[10px] font-bold text-[#8f94a0]">3 unlocked</span></div><div className="grid grid-cols-3 gap-2"><BadgeTile emoji="🔥" name="On a roll" detail="7-day streak" unlocked/><BadgeTile emoji="🍳" name="Home chef" detail="5 meals made" unlocked/><BadgeTile emoji="🤝" name="Team player" detail="Helped a flatmate" unlocked/><BadgeTile emoji="🧽" name="Clean sweep" detail="10 cleaning tasks"/><BadgeTile emoji="🌱" name="Consistent" detail="30-day streak"/><BadgeTile emoji="🏡" name="House legend" detail="1,000 XP" unlocked/></div></section>
      <section className="panel p-5"><div className="mb-4 flex items-center justify-between"><div className="font-extrabold text-[14px]">Upcoming</div><button onClick={() => onNavigate("calendar")} className="text-[11px] font-bold text-[#7659e8]">Open calendar</button></div><div className="space-y-3"><Upcoming day="MON" date="07" title="Restock household essentials" meta="Shopping · Available to claim" color="bg-[#f0ecff] text-[#7659e8]"/><Upcoming day="WED" date="09" title="Cook shared dinner" meta="Cooking · Alex" color="bg-[#fff0e5] text-[#c17a3d]"/><Upcoming day="SUN" date="13" title="Bathroom rotation" meta="Cleaning · Next in rotation" color="bg-[#e7f6ed] text-[#3c9c6a]"/></div></section>
    </div>
  </div>;
}

function Stat({ icon: Icon, label, value, note, tone }: { icon: typeof Flame; label: string; value: string; note: string; tone: string }) {
  const tones: Record<string,string> = { orange:"bg-[#fff1e8] text-[#e18a4d]", purple:"bg-[#f0ecff] text-[#8066e7]", yellow:"bg-[#fff7df] text-[#c99a35]", blue:"bg-[#eaf4ff] text-[#5792cf]" };
  return <div className="stat-card"><div className="flex items-center justify-between"><div className="text-[11px] font-semibold text-[#9297a3]">{label}</div><div className={`grid h-8 w-8 place-items-center rounded-xl ${tones[tone]}`}><Icon size={16}/></div></div><div className="mt-3 text-[23px] font-black tracking-[-.8px]">{value}</div><div className="mt-1 text-[10px] text-[#9a9eaa]">{note}</div></div>;
}
function TaskLine({ task, members, onClaim, onComplete }: { task: Task; members: Member[]; onClaim: (id:number)=>void; onComplete: (id:number)=>void }) {
  const m = members.find(x => x.id === task.assignee);
  const Icon = categoryIcon[task.category] || ClipboardCheck;
  return <div className="task-row"><div className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl bg-[#f5f3fc] text-[#8069d8]"><Icon size={17}/></div><div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">{task.title}</div><div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#969ba7]"><span>{task.category}</span><span>·</span><span>{task.due}</span><span>·</span><span className="font-bold text-[#8b73df]">{task.xp} XP</span></div></div>{task.status === "available" ? <button onClick={() => onClaim(task.id)} className="btn-secondary">Claim</button> : task.status === "done" ? <span className="rounded-full bg-[#e8f7ef] px-2.5 py-1 text-[10px] font-bold text-[#39976a]">Done</span> : m ? <div className="flex items-center gap-2"><Avatar member={m} size="sm"/><span className="hidden text-[10px] text-[#888e9a] sm:inline">{m.name}</span>{m.id === "ritesh" && <button onClick={() => onComplete(task.id)} className="rounded-lg bg-[#f0ecff] px-2 py-1.5 text-[10px] font-bold text-[#7659e8]">Finish</button>}</div> : <span className="text-[10px] text-[#999]">Pending</span>}</div>;
}
function BadgeTile({ emoji, name, detail, unlocked = false }: { emoji:string; name:string; detail:string; unlocked?:boolean }) { return <div className={`rounded-xl p-3 text-center ${unlocked ? "bg-[#faf8ff]" : "bg-[#f8f8fa] opacity-50 grayscale"}`}><div className="text-[23px]">{emoji}</div><div className="mt-1 text-[10px] font-extrabold">{name}</div><div className="mt-1 text-[9px] text-[#9a9eaa]">{detail}</div></div>; }
function Upcoming({day,date,title,meta,color}:{day:string;date:string;title:string;meta:string;color:string}) { return <div className="flex items-center gap-3"><div className={`w-12 rounded-xl py-2 text-center ${color}`}><div className="text-[9px] font-extrabold">{day}</div><div className="text-lg font-black leading-tight">{date}</div></div><div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">{title}</div><div className="mt-1 text-[10px] text-[#9a9eaa]">{meta}</div></div><ChevronRight size={15} className="text-[#b0b3bd]"/></div>; }

function TasksPage({ tasks, search, setSearch, onClaim, onComplete, onVote, onNew }: { tasks:Task[]; search:string; setSearch:(s:string)=>void; onClaim:(id:number)=>void; onComplete:(id:number)=>void; onVote:(id:number)=>void; onNew:()=>void }) {
  const groups = [{id:"vote",label:"Needs approval"},{id:"available",label:"Available to claim"},{id:"claimed",label:"In progress"},{id:"assigned",label:"Assigned"},{id:"done",label:"Completed"}] as const;
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><div className="eyebrow">The shared to-do list</div><h1 className="mt-1 text-2xl font-black tracking-[-.8px]">Make the flat work.</h1><p className="mt-1 text-xs text-[#969ba7]">Fair responsibilities, visible progress and no guesswork.</p></div><button onClick={onNew} className="btn-primary"><Plus size={14} className="mr-1 inline"/> Propose a task</button></div><div className="panel flex items-center gap-3 p-3"><Search size={16} className="text-[#9da2ae]"/><input className="w-full bg-transparent text-xs outline-none" placeholder="Search tasks or categories..." value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{groups.map(group=>{const list=tasks.filter(t=>t.status===group.id);return <section key={group.id} className="panel p-4"><div className="mb-3 flex items-center justify-between"><div className="text-xs font-extrabold">{group.label}</div><span className="rounded-full bg-[#f4f3f7] px-2 py-1 text-[10px] font-bold text-[#8b8f9a]">{list.length}</span></div>{list.length===0?<div className="rounded-xl border border-dashed border-[#ececf1] py-8 text-center text-[11px] text-[#a1a5af]">Nothing here right now.</div>:<div className="space-y-2">{list.map(t=><TaskCard key={t.id} task={t} onClaim={onClaim} onComplete={onComplete} onVote={onVote}/>)}</div>}</section>})}</div></div>;
}
function TaskCard({task,onClaim,onComplete,onVote}:{task:Task;onClaim:(id:number)=>void;onComplete:(id:number)=>void;onVote:(id:number)=>void}) {
  const [expanded,setExpanded]=useState(false); const [checked,setChecked]=useState<string[]>([]);
  const Icon=categoryIcon[task.category]||ClipboardCheck;
  return <div className="rounded-xl border border-[#eff0f4] p-3"><div className="flex items-start gap-3"><div className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl bg-[#f4f1ff] text-[#8069d8]"><Icon size={16}/></div><div className="min-w-0 flex-1"><div className="text-xs font-bold">{task.title}</div><div className="mt-1 flex flex-wrap gap-2 text-[10px] text-[#969ba7]"><span>{task.category}</span><span>Effort {task.effort}/5</span><span className="font-bold text-[#7b62dc]">{task.xp} XP</span><span>{task.due}</span></div>{task.recurring&&<div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#f8f6ff] px-2 py-1 text-[9px] font-semibold text-[#8875cb]"><RotateCw size={10}/>{task.recurring}</div>}</div><button onClick={()=>setExpanded(!expanded)} className="rounded-lg p-1.5 text-[#9ca1ac] hover:bg-[#f5f5f8]"><ChevronDown size={15} className={expanded?"rotate-180":""}/></button></div>{expanded&&<div className="mt-3 border-t border-[#f0f0f4] pt-3">{task.checklist&&<div className="mb-3 space-y-2">{task.checklist.map(item=><label key={item} className="flex items-center gap-2 text-[11px] text-[#666d79]"><input type="checkbox" checked={checked.includes(item)} onChange={e=>setChecked(prev=>e.target.checked?[...prev,item]:prev.filter(x=>x!==item))} className="accent-violet-600"/>{item}</label>)}</div>}<div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#9297a3]"><span>{task.checklist?checked.length+"/"+task.checklist.length+" checklist steps":"No checklist attached"}</span><span>Completion verification: household rules</span></div></div>}<div className="mt-3 flex items-center justify-between border-t border-[#f4f4f6] pt-3">{task.status==="vote"?<><span className="text-[10px] text-[#8d849f]">{task.votes?.length||0}/4 votes · majority needed</span><button onClick={()=>onVote(task.id)} className="btn-secondary">Vote to approve</button></>:task.status==="available"?<><span className="text-[10px] text-[#969ba7]">Open to everyone</span><button onClick={()=>onClaim(task.id)} className="btn-primary">Claim task</button></>:task.status==="claimed"||task.status==="assigned"?<><span className="text-[10px] text-[#969ba7]">Assigned to {task.assignee==="ritesh"?"you":task.assignee||"roommate"}</span>{task.assignee==="ritesh"&&<button onClick={()=>onComplete(task.id)} className="btn-secondary">Mark complete</button>}</>:<span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#43a276]"><CheckCircle2 size={13}/> Completed</span>}</div></div>;
}

function LeaderboardPage({members}:{members:Member[]}) {
  return <div className="space-y-5"><div><div className="eyebrow">Friendly competition, shared goals</div><h1 className="mt-1 text-2xl font-black">The leaderboard</h1><p className="mt-1 text-xs text-[#969ba7]">Verified task XP only. Money never enters the rankings.</p></div><div className="panel overflow-hidden p-5 sm:p-7"><div className="mx-auto mb-7 max-w-xl text-center"><div className="text-4xl">🏆</div><div className="mt-2 text-lg font-black">December household champions</div><div className="mt-1 text-xs text-[#9a9eaa]">A little friendly rivalry. A much better home.</div></div><div className="mx-auto grid max-w-2xl grid-cols-3 items-end gap-3">{[members[1],members[0],members[2]].map((m,i)=><div key={m.id} className={`rounded-2xl p-4 text-center ${i===1?"bg-[#f5f0ff] pb-7":"bg-[#f8f8fa]"}`}><div className="mb-2 text-xl">{i===1?"👑":i===0?"🥈":"🥉"}</div><div className="mx-auto"><Avatar member={m} size="lg"/></div><div className="mt-2 text-xs font-extrabold">{m.name}</div><div className="mt-1 text-[10px] font-bold text-[#7659e8]">{m.xp.toLocaleString()} XP</div><div className="mt-3 rounded-lg bg-white/80 py-2 text-[10px] font-bold text-[#8b8f9a]">{i===1?"1st place":i===0?"2nd place":"3rd place"}</div></div>)}</div></div><div className="grid grid-cols-1 gap-4 md:grid-cols-3"><div className="panel p-5"><div className="eyebrow">Contribution</div><div className="mt-2 text-xl font-black">Task effort</div><p className="mt-1 text-[11px] text-[#969ba7]">Verified effort points and completed responsibilities.</p></div><div className="panel p-5"><div className="eyebrow">Reliability</div><div className="mt-2 text-xl font-black">On-time habits</div><p className="mt-1 text-[11px] text-[#969ba7]">Assigned tasks completed on time, with approved absences excluded.</p></div><div className="panel p-5"><div className="eyebrow">Cooperation</div><div className="mt-2 text-xl font-black">Team contribution</div><p className="mt-1 text-[11px] text-[#969ba7]">Collective quests, helpful actions and shared household goals.</p></div></div><div className="panel p-5"><div className="mb-4 font-extrabold text-sm">All-time standings</div>{members.map((m,i)=><div key={m.id} className="flex items-center gap-3 border-b border-[#f1f1f4] py-3 last:border-0"><span className="w-5 text-xs font-bold text-[#999eaa]">{i+1}</span><Avatar member={m}/><div className="flex-1"><div className="text-xs font-bold">{m.name}</div><div className="text-[10px] text-[#999eaa]">Level {m.level} · {m.streak} day streak</div></div><div className="text-xs font-extrabold">{m.xp.toLocaleString()} XP</div></div>)}</div></div>;
}

function ExpensesPage({expenses,members,totalSpend,myShare,paidByMe,onNew}:{expenses:Expense[];members:Member[];totalSpend:number;myShare:number;paidByMe:number;onNew:()=>void}) {
  const balances=members.map(m=>({member:m,share:expenses.reduce((sum,e)=>sum+e.items.reduce((s,i)=>s+(i.beneficiaries.includes(m.id)?i.amount/i.beneficiaries.length:0),0),0),paid:expenses.filter(e=>e.paidBy===m.id).reduce((sum,e)=>sum+e.items.reduce((s,i)=>s+i.amount,0),0)}));
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><div className="eyebrow">Independent from tasks and XP</div><h1 className="mt-1 text-2xl font-black">Shared expenses</h1><p className="mt-1 text-xs text-[#969ba7]">Itemised purchases, fair splits and a clean monthly audit.</p></div><button onClick={onNew} className="btn-primary"><Plus size={14} className="mr-1 inline"/> Add expense</button></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Stat icon={Receipt} label="Household spending" value={money(totalSpend)} note="December 2026 · active period" tone="blue"/><Stat icon={CircleDollarSign} label="Your calculated share" value={money(myShare)} note="Based on items you benefit from" tone="purple"/><Stat icon={CreditCard} label="You have paid" value={money(paidByMe)} note="Purchases recorded by you" tone="yellow"/></div><div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]"><section className="panel p-5"><div className="mb-4 flex items-center justify-between"><div className="font-extrabold text-sm">Expense log</div><span className="rounded-full bg-[#f4f3f7] px-2.5 py-1 text-[10px] font-bold text-[#878c98]">{expenses.length} receipts</span></div><div className="space-y-3">{expenses.map(e=><div key={e.id} className="rounded-xl border border-[#eff0f4] p-3"><div className="flex items-start justify-between"><div><div className="text-xs font-bold">{e.title}</div><div className="mt-1 text-[10px] text-[#999eaa]">{members.find(m=>m.id===e.paidBy)?.name} paid · {e.date}</div></div><div className="text-xs font-extrabold">{money(e.items.reduce((s,i)=>s+i.amount,0))}</div></div><div className="mt-3 space-y-2 border-t border-[#f2f2f5] pt-3">{e.items.map(i=><div key={i.id} className="flex items-center justify-between text-[11px]"><div className="min-w-0"><div className="font-semibold">{i.name}</div><div className="mt-0.5 text-[9px] text-[#a0a4ae]">Split between {i.beneficiaries.map(id=>members.find(m=>m.id===id)?.name).join(", ")}</div></div><div className="font-bold">{money(i.amount)}</div></div>)}</div></div>)}</div></section><section className="panel p-5"><div className="mb-1 font-extrabold text-sm">Who owes what</div><p className="mb-4 text-[10px] text-[#999eaa]">Consumption share compared with payments made.</p><div className="space-y-4">{balances.map(b=><div key={b.member.id}><div className="mb-2 flex items-center gap-2"><Avatar member={b.member} size="sm"/><span className="flex-1 text-xs font-bold">{b.member.name}</span><span className="text-[11px] font-extrabold">{money(b.share)}</span></div><div className="progress-track"><div className="progress-fill" style={{width:`${totalSpend?b.share/totalSpend*100:0}%`}}/></div><div className="mt-1 flex justify-between text-[9px] text-[#9da1ac]"><span>Paid {money(b.paid)}</span><span>{b.paid-b.share>=0?"Net receivable ":"Net owed "}{money(Math.abs(b.paid-b.share))}</span></div></div>)}</div><div className="mt-6 rounded-xl bg-[#f6f4ff] p-3"><div className="flex items-center gap-2 text-xs font-bold text-[#6f58c5]"><ShieldCheck size={15}/> Month-end audit</div><p className="mt-1 text-[10px] leading-relaxed text-[#8a83a4]">Review transactions, confirm settlements and archive this period. Closed records stay available for future reference.</p><button className="btn-secondary mt-3 w-full" onClick={()=>alert("Month closing will be enabled when the persistent accounting ledger is connected.")}>Review December close</button></div></section></div></div>;
}

function CalendarPage({tasks}:{tasks:Task[]}) {
  const days=[{d:"MON",n:7},{d:"TUE",n:8},{d:"WED",n:9},{d:"THU",n:10},{d:"FRI",n:11},{d:"SAT",n:12},{d:"SUN",n:13}];
  return <div className="space-y-5"><div><div className="eyebrow">Plan the shared week</div><h1 className="mt-1 text-2xl font-black">Household calendar</h1><p className="mt-1 text-xs text-[#969ba7]">A shared view of upcoming responsibilities.</p></div><div className="panel p-5"><div className="mb-5 flex items-center justify-between"><div className="font-extrabold">December 7–13, 2026</div><div className="flex gap-2"><button className="btn-secondary">Today</button><button className="btn-secondary"><ChevronDown size={14}/></button></div></div><div className="grid grid-cols-7 gap-1">{days.map((d,i)=><div key={d.n} className={`rounded-xl py-3 text-center ${i===6?"bg-[#f2edff]":""}`}><div className="text-[9px] font-bold text-[#999eaa]">{d.d}</div><div className={`mt-1 text-sm font-black ${i===6?"text-[#7659e8]":""}`}>{d.n}</div></div>)}</div><div className="mt-5 space-y-3">{tasks.filter(t=>t.due!=="Today"&&t.status!=="done").map(t=><div key={t.id} className="flex items-center gap-3 rounded-xl border border-[#eff0f4] p-3"><div className="grid h-9 w-9 place-items-center rounded-xl bg-[#f2efff] text-[#8069d8]"><CalendarClock size={16}/></div><div className="flex-1"><div className="text-xs font-bold">{t.title}</div><div className="mt-1 text-[10px] text-[#999eaa]">{t.due} · {t.category}</div></div><span className="text-[10px] font-bold text-[#8069d8]">{t.xp} XP</span></div>)}</div></div></div>;
}
function HouseholdPage({members}:{members:Member[]}) { return <div className="space-y-5"><div><div className="eyebrow">Your shared space</div><h1 className="mt-1 text-2xl font-black">The Kupittaa Flat</h1><p className="mt-1 text-xs text-[#969ba7]">4 roommates · Shared decisions · No permanent admin.</p></div><div className="panel p-5"><div className="mb-4 font-extrabold text-sm">Roommates</div><div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{members.map(m=><div key={m.id} className="flex items-center gap-3 rounded-xl border border-[#eff0f4] p-4"><Avatar member={m} size="lg"/><div className="flex-1"><div className="text-xs font-extrabold">{m.name}</div><div className="mt-1 text-[10px] text-[#999eaa]">Level {m.level} · {m.streak} day streak</div></div><span className="rounded-full bg-[#f3f0ff] px-2 py-1 text-[9px] font-bold text-[#7659e8]">Member</span></div>)}</div><button className="btn-secondary mt-4"><Plus size={13} className="mr-1 inline"/> Invite roommate</button></div><div className="panel p-5"><div className="font-extrabold text-sm">Household constitution</div><p className="mt-2 text-xs leading-relaxed text-[#858b97]">New tasks and changes to shared rules require a strict majority of all eligible members. Anyone can propose, vote, claim tasks and add expenses. Unclaimed chores are assigned through workload-aware rotation.</p></div></div>; }
function SettingsPage() { return <div className="space-y-5"><div><div className="eyebrow">Make Roomie work for your household</div><h1 className="mt-1 text-2xl font-black">Household settings</h1></div><div className="panel divide-y divide-[#f0f0f3]">{[{title:"Voting rule",desc:"Strict majority of all active household members",value:"Majority approval"},{title:"Task claiming",desc:"Any eligible roommate can claim an approved task",value:"Open claiming"},{title:"Automatic assignment",desc:"Unclaimed tasks go to the roommate with the lowest recent effort-weighted workload",value:"Fair rotation"},{title:"Gamification",desc:"XP is awarded after completion verification. Expenses never affect XP.",value:"Effort-based XP"},{title:"Accounting period",desc:"Monthly periods are reviewed and archived, never deleted",value:"Calendar month"}].map(x=><div key={x.title} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"><div><div className="text-xs font-extrabold">{x.title}</div><div className="mt-1 text-[10px] text-[#999eaa]">{x.desc}</div></div><span className="rounded-lg bg-[#f7f6fa] px-3 py-2 text-[10px] font-bold text-[#6e5bb5]">{x.value}</span></div>)}</div><div className="rounded-xl border border-[#f0d9d5] bg-[#fff9f7] p-4 text-xs text-[#9b6b62]"><div className="font-bold">Prototype mode</div><p className="mt-1 text-[11px] leading-relaxed">Changes currently live in this browser session only. Authentication, shared database persistence, real voting and audited financial closing will be connected in the next development milestone.</p></div></div>; }
