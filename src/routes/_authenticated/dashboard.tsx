import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { z } from 'zod';
import { Check, ChevronLeft, ChevronRight, Circle, ListTodo, LogOut, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Brand } from '@/components/brand';
import { itemsQuery, listsQuery } from '@/lib/todo.queries';
import { changeTodo } from '@/lib/todo.functions';
import { changeSchema, visibleTasks, type Change, type Task } from '@/lib/todo';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/dashboard')({
  validateSearch: z.object({ list: z.string().optional(), filter: z.string().default('all').catch('all'), page: z.number().default(0).catch(0) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(listsQuery()),
  pendingComponent: () => <div className="loading-screen"><Brand/><p>Making a little space for you…</p></div>,
  errorComponent: ({ reset }) => <div className="loading-screen"><h1>Your lists couldn’t be loaded.</h1><button className="primary-button" onClick={reset}>Try again</button></div>,
  notFoundComponent: () => <div className="loading-screen">This list couldn’t be found.<Link to="/dashboard">Go to your lists</Link></div>,
  head: () => ({ meta: [{ title: 'Your lists — My-Day2Day' }, { name: 'description', content: 'Your private lists and everyday plans.' }, { name: 'robots', content: 'noindex' }, { property: 'og:title', content: 'Your lists — My-Day2Day' }, { property: 'og:description', content: 'Your private lists and everyday plans.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: Dashboard,
});

function useChange() {
  const client = useQueryClient();
  const save = useServerFn(changeTodo);
  return useMutation({ mutationFn: (data: Change) => save({ data: changeSchema.parse(data) }), onSuccess: async () => { await Promise.all([client.invalidateQueries({ queryKey:['lists'] }), client.invalidateQueries({ queryKey:['items'] })]); }, onError: error => toast.error(error instanceof z.ZodError ? error.issues[0]?.message : error.message) });
}
type Modal = { kind:'create' } | { kind:'rename' | 'delete'; id:string; name:string };
function Dashboard() {
  const { data: lists } = useSuspenseQuery(listsQuery());
  const { user } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const client = useQueryClient();
  const router = useRouter();
  const change = useChange();
  const [modal,setModal] = useState<Modal | null>(null);
  const [name,setName] = useState('');
  const [text,setText] = useState('');
  const [loggingOut,setLoggingOut] = useState(false);
  const current = lists.find(l => l.id === search.list) ?? lists[0];
  const filter = ['all','open','done'].includes(search.filter) ? search.filter : 'all';
  const page = Math.max(0, Math.floor(search.page));
  const totalOpen = lists.reduce((n,l)=>n+Number(l.open_count),0);
  function openModal(value: Modal) { setName(value.kind === 'rename' ? value.name : ''); setModal(value); }
  async function submitModal(e: React.FormEvent) {
    e.preventDefault(); if (!modal) return;
    const action: Change = modal.kind === 'create' ? {action:'createList',name} : modal.kind === 'rename' ? {action:'renameList',id:modal.id,name} : {action:'deleteList',id:modal.id};
    try { const result = await change.mutateAsync(action); setModal(null); if (modal.kind === 'create') await navigate({search:{ list:result.id,filter:'all',page:0 }}); if (modal.kind === 'delete') await navigate({search:{filter:'all',page:0}}); toast.success(modal.kind === 'delete' ? 'List deleted.' : modal.kind === 'rename' ? 'List renamed.' : 'A fresh list, just for you.'); } catch { /* mutation displays the error */ }
  }
  async function addTask(e: React.FormEvent) { e.preventDefault(); if (!current) return; try { await change.mutateAsync({action:'addItem',listId:current.id,text});setText('');await navigate({search:prev=>({...prev,filter:'all',page:0})}); } catch { /* mutation displays the error */ } }
  async function signOut() { setLoggingOut(true);await client.cancelQueries();client.clear();const {error}=await supabase.auth.signOut(); if(error){setLoggingOut(false);toast.error('Couldn’t sign out. Please try again.');await router.invalidate();return;}await navigate({to:'/auth',replace:true}); }
  return <div className="workspace">
    <aside className="sidebar"><Brand/><div className="workspace-caption">YOUR LITTLE CORNER</div><div className="sidebar-overview"><ListTodo size={19}/><span>All your lists</span><b>{lists.length}</b></div>
      <div className="sidebar-label"><span>MY LISTS</span><button aria-label="Create list" onClick={()=>openModal({kind:'create'})}><Plus size={18}/></button></div>
      <nav aria-label="Your lists">{lists.map(l=><Link key={l.id} to="/dashboard" search={{list:l.id,filter:'all',page:0}} className={`sidebar-list ${current?.id===l.id?'selected':''}`}><span className="list-square"/><span>{l.name}</span><small>{l.open_count}</small></Link>)}</nav>
      <button className="new-list-button" onClick={()=>openModal({kind:'create'})}><Plus size={17}/>New list</button>
      <div className="sidebar-bottom"><div className="sidebar-tip"><Sparkles size={20}/><p>Big things start with<br/><strong>one small step.</strong></p></div><div className="account"><span className="avatar">{(user.email ?? 'Y').charAt(0).toUpperCase()}</span><span><strong>Your space</strong><small>{user.email}</small></span><button aria-label="Sign out" disabled={loggingOut} onClick={signOut}><LogOut size={18}/></button></div></div>
    </aside>
    <main className="workspace-main"><header className="workspace-topbar"><span>Your space <ChevronRight size={13}/> My lists</span><span className="sync-note"><span/>Saved & in sync</span></header>
      <div className="workspace-content"><div className="eyebrow"><span/> MAKE ROOM FOR WHAT MATTERS</div><h1>A little focus.<br/><em>A little progress.</em></h1><p className="workspace-intro">You don’t have to do it all. Just take the next small step.</p>
        <div className="stat-row"><div><span className="stat-icon"><ListTodo size={20}/></span><strong>{lists.length}</strong><span>{lists.length===1?'list':'lists'} to make it yours</span></div><div><span className="stat-icon"><Circle size={19}/></span><strong>{totalOpen}</strong><span>open {totalOpen===1?'task':'tasks'}</span></div><div><span className="stat-icon"><Check size={20}/></span><strong>{lists.reduce((n,l)=>n+Number(l.done_count),0)}</strong><span>little wins</span></div></div>
        {current ? <section className="task-panel"><header className="task-panel-heading"><span className="current-icon"><ListTodo size={25}/></span><div><h2>{current.name}</h2><p>{current.open_count} open · {current.done_count} completed</p></div><div className="list-actions"><button aria-label="Rename list" onClick={()=>openModal({kind:'rename',id:current.id,name:current.name})}><Pencil size={17}/></button><button aria-label="Delete list" onClick={()=>openModal({kind:'delete',id:current.id,name:current.name})}><Trash2 size={17}/></button></div></header>
          <form className="add-task" onSubmit={addTask}><Plus size={20}/><input aria-label="New task" placeholder="What’s your next small step?" value={text} maxLength={500} onChange={e=>setText(e.target.value)}/><button className="primary-button" disabled={change.isPending}>Add task<Plus size={16}/></button></form>
          <div className="task-toolbar"><div role="group" aria-label="Filter tasks">{[['all','All'],['open','Open'],['done','Done']].map(([value,label])=><Link key={value} to="/dashboard" search={{list:current.id,filter:value ?? 'all',page:0}} className={filter===value?'active':''}>{label}</Link>)}</div><span>One thing at a time.</span></div>
          <Suspense fallback={<div className="empty-tasks">Loading your tasks…</div>}><Tasks key={`${current.id}-${filter}-${page}`} listId={current.id} filter={filter} page={page}/></Suspense>
          <div className="task-panel-footer"><Check size={14}/> Every little checkmark counts.</div>
        </section> : <section className="empty-workspace"><span className="empty-list-icon"><ListTodo size={36}/></span><h2>A fresh start awaits.</h2><p>Work plans, weekend errands, big ideas.<br/>Give them a little space of their own.</p><button className="primary-button" onClick={()=>openModal({kind:'create'})}><Plus size={18}/>Create your first list</button></section>}
        <div className="workspace-footer"><span>A little clarity. Every day.</span><Sparkles size={17}/></div>
      </div>
    </main>
    {modal && <div className="modal-backdrop" onClick={()=>setModal(null)}><section className="app-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')setModal(null);}}><button className="modal-close" aria-label="Close dialog" onClick={()=>setModal(null)}><X size={20}/></button><span className="welcome-icon">{modal.kind==='delete'?<Trash2 size={23}/>:<ListTodo size={23}/>}</span><h2 id="modal-title">{modal.kind==='create'?'A new little space.':modal.kind==='rename'?'A fresh name.':'Delete this list?'}</h2><p>{modal.kind==='delete'?`“${modal.name}” and all its tasks will be permanently deleted. This can’t be undone.`:'Give your list a name that feels like you.'}</p><form onSubmit={submitModal}>{modal.kind!=='delete'&&<><label htmlFor="list-name">List name</label><input autoFocus id="list-name" placeholder="e.g. A productive week" value={name} maxLength={80} onChange={e=>setName(e.target.value)}/></>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(null)}>Cancel</button><button className={modal.kind==='delete'?'danger-button':'primary-button'} disabled={change.isPending}>{change.isPending?'Saving…':modal.kind==='create'?'Create list':modal.kind==='rename'?'Save name':'Delete list'}</button></div></form></section></div>}
  </div>;
}
function Tasks({listId,filter,page}:{listId:string;filter:string;page:number}) {
  const {data} = useSuspenseQuery(itemsQuery(listId,page,filter));
  return <><div className="task-rows">{visibleTasks(data.tasks,filter).map(task=><TaskRow key={task.id} task={task}/>)}{data.tasks.length===0&&<div className="empty-tasks"><span className="empty-list-icon"><Check size={26}/></span><h3>{filter==='done'?'Your little wins will live here.':filter==='open'?'A clear list. A clear mind.':'Your next small step starts here.'}</h3><p>{filter==='all'?'Add a task above to get started.':filter==='open'?'Nothing left to do. Enjoy the moment.':'Tick off a task to celebrate your progress.'}</p></div>}</div>{(page>0||data.count>(page+1)*50)&&<div className="pagination"><Link to="/dashboard" search={{list:listId,filter,page:Math.max(0,page-1)}}><ChevronLeft size={16}/>Previous</Link><span>Page {page+1}</span><Link to="/dashboard" search={{list:listId,filter,page:page+1}}>Next<ChevronRight size={16}/></Link></div>}</>;
}
function TaskRow({task}:{task:Task}) {
  const change=useChange();const [editing,setEditing]=useState(false);const [text,setText]=useState(task.text);
  async function save(e:React.FormEvent){e.preventDefault();try{await change.mutateAsync({action:'editItem',id:task.id,text});setEditing(false);}catch{/* mutation displays errors */}}
  return <div className={`task-row ${task.done?'task-done':''}`}><button role="checkbox" aria-checked={task.done} aria-label={`Mark ${task.text} ${task.done?'not done':'done'}`} className="task-check" disabled={change.isPending} onClick={()=>change.mutate({action:'toggleItem',id:task.id,done:!task.done})}>{task.done&&<Check size={15}/>}</button>{editing?<form className="task-edit" onSubmit={save}><input autoFocus aria-label="Edit task text" value={text} maxLength={500} onChange={e=>setText(e.target.value)}/><button disabled={change.isPending} aria-label="Save task"><Check size={18}/></button><button type="button" aria-label="Cancel editing" onClick={()=>setEditing(false)}><X size={18}/></button></form>:<span className="task-text">{task.text}</span>}<div className="task-actions"><button aria-label={`Edit ${task.text}`} onClick={()=>setEditing(true)}><Pencil size={15}/></button><button aria-label={`Delete ${task.text}`} disabled={change.isPending} onClick={()=>change.mutate({action:'deleteItem',id:task.id})}><Trash2 size={15}/></button></div></div>;
}