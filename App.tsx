import React, { useEffect, useRef, useState } from 'react'
import { chat, vision, getKey, setKey } from './api'

type Msg = { id:string; role:'user'|'assistant'; content:string; ts:number; imageUrl?:string }
const uid = ()=> Math.random().toString(36).slice(2)

const QUICK = [
  {label:'OPUS • Upgrade workflow', text:'Walk me through a clean upgrade flow in OPUS and note common gotchas. Ask me clarifying questions first.'},
  {label:'Pitch • Fiber vs Cable', text:'Give me a tight 30‑second pitch to switch from cable internet to AT&T fiber for a small business.'},
  {label:'Rebuttal • Price match', text:'The customer says a competitor is cheaper. Help me reframe on total value, incentives, and long‑term cost.'},
  {label:'Accessories attach', text:'Suggest 3 accessory bundles that fit the customer’s device and lifestyle. Include one budget option.'},
]

export default function App(){
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(()=>{ listRef.current?.scrollTo({ top: 1e9 }) }, [msgs])

  async function send(){
    if(!text.trim() && !file) return
    const me: Msg = { id:uid(), role:'user', content: text.trim(), ts:Date.now() }
    setMsgs(m=>[...m, me])
    setText('')
    setBusy(true)
    try{
      const reply = file ? await vision(me.content, file) : await chat(msgs.map(m=>({role:m.role,content:m.content})).concat({role:'user', content: me.content}))
      setMsgs(m=>[...m, { id:uid(), role:'assistant', content: reply, ts: Date.now() }])
    }catch(e:any){
      setMsgs(m=>[...m, { id:uid(), role:'assistant', content: '⚠️ ' + (e.message || 'Error'), ts: Date.now() }])
    }finally{
      setFile(null); setBusy(false)
    }
  }

  function saveKey(){
    const k = (document.getElementById('apikey') as HTMLInputElement).value.trim()
    if(k){ setKey(k); alert('Saved on device.'); setShowSettings(false) }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="topbar">
          <div className="brand" aria-hidden="true" />
          <strong>AT&amp;T AI Coach</strong>
          <span className="badge">Unofficial</span>
          <button className="button secondary settings" onClick={()=>setShowSettings(s=>!s)} aria-label="Settings">⚙️</button>
        </div>

        <div className="section">Quick Prompts</div>
        <div className="card" role="list">
          {QUICK.map(q=> (
            <div key={q.label} style={{marginBottom:8}} role="listitem">
              <button className="button secondary" onClick={()=>setText(q.text)}>{q.label}</button>
            </div>
          ))}
          <div className="helper" style={{marginTop:8}}>Pro tip: attach a photo of promos, displays, or a (policy‑approved) OPUS screen for targeted coaching.</div>
        </div>

        {showSettings && (
          <div className="card" style={{marginTop:12}}>
            <div style={{fontWeight:700, marginBottom:8}}>Settings</div>
            <label style={{display:'block', fontSize:14, marginBottom:6}}>OpenAI API Key (stored on this iPad only)</label>
            <input id="apikey" type="password" placeholder="sk-..." style={{width:'100%',padding:'10px',border:'1px solid var(--border)',borderRadius:8}} defaultValue={getKey()||''}/>
            <div style={{display:'flex',gap:8, marginTop:10}}>
              <button className="button" onClick={saveKey}>Save</button>
              <button className="button ghost" onClick={()=>{localStorage.removeItem('openai_key'); alert('Removed');}}>Remove</button>
            </div>
          </div>
        )}
      </aside>

      <main className="chat" aria-label="Chat">
        <div className="messages" ref={listRef}>
          {msgs.map(m=> (
            <div key={m.id} className={"msg "+m.role}>
              <div className="bubble">
                <div style={{whiteSpace:'pre-wrap'}}>{m.content}</div>
              </div>
              <div className="meta">{new Date(m.ts).toLocaleString()}</div>
            </div>
          ))}
        </div>

        <div className="composer">
          <form onSubmit={(e)=>{e.preventDefault(); send()}} style={{display:'flex',gap:10,alignItems:'flex-end'}}>
            <textarea className="text" placeholder="Ask for OPUS help, a sales pitch, or upload a photo…" value={text} onChange={e=>setText(e.target.value)} />
            <div>
              <input id="file" type="file" accept="image/*" style={{display:'none'}} onChange={e=>{ const f=e.target.files?.[0]; if(f) setFile(f) }}/>
              <label htmlFor="file" className="button secondary">Attach</label>
            </div>
            <button className="button" type="submit" disabled={busy}>{busy?'Thinking…':'Send'}</button>
          </form>
          {file && <div className="helper" style={{marginTop:6}}>Attached: {file.name}</div>}
        </div>
      </main>
    </div>
  )
}
