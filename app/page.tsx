'use client'

import { useState, useRef, useEffect } from 'react'
import { AGENTS, Agent } from './agents-data'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

type View = 'roster' | 'chat' | 'skills'

export default function Home() {
  const [view, setView] = useState<View>('roster')
  const [activeAgent, setActiveAgent] = useState<Agent | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [termLine, setTermLine] = useState('SYSTEM ONLINE — 4 AGENTS ACTIVE')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const deployAgent = (agent: Agent) => {
    setActiveAgent(agent)
    setMessages([{
      role: 'assistant',
      content: `[${agent.name} ONLINE]\n\nสวัสดี ฉันคือ ${agent.name} — ${agent.role}\n${agent.description}\n\nฉันพร้อมรับคำสั่งแล้ว จะให้ช่วยอะไร?`
    }])
    setView('chat')
    setTermLine(`CONNECTED TO ${agent.name} — ${agent.role.toUpperCase()}`)
  }

  const sendMessage = async () => {
    if (!input.trim() || !activeAgent || loading) return

    const userMsg: Message = { role: 'user', content: input }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: activeAgent.id,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      })
      const data = await res.json()
      if (data.message) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.message }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `[ERROR] ${data.error || 'ไม่สามารถเชื่อมต่อได้'}` }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '[ERROR] CONNECTION FAILED' }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const agentColor = (agent: Agent) => {
    const colors: Record<string, string> = {
      'alpha-7': '#00ff88',
      'nexus': '#aa88ff',
      'volt-x': '#ffaa00',
      'oracle': '#ff6688',
    }
    return colors[agent.id] || '#00ff88'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* HEADER */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 20px', borderBottom: '1px solid var(--border-bright)',
        background: '#050505', flexShrink: 0, gap: 12
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div>
            <div className="vt glow-green" style={{ fontSize: 28, color: 'var(--green)', letterSpacing: 4 }}>
              8<span style={{ color: 'var(--amber)' }}>-</span>GENTS
            </div>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 3, textTransform: 'uppercase' }}>
              Your agents. Alive.
            </div>
          </div>
          <span style={{
            fontFamily: 'VT323', fontSize: 14, color: 'var(--text-dim)',
            border: '1px solid var(--border)', padding: '2px 8px', letterSpacing: 2
          }}>V2.0</span>
        </div>

        <nav style={{ display: 'flex', gap: 4 }}>
          {(['roster', 'skills'] as View[]).map(v => (
            <button key={v} onClick={() => { setView(v); if (v === 'roster') setTermLine('SYSTEM ONLINE — 4 AGENTS ACTIVE') }}
              style={{
                background: view === v ? 'var(--green-dark)' : 'transparent',
                border: `1px solid ${view === v ? 'var(--border-bright)' : 'var(--border)'}`,
                color: view === v ? 'var(--green)' : 'var(--text-dim)',
                padding: '4px 14px', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
                transition: 'all 0.15s'
              }}>
              ► {v}
            </button>
          ))}
          {activeAgent && (
            <button onClick={() => setView('chat')}
              style={{
                background: view === 'chat' ? 'var(--green-dark)' : 'transparent',
                border: `1px solid ${view === 'chat' ? 'var(--border-bright)' : 'var(--border)'}`,
                color: view === 'chat' ? 'var(--green)' : 'var(--text-dim)',
                padding: '4px 14px', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
                transition: 'all 0.15s'
              }}>
              ► CHAT [{activeAgent.name}]
            </button>
          )}
        </nav>
      </header>

      {/* MAIN */}
      <main style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>

        {/* ROSTER VIEW */}
        {view === 'roster' && (
          <div style={{ height: '100%', overflowY: 'auto', padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 24, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
              <div className="vt glow-green" style={{ fontSize: 24, color: 'var(--green)', letterSpacing: 3 }}>AGENTS ROSTER</div>
              <div style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 2 }}>select an agent to deploy</div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 16
            }}>
              {AGENTS.map(agent => (
                <div key={agent.id} className="fade-in"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg2)',
                    padding: 18,
                    transition: 'all 0.2s',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget
                    el.style.borderColor = agentColor(agent) + '88'
                    el.style.background = 'rgba(0,255,136,0.04)'
                    el.style.boxShadow = `0 0 20px ${agentColor(agent)}22`
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget
                    el.style.borderColor = 'var(--border)'
                    el.style.background = 'var(--bg2)'
                    el.style.boxShadow = 'none'
                  }}
                >
                  {/* Status dot */}
                  <div style={{
                    position: 'absolute', top: 10, right: 10,
                    width: 7, height: 7,
                    background: agent.status === 'online' ? 'var(--green)' : 'var(--red)',
                    boxShadow: agent.status === 'online' ? '0 0 6px var(--green)' : 'none',
                    animation: agent.status === 'online' ? 'pulse-green 2s infinite' : 'none'
                  }} />

                  {/* Avatar */}
                  <div style={{
                    fontSize: 40, textAlign: 'center', marginBottom: 12,
                    padding: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>{agent.avatar}</div>

                  {/* Name + role */}
                  <div className="vt" style={{ fontSize: 22, color: agentColor(agent), textAlign: 'center', letterSpacing: 2, marginBottom: 2 }}>
                    {agent.name}
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--text-dim)', textAlign: 'center', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>
                    {agent.role}
                  </div>

                  {/* Description */}
                  <div style={{ fontSize: 10, color: 'var(--text-mid)', lineHeight: 1.6, marginBottom: 12, minHeight: 40 }}>
                    {agent.description}
                  </div>

                  {/* Skills pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                    {agent.skills.map(s => (
                      <span key={s.id} style={{
                        fontSize: 9, border: '1px solid var(--border)', padding: '2px 6px',
                        color: 'var(--text-dim)', letterSpacing: 1
                      }}>{s.icon} {s.name}</span>
                    ))}
                  </div>

                  {/* Stats */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    borderTop: '1px solid var(--border)', paddingTop: 10, marginBottom: 12
                  }}>
                    {[['PWR', agent.power], ['TASKS', agent.tasksCompleted], ['RANK', agent.rank]].map(([k, v]) => (
                      <div key={String(k)} style={{ textAlign: 'center' }}>
                        <div className="vt" style={{ fontSize: 18, color: 'var(--amber)' }}>{v}</div>
                        <div style={{ fontSize: 8, color: 'var(--text-dim)', letterSpacing: 1 }}>{k}</div>
                      </div>
                    ))}
                  </div>

                  {/* Deploy button */}
                  <button onClick={() => deployAgent(agent)}
                    style={{
                      width: '100%', background: 'transparent',
                      border: `1px solid ${agentColor(agent)}66`,
                      color: agentColor(agent), padding: '6px 0', fontSize: 11,
                      letterSpacing: 2, textTransform: 'uppercase',
                      transition: 'all 0.15s'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = agentColor(agent) + '15'
                      e.currentTarget.style.boxShadow = `0 0 10px ${agentColor(agent)}44`
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'transparent'
                      e.currentTarget.style.boxShadow = 'none'
                    }}>
                    ► DEPLOY AGENT
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SKILLS VIEW */}
        {view === 'skills' && (
          <div style={{ height: '100%', overflowY: 'auto', padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 24, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
              <div className="vt glow-green" style={{ fontSize: 24, color: 'var(--green)', letterSpacing: 3 }}>SKILLS DATABASE</div>
              <div style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 2 }}>agent capabilities</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {AGENTS.map(agent => (
                <div key={agent.id} style={{ border: '1px solid var(--border)', background: 'var(--bg2)', padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 24 }}>{agent.avatar}</span>
                    <div>
                      <div className="vt" style={{ fontSize: 18, color: agentColor(agent), letterSpacing: 2 }}>{agent.name}</div>
                      <div style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1 }}>{agent.role}</div>
                    </div>
                  </div>
                  {agent.skills.map(skill => (
                    <div key={skill.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(0,255,136,0.05)' }}>
                      <span style={{ fontSize: 18, lineHeight: 1 }}>{skill.icon}</span>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text)', letterSpacing: 1, marginBottom: 2 }}>{skill.name}</div>
                        <div style={{ fontSize: 9, color: 'var(--text-dim)' }}>{skill.description}</div>
                      </div>
                    </div>
                  ))}
                  <button onClick={() => deployAgent(agent)} style={{
                    marginTop: 12, width: '100%', background: 'transparent',
                    border: `1px solid ${agentColor(agent)}44`, color: agentColor(agent),
                    padding: '5px 0', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase'
                  }}>► DEPLOY</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CHAT VIEW */}
        {view === 'chat' && activeAgent && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Agent info bar */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px',
              borderBottom: '1px solid var(--border)', background: 'var(--bg2)', flexShrink: 0
            }}>
              <span style={{ fontSize: 24 }}>{activeAgent.avatar}</span>
              <div>
                <div className="vt" style={{ fontSize: 18, color: agentColor(activeAgent), letterSpacing: 2 }}>
                  {activeAgent.name} <span style={{ fontSize: 12, color: 'var(--green)', marginLeft: 6 }}>● ONLINE</span>
                </div>
                <div style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1 }}>{activeAgent.role} — {activeAgent.personality}</div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
                {activeAgent.skills.map(s => (
                  <span key={s.id} style={{
                    fontSize: 9, border: '1px solid var(--border)', padding: '2px 6px',
                    color: 'var(--text-dim)', letterSpacing: 1
                  }}>{s.icon} {s.name}</span>
                ))}
              </div>
              <button onClick={() => { setView('roster'); setTermLine('SYSTEM ONLINE — 4 AGENTS ACTIVE') }}
                style={{
                  background: 'transparent', border: '1px solid var(--border)',
                  color: 'var(--text-dim)', padding: '4px 10px', fontSize: 10, letterSpacing: 1
                }}>← BACK</button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {messages.map((msg, i) => (
                <div key={i} className="fade-in" style={{
                  display: 'flex', flexDirection: 'column',
                  alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  gap: 4
                }}>
                  <div style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1 }}>
                    {msg.role === 'user' ? 'YOU' : activeAgent.name}
                  </div>
                  <div style={{
                    maxWidth: '75%',
                    background: msg.role === 'user' ? 'rgba(0,255,136,0.07)' : 'var(--bg2)',
                    border: `1px solid ${msg.role === 'user' ? 'var(--border-bright)' : 'var(--border)'}`,
                    padding: '10px 14px',
                    color: msg.role === 'user' ? 'var(--green)' : 'var(--text)',
                    fontSize: 13, lineHeight: 1.7,
                    whiteSpace: 'pre-wrap', wordBreak: 'break-word'
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <div style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1 }}>{activeAgent.name}</div>
                  <div style={{
                    background: 'var(--bg2)', border: '1px solid var(--border)',
                    padding: '10px 14px', color: 'var(--text-dim)', fontSize: 13
                  }}>
                    <span className="blink">█</span> PROCESSING...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{
              padding: '12px 20px', borderTop: '1px solid var(--border)',
              background: '#050505', display: 'flex', gap: 8, flexShrink: 0
            }}>
              <div style={{ fontSize: 13, color: 'var(--green)', paddingTop: 9, flexShrink: 0 }}>▶</div>
              <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
                placeholder={`ส่งคำสั่งถึง ${activeAgent.name}... (Enter เพื่อส่ง, Shift+Enter ขึ้นบรรทัดใหม่)`}
                rows={2}
                style={{
                  flex: 1, background: 'transparent', border: 'none',
                  color: 'var(--text)', fontSize: 13, resize: 'none', outline: 'none',
                  lineHeight: 1.5
                }} />
              <button onClick={sendMessage} disabled={loading || !input.trim()}
                style={{
                  background: 'transparent',
                  border: `1px solid ${loading || !input.trim() ? 'var(--border)' : 'var(--border-bright)'}`,
                  color: loading || !input.trim() ? 'var(--text-dim)' : 'var(--green)',
                  padding: '6px 16px', fontSize: 11, letterSpacing: 2,
                  textTransform: 'uppercase', alignSelf: 'flex-end',
                  transition: 'all 0.15s'
                }}>
                SEND ►
              </button>
            </div>
          </div>
        )}

        {/* EMPTY CHAT STATE */}
        {view === 'chat' && !activeAgent && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 16 }}>
            <div className="vt" style={{ fontSize: 40, color: 'var(--text-dim)', letterSpacing: 4 }}>NO AGENT DEPLOYED</div>
            <button onClick={() => setView('roster')} style={{
              background: 'transparent', border: '1px solid var(--border-bright)',
              color: 'var(--green)', padding: '8px 24px', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase'
            }}>► GO TO ROSTER</button>
          </div>
        )}
      </main>

      {/* TERMINAL STATUS BAR */}
      <footer style={{
        height: 30, background: '#030303', borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: 10,
        fontSize: 10, color: 'var(--text-dim)', letterSpacing: 1, flexShrink: 0
      }}>
        <div style={{ width: 6, height: 6, background: 'var(--green)', boxShadow: '0 0 4px var(--green)' }} />
        <span>{termLine}</span>
        {loading && <span style={{ color: 'var(--amber)' }}>| AGENT THINKING...</span>}
        <div className="blink" style={{ width: 7, height: 11, background: 'var(--green)', marginLeft: 4 }} />
      </footer>
    </div>
  )
}
