export function getKey(): string | null {
  return localStorage.getItem('openai_key') || null
}
export function setKey(k: string){
  localStorage.setItem('openai_key', k)
}
export async function chat(messages: {role:'user'|'assistant'|'system', content:string}[]): Promise<string>{
  const key = getKey()
  if(!key){
    // Demo mode: deterministic, useful tips
    const last = messages[messages.length-1]?.content?.toLowerCase() || ''
    const tips = []
    if(last.includes('opus')) tips.push('OPUS flow tip: verify line context, preview taxes/fees before commit, check for pending device or open orders.')
    if(last.includes('pitch')) tips.push('Pitch arc: Open → Discover → Value → Social proof → Close. Keep it under 30 seconds.')
    if(last.includes('fiber')) tips.push('Fiber vs cable: symmetrical speeds, lower latency, higher reliability; ask about remote work or video calls to anchor value.')
    tips.push('Discovery → Quote → Incentives (FAN/AutoPay/Bundle) → Attach (case, charger, protection) → Follow-up in 3–5 days.')
    return 'Demo mode (no API key).\n• ' + tips.join('\n• ')
  }
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      'Authorization':`Bearer ${key}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        { role:'system', content:'You are AT&T AI Coach (unofficial). Be concise and practical. Offer OPUS high-level guidance (no proprietary data), sales suggestions, pitch coaching, rebuttals, and ethical tips.'},
        ...messages
      ]
    })
  })
  if(!res.ok) throw new Error(await res.text())
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}

export async function vision(prompt: string, file: File): Promise<string>{
  const key = getKey()
  if(!key){
    return 'Demo mode (no API key). I see an image attached. Tip: highlight current plan, taxes/fees, bundle savings, and confirm trade‑in before quoting.'
  }
  // Convert file to data URL
  const dataUrl = await new Promise<string>((resolve, reject)=>{
    const r = new FileReader(); r.onload = ()=>resolve(String(r.result)); r.onerror = ()=>reject(r.error); r.readAsDataURL(file);
  })
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      'Authorization':`Bearer ${key}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role:'system', content:'You analyze images and deliver succinct sales coaching for AT&T retail scenarios. Avoid proprietary OPUS details.'},
        { role:'user', content:[
          { type:'text', text: prompt || 'Analyze the image and give actionable coaching.' },
          { type:'image_url', image_url: { url: dataUrl } }
        ]}
      ]
    })
  })
  if(!res.ok) throw new Error(await res.text())
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
