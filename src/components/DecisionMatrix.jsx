import { useState, useEffect } from 'react'

// ── Palette ──────────────────────────────────────────────────────────────────
const ACCENT_COLORS = [
  '#e8c97e', // gold
  '#7eb8e8', // blue
  '#6ed49a', // green
  '#c084fc', // purple
  '#f97316', // orange
  '#f472b6', // pink
]
const OPTION_BG = [
  'rgba(232,201,126,0.05)',
  'rgba(126,184,232,0.05)',
  'rgba(110,212,154,0.05)',
  'rgba(192,132,252,0.05)',
  'rgba(249,115,22,0.05)',
  'rgba(244,114,182,0.05)',
]

function accentFor(idx) { return ACCENT_COLORS[idx % ACCENT_COLORS.length] }
function bgFor(idx)     { return OPTION_BG[idx % OPTION_BG.length] }

// ── Helpers ───────────────────────────────────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2, 9) }

function buildScores(criteria, options, existing = {}) {
  const s = {}
  for (const c of criteria) {
    s[c.id] = {}
    for (const o of options) {
      s[c.id][o.id] = existing?.[c.id]?.[o.id] ?? 5
    }
  }
  return s
}

// ── Initial data ──────────────────────────────────────────────────────────────
const INIT_CRITERIA = [
  { id: uid(), icon: '⬜', label: 'Size & Layout',    description: 'Square footage, floor plan, storage',       weight: 40 },
  { id: uid(), icon: '✦',  label: 'Amenities',         description: 'Gym, pool, laundry, parking included',      weight: 35 },
  { id: uid(), icon: '◈',  label: 'Move-in Specials',  description: 'Free months, waived fees, discounts',       weight: 25 },
]
const INIT_OPTIONS = [
  { id: uid(), label: 'Option A' },
  { id: uid(), label: 'Option B' },
]

// ── Sub-components ────────────────────────────────────────────────────────────
function ScoreButton({ value, active, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 26, height: 26, borderRadius: 4,
        border: active ? `1.5px solid ${color}` : '1.5px solid #2e2e3a',
        background: active ? color : 'transparent',
        color: active ? '#0d0d14' : '#5a5a72',
        fontFamily: "'DM Mono', monospace",
        fontSize: 11, fontWeight: 600,
        cursor: 'pointer', transition: 'all 0.15s ease',
        flexShrink: 0,
      }}
    >
      {value}
    </button>
  )
}

function InlineEdit({ value, onCommit, style, placeholder }) {
  const [editing, setEditing] = useState(false)
  const [tmp, setTmp] = useState(value)

  const commit = () => {
    if (tmp.trim()) onCommit(tmp.trim())
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        value={tmp}
        onChange={e => setTmp(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === 'Enter') commit() }}
        autoFocus
        placeholder={placeholder}
        style={{
          background: 'transparent', border: 'none',
          borderBottom: '1px solid #e8c97e',
          color: '#f0eee6', outline: 'none', width: '100%',
          ...style,
        }}
      />
    )
  }

  return (
    <span
      onClick={() => { setTmp(value); setEditing(true) }}
      title="Click to edit"
      style={{ cursor: 'pointer', ...style }}
      className="dm-editable"
    >
      {value} <span style={{ opacity: 0.4, fontSize: '0.8em' }}>✎</span>
    </span>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function DecisionMatrix() {
  const [title, setTitle]     = useState('Decision Matrix')
  const [criteria, setCriteria] = useState(INIT_CRITERIA)
  const [options, setOptions]   = useState(INIT_OPTIONS)
  const [scores, setScores]     = useState(() => buildScores(INIT_CRITERIA, INIT_OPTIONS))

  // Inject fonts + global resets
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;600&family=Playfair+Display:wght@400;600;700&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { background: #0d0d14; }
      input[type=range] { height: 3px; }
      input[type=number]::-webkit-inner-spin-button,
      input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      input[type=number] { -moz-appearance: textfield; }
      .dm-editable:hover { opacity: 0.7; }
      .dm-score-row { transition: background 0.2s; }
      .dm-score-row:hover { background: rgba(232,201,126,0.03) !important; }
    `
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  // ── Derived ─────────────────────────────────────────────────────────────────
  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0)

  const weightedScores = options.map(o =>
    criteria.reduce((sum, c) => sum + (scores[c.id]?.[o.id] ?? 5) * c.weight / 100, 0)
  )
  const maxScore  = Math.max(...weightedScores, 0)
  const winnerIdx = weightedScores.indexOf(maxScore)

  // ── Score handlers ───────────────────────────────────────────────────────────
  const setScore = (cId, oId, val) =>
    setScores(prev => ({ ...prev, [cId]: { ...prev[cId], [oId]: val } }))

  // ── Criteria handlers ────────────────────────────────────────────────────────
  const updateCriterion = (id, patch) =>
    setCriteria(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c))

  const addCriterion = () => {
    if (criteria.length >= 7) return
    const c = { id: uid(), icon: '◆', label: 'New Criterion', description: 'Add a description', weight: 20 }
    setCriteria(prev => [...prev, c])
    setScores(prev => {
      const row = {}
      options.forEach(o => { row[o.id] = 5 })
      return { ...prev, [c.id]: row }
    })
  }

  const removeCriterion = (id) => {
    setCriteria(prev => prev.filter(c => c.id !== id))
    setScores(prev => { const n = { ...prev }; delete n[id]; return n })
  }

  // ── Option handlers ──────────────────────────────────────────────────────────
  const updateOption = (id, label) =>
    setOptions(prev => prev.map(o => o.id === id ? { ...o, label } : o))

  const addOption = () => {
    if (options.length >= 7) return
    const o = { id: uid(), label: `Option ${String.fromCharCode(65 + options.length)}` }
    setOptions(prev => [...prev, o])
    setScores(prev => {
      const n = { ...prev }
      criteria.forEach(c => { n[c.id] = { ...n[c.id], [o.id]: 5 } })
      return n
    })
  }

  const removeOption = (id) => {
    setOptions(prev => prev.filter(o => o.id !== id))
    setScores(prev => {
      const n = {}
      for (const cId of Object.keys(prev)) {
        const row = { ...prev[cId] }
        delete row[id]
        n[cId] = row
      }
      return n
    })
  }

  // ── Shared styles ────────────────────────────────────────────────────────────
  const card = {
    background: '#13131f', border: '1px solid #1e1e2e',
    borderRadius: 12, marginBottom: 20,
  }

  const labelMono = { fontFamily: "'DM Mono', monospace", letterSpacing: '0.04em' }

  const iconBtn = (danger = false) => ({
    background: 'transparent', border: 'none',
    color: danger ? '#e87e7e' : '#5a5a72',
    cursor: 'pointer', fontSize: 14, padding: '0 4px',
    fontFamily: "'DM Mono', monospace",
    transition: 'color 0.15s',
    lineHeight: 1,
  })

  const addBtn = {
    background: 'transparent',
    border: '1px dashed #2e2e3a',
    color: '#5a5a72', cursor: 'pointer',
    fontSize: 11, fontFamily: "'DM Mono', monospace",
    letterSpacing: '0.08em', padding: '6px 14px',
    borderRadius: 6, transition: 'all 0.15s',
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0d0d14', color: '#f0eee6',
      padding: '40px 20px', fontFamily: "'DM Mono', monospace",
      overflowX: 'auto',
    }}>
      <div style={{
        maxWidth: Math.max(760, 280 + options.length * 160),
        margin: '0 auto',
        transition: 'max-width 0.3s ease',
        width: '100%',
      }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.2em', color: '#5a5a72', marginBottom: 8, textTransform: 'uppercase' }}>
            Hampton Studios — Decision Suite
          </div>
          <InlineEdit
            value={title}
            onCommit={setTitle}
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 32, fontWeight: 700, lineHeight: 1.2, color: '#f0eee6',
              display: 'block', marginBottom: 6,
            }}
          />
          <p style={{ fontSize: 12, color: '#5a5a72', letterSpacing: '0.04em' }}>
            Score each option · adjust weights · find your winner
          </p>
        </div>

        {/* ── Weight Controls ──────────────────────────────────────────────── */}
        <div style={{ ...card, padding: '24px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontSize: 11, letterSpacing: '0.15em', color: '#8888a0', textTransform: 'uppercase' }}>
              Criteria Weights
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', ...labelMono,
              color: totalWeight === 100 ? '#6ed49a' : '#e87e7e',
            }}>
              {totalWeight}/100 {totalWeight !== 100 && '← adjust to reach 100'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {criteria.map(c => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {/* Icon */}
                <InlineEdit
                  value={c.icon}
                  onCommit={val => updateCriterion(c.id, { icon: val })}
                  style={{ fontSize: 14, width: 22, textAlign: 'center', flexShrink: 0 }}
                />
                {/* Label */}
                <span style={{ width: 130, fontSize: 12, color: '#8888a0', ...labelMono, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  <InlineEdit
                    value={c.label}
                    onCommit={val => updateCriterion(c.id, { label: val })}
                    style={{ fontSize: 12, color: '#8888a0', ...labelMono }}
                  />
                </span>
                {/* Slider */}
                <input
                  type="range" min={5} max={70} value={c.weight}
                  onChange={e => updateCriterion(c.id, { weight: Number(e.target.value) })}
                  style={{ flex: 1, accentColor: '#e8c97e', cursor: 'pointer' }}
                />
                {/* Percentage input */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                  <input
                    type="number"
                    min={5} max={70} value={c.weight}
                    onChange={e => {
                      const v = parseInt(e.target.value, 10)
                      if (!isNaN(v)) updateCriterion(c.id, { weight: Math.min(70, Math.max(5, v)) })
                    }}
                    style={{
                      width: 42, textAlign: 'right', fontSize: 13,
                      color: '#e8c97e', fontWeight: 600, ...labelMono,
                      background: 'transparent', border: '1px solid #2e2e3a',
                      borderRadius: 4, padding: '2px 4px', outline: 'none',
                    }}
                  />
                  <span style={{ fontSize: 13, color: '#e8c97e', fontWeight: 600, ...labelMono }}>%</span>
                </div>
                {/* Remove */}
                {criteria.length > 1 && (
                  <button onClick={() => removeCriterion(c.id)} style={iconBtn(true)} title="Remove criterion">×</button>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #1e1e2e' }}>
            {criteria.length < 7
              ? <button onClick={addCriterion} style={addBtn}>+ Add Criterion</button>
              : <span style={{ fontSize: 11, color: '#44445a', ...labelMono }}>Max 7 criteria reached</span>
            }
          </div>
        </div>

        {/* ── Score Matrix ─────────────────────────────────────────────────── */}
        <div style={{ ...card, overflow: 'hidden' }}>
          {/* Column headers */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `200px repeat(${options.length}, minmax(150px, 1fr)) 80px`,
            borderBottom: '1px solid #1e1e2e',
          }}>
            <div style={{ padding: '16px 20px', fontSize: 11, color: '#5a5a72', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Criterion
            </div>
            {options.map((o, i) => (
              <div key={o.id} style={{ padding: '16px 20px', borderLeft: '1px solid #1e1e2e', background: bgFor(i) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <InlineEdit
                    value={o.label}
                    onCommit={val => updateOption(o.id, val)}
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: 15, fontWeight: 600, color: accentFor(i), flex: 1,
                    }}
                  />
                  {options.length > 1 && (
                    <button onClick={() => removeOption(o.id)} style={iconBtn(true)} title="Remove option">×</button>
                  )}
                </div>
              </div>
            ))}
            <div style={{ padding: '14px 12px', borderLeft: '1px solid #1e1e2e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {options.length < 7
                ? <button onClick={addOption} style={{ ...addBtn, padding: '4px 10px', fontSize: 10 }}>+ Option</button>
                : <span style={{ fontSize: 9, color: '#44445a', textAlign: 'center', ...labelMono }}>Max 7</span>
              }
            </div>
          </div>

          {/* Score rows */}
          {criteria.map(c => (
            <div
              key={c.id}
              className="dm-score-row"
              style={{
                display: 'grid',
                gridTemplateColumns: `200px repeat(${options.length}, minmax(150px, 1fr)) 80px`,
                borderBottom: '1px solid #1e1e2e',
              }}
            >
              {/* Criterion cell */}
              <div style={{ padding: '18px 20px' }}>
                <div style={{ fontSize: 13, color: '#d0cecc', fontFamily: "'Playfair Display', serif", marginBottom: 3 }}>
                  {c.icon}{' '}
                  <InlineEdit
                    value={c.label}
                    onCommit={val => updateCriterion(c.id, { label: val })}
                    style={{ fontFamily: "'Playfair Display', serif", fontSize: 13, color: '#d0cecc' }}
                  />
                </div>
                <div style={{ fontSize: 10, color: '#44445a', lineHeight: 1.4 }}>
                  <InlineEdit
                    value={c.description}
                    onCommit={val => updateCriterion(c.id, { description: val })}
                    style={{ fontSize: 10, color: '#44445a', ...labelMono }}
                    placeholder="Add description…"
                  />
                </div>
                <div style={{ fontSize: 10, color: '#5a5a72', marginTop: 4 }}>weight: {c.weight}%</div>
              </div>

              {/* Score cells */}
              {options.map((o, i) => (
                <div key={o.id} style={{ padding: '18px 20px', borderLeft: '1px solid #1e1e2e', background: bgFor(i) }}>
                  <div style={{ fontSize: 10, color: '#5a5a72', marginBottom: 8, letterSpacing: '0.04em' }}>
                    score: <span style={{ color: accentFor(i), fontWeight: 600 }}>{scores[c.id]?.[o.id] ?? 5}</span>/10
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    {[1,2,3,4,5,6,7,8,9,10].map(v => (
                      <ScoreButton
                        key={v} value={v}
                        active={scores[c.id]?.[o.id] === v}
                        color={accentFor(i)}
                        onClick={() => setScore(c.id, o.id, v)}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {/* Empty action column */}
              <div style={{ borderLeft: '1px solid #1e1e2e' }} />
            </div>
          ))}
        </div>

        {/* ── Results ──────────────────────────────────────────────────────── */}
        <div style={{ ...card, padding: '24px 28px', marginBottom: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.15em', color: '#8888a0', textTransform: 'uppercase', marginBottom: 20 }}>
            Weighted Results
          </div>

          {/* Score cards */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            {options.map((o, i) => {
              const score   = weightedScores[i]
              const pct     = (score / 10) * 100
              const isWinner = i === winnerIdx && options.length > 1
              return (
                <div key={o.id} style={{
                  flex: '1 1 120px',
                  background: isWinner ? bgFor(i) : 'rgba(255,255,255,0.02)',
                  border: `1.5px solid ${isWinner ? accentFor(i) : '#1e1e2e'}`,
                  borderRadius: 10, padding: '20px',
                  transition: 'all 0.3s ease',
                }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 14, color: accentFor(i), marginBottom: 8, fontWeight: 600 }}>
                    {o.label}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#f0eee6', letterSpacing: '-0.02em', marginBottom: 8, ...labelMono }}>
                    {score.toFixed(2)}
                  </div>
                  <div style={{ height: 4, background: '#1e1e2e', borderRadius: 2, overflow: 'hidden', marginBottom: 10 }}>
                    <div style={{
                      height: '100%', width: `${pct}%`,
                      background: accentFor(i), borderRadius: 2,
                      transition: 'width 0.4s ease',
                    }} />
                  </div>
                  {isWinner && (
                    <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: accentFor(i), fontWeight: 600 }}>
                      ✦ Recommended
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Per-criterion breakdown */}
          <div style={{ borderTop: '1px solid #1e1e2e', paddingTop: 16 }}>
            <div style={{ fontSize: 11, color: '#5a5a72', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
              Breakdown
            </div>
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <span style={{ width: 140, fontSize: 10, color: '#3a3a52' }}>Criterion</span>
              {options.map((o, i) => (
                <span key={o.id} style={{ flex: 1, fontSize: 10, color: accentFor(i), textAlign: 'center', fontWeight: 600 }}>
                  {o.label}
                </span>
              ))}
            </div>
            {criteria.map(c => {
              const vals   = options.map(o => (scores[c.id]?.[o.id] ?? 5) * c.weight / 100)
              const rowMax = Math.max(...vals)
              return (
                <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <span style={{ width: 140, fontSize: 11, color: '#5a5a72', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.icon} {c.label}
                  </span>
                  {vals.map((v, i) => (
                    <span key={options[i].id} style={{
                      flex: 1, fontSize: 12, fontWeight: 600, textAlign: 'center',
                      color: v === rowMax ? accentFor(i) : '#3a3a52',
                      ...labelMono,
                    }}>
                      {v.toFixed(2)}
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
        </div>

        <div style={{ fontSize: 10, color: '#2e2e3a', textAlign: 'center', letterSpacing: '0.08em' }}>
          Click any name or description to edit · Adjust weights to reach 100
        </div>
      </div>
    </div>
  )
}
