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

// ── Themes ────────────────────────────────────────────────────────────────────
const DARK = {
  bg:                     '#0d0d14',
  cardBg:                 '#13131f',
  cardBorder:             '#1e1e2e',
  divider:                '#1e1e2e',
  btnBorder:              '#2e2e3a',
  textPrimary:            '#f0eee6',
  textSecondary:          '#8888a0',
  textMuted:              '#5a5a72',
  textFaint:              '#44445a',
  textCriterion:          '#d0cecc',
  textBreakdown:          '#3a3a52',
  footer:                 '#2e2e3a',
  weightColor:            '#e8c97e',
  barTrack:               '#1e1e2e',
  resultCardBg:           'rgba(255,255,255,0.02)',
  totalWt:                '#6ed49a',
  totalWtErr:             '#e87e7e',
  scoreBtnInactiveBorder: '#2e2e3a',
  scoreBtnInactiveColor:  '#5a5a72',
  scoreBtnActiveColor:    '#0d0d14',
  inlineEditInput:        '#f0eee6',
  inlineEditBorder:       '#e8c97e',
  rowHover:               'rgba(232,201,126,0.03)',
}

const LIGHT = {
  bg:                     '#faf9f7',
  cardBg:                 '#ffffff',
  cardBorder:             '#e8e6e1',
  divider:                '#e8e6e1',
  btnBorder:              '#d4d0d8',
  textPrimary:            '#1c1a16',
  textSecondary:          '#706e78',
  textMuted:              '#9090a0',
  textFaint:              '#b0adb8',
  textCriterion:          '#2a2826',
  textBreakdown:          '#d0ccd8',
  footer:                 '#b8b4c0',
  weightColor:            '#b8941e',
  barTrack:               '#e8e6e1',
  resultCardBg:           'rgba(0,0,0,0.015)',
  totalWt:                '#1a9e5a',
  totalWtErr:             '#c94040',
  scoreBtnInactiveBorder: '#d4d0d8',
  scoreBtnInactiveColor:  '#9090a0',
  scoreBtnActiveColor:    '#ffffff',
  inlineEditInput:        '#1c1a16',
  inlineEditBorder:       '#b8941e',
  rowHover:               'rgba(184,148,30,0.05)',
}

// ── Sub-components ────────────────────────────────────────────────────────────
function ScoreButton({ value, active, color, onClick, t }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 26, height: 26, borderRadius: 4,
        border: active ? `1.5px solid ${color}` : `1.5px solid ${t.scoreBtnInactiveBorder}`,
        background: active ? color : 'transparent',
        color: active ? t.scoreBtnActiveColor : t.scoreBtnInactiveColor,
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

function InlineEdit({ value, onCommit, style, placeholder, t }) {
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
          borderBottom: `1px solid ${t.inlineEditBorder}`,
          color: t.inlineEditInput, outline: 'none', width: '100%',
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
  const [darkMode, setDarkMode] = useState(true)
  const [title, setTitle]       = useState('Decision Matrix')
  const [criteria, setCriteria] = useState(INIT_CRITERIA)
  const [options, setOptions]   = useState(INIT_OPTIONS)
  const [scores, setScores]     = useState(() => buildScores(INIT_CRITERIA, INIT_OPTIONS))

  const t = darkMode ? DARK : LIGHT

  // Inject fonts + global resets
  useEffect(() => {
    const style = document.createElement('style')
    style.id = 'dm-global-style'
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  useEffect(() => {
    const style = document.getElementById('dm-global-style')
    if (style) {
      style.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;600&family=Playfair+Display:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${t.bg}; transition: background 0.3s ease; }
        input[type=range] { height: 3px; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        .dm-editable:hover { opacity: 0.7; }
        .dm-score-row { transition: background 0.2s; }
        .dm-score-row:hover { background: ${t.rowHover} !important; }
      `
    }
  }, [t])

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
    background: t.cardBg, border: `1px solid ${t.cardBorder}`,
    borderRadius: 12, marginBottom: 20,
    transition: 'background 0.3s ease, border-color 0.3s ease',
  }

  const labelMono = { fontFamily: "'DM Mono', monospace", letterSpacing: '0.04em' }

  const iconBtn = (danger = false) => ({
    background: 'transparent', border: 'none',
    color: danger ? '#e87e7e' : t.textMuted,
    cursor: 'pointer', fontSize: 14, padding: '0 4px',
    fontFamily: "'DM Mono', monospace",
    transition: 'color 0.15s',
    lineHeight: 1,
  })

  const addBtn = {
    background: 'transparent',
    border: `1px dashed ${t.btnBorder}`,
    color: t.textMuted, cursor: 'pointer',
    fontSize: 11, fontFamily: "'DM Mono', monospace",
    letterSpacing: '0.08em', padding: '6px 14px',
    borderRadius: 6, transition: 'all 0.15s',
  }

  return (
    <div style={{
      minHeight: '100vh', background: t.bg, color: t.textPrimary,
      padding: '40px 20px', fontFamily: "'DM Mono', monospace",
      overflowX: 'auto', transition: 'background 0.3s ease, color 0.3s ease',
    }}>
      <div style={{
        maxWidth: Math.max(760, 280 + options.length * 160),
        margin: '0 auto',
        transition: 'max-width 0.3s ease',
        width: '100%',
      }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div style={{ fontSize: 11, letterSpacing: '0.2em', color: t.textMuted, textTransform: 'uppercase' }}>
              Hampton Studios — Decision Suite
            </div>
            {/* Theme toggle */}
            <button
              onClick={() => setDarkMode(d => !d)}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{
                background: 'transparent',
                border: `1px solid ${t.btnBorder}`,
                borderRadius: 20,
                padding: '5px 14px',
                cursor: 'pointer',
                fontSize: 11,
                color: t.textMuted,
                fontFamily: "'DM Mono', monospace",
                letterSpacing: '0.08em',
                transition: 'all 0.2s ease',
                flexShrink: 0,
                marginLeft: 16,
              }}
            >
              {darkMode ? '☀ Light' : '☾ Dark'}
            </button>
          </div>
          <InlineEdit
            value={title}
            onCommit={setTitle}
            t={t}
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 32, fontWeight: 700, lineHeight: 1.2, color: t.textPrimary,
              display: 'block', marginBottom: 6,
            }}
          />
          <p style={{ fontSize: 12, color: t.textMuted, letterSpacing: '0.04em' }}>
            Score each option · adjust weights · find your winner
          </p>
        </div>

        {/* ── Weight Controls ──────────────────────────────────────────────── */}
        <div style={{ ...card, padding: '24px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontSize: 11, letterSpacing: '0.15em', color: t.textSecondary, textTransform: 'uppercase' }}>
              Criteria Weights
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', ...labelMono,
              color: totalWeight === 100 ? t.totalWt : t.totalWtErr,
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
                  t={t}
                  style={{ fontSize: 14, width: 22, textAlign: 'center', flexShrink: 0 }}
                />
                {/* Label */}
                <span style={{ width: 130, fontSize: 12, color: t.textSecondary, ...labelMono, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  <InlineEdit
                    value={c.label}
                    onCommit={val => updateCriterion(c.id, { label: val })}
                    t={t}
                    style={{ fontSize: 12, color: t.textSecondary, ...labelMono }}
                  />
                </span>
                {/* Slider */}
                <input
                  type="range" min={5} max={70} value={c.weight}
                  onChange={e => updateCriterion(c.id, { weight: Number(e.target.value) })}
                  style={{ flex: 1, accentColor: t.weightColor, cursor: 'pointer' }}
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
                      color: t.weightColor, fontWeight: 600, ...labelMono,
                      background: 'transparent', border: `1px solid ${t.btnBorder}`,
                      borderRadius: 4, padding: '2px 4px', outline: 'none',
                    }}
                  />
                  <span style={{ fontSize: 13, color: t.weightColor, fontWeight: 600, ...labelMono }}>%</span>
                </div>
                {/* Remove */}
                {criteria.length > 1 && (
                  <button onClick={() => removeCriterion(c.id)} style={iconBtn(true)} title="Remove criterion">×</button>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 18, paddingTop: 16, borderTop: `1px solid ${t.divider}` }}>
            {criteria.length < 7
              ? <button onClick={addCriterion} style={addBtn}>+ Add Criterion</button>
              : <span style={{ fontSize: 11, color: t.textFaint, ...labelMono }}>Max 7 criteria reached</span>
            }
          </div>
        </div>

        {/* ── Score Matrix ─────────────────────────────────────────────────── */}
        <div style={{ ...card, overflow: 'hidden' }}>
          {/* Column headers */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `200px repeat(${options.length}, minmax(150px, 1fr)) 80px`,
            borderBottom: `1px solid ${t.divider}`,
          }}>
            <div style={{ padding: '16px 20px', fontSize: 11, color: t.textMuted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Criterion
            </div>
            {options.map((o, i) => (
              <div key={o.id} style={{ padding: '16px 20px', borderLeft: `1px solid ${t.divider}`, background: bgFor(i) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <InlineEdit
                    value={o.label}
                    onCommit={val => updateOption(o.id, val)}
                    t={t}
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
            <div style={{ padding: '14px 12px', borderLeft: `1px solid ${t.divider}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {options.length < 7
                ? <button onClick={addOption} style={{ ...addBtn, padding: '4px 10px', fontSize: 10 }}>+ Option</button>
                : <span style={{ fontSize: 9, color: t.textFaint, textAlign: 'center', ...labelMono }}>Max 7</span>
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
                borderBottom: `1px solid ${t.divider}`,
              }}
            >
              {/* Criterion cell */}
              <div style={{ padding: '18px 20px' }}>
                <div style={{ fontSize: 13, color: t.textCriterion, fontFamily: "'Playfair Display', serif", marginBottom: 3 }}>
                  {c.icon}{' '}
                  <InlineEdit
                    value={c.label}
                    onCommit={val => updateCriterion(c.id, { label: val })}
                    t={t}
                    style={{ fontFamily: "'Playfair Display', serif", fontSize: 13, color: t.textCriterion }}
                  />
                </div>
                <div style={{ fontSize: 10, color: t.textFaint, lineHeight: 1.4 }}>
                  <InlineEdit
                    value={c.description}
                    onCommit={val => updateCriterion(c.id, { description: val })}
                    t={t}
                    style={{ fontSize: 10, color: t.textFaint, ...labelMono }}
                    placeholder="Add description…"
                  />
                </div>
                <div style={{ fontSize: 10, color: t.textMuted, marginTop: 4 }}>weight: {c.weight}%</div>
              </div>

              {/* Score cells */}
              {options.map((o, i) => (
                <div key={o.id} style={{ padding: '18px 20px', borderLeft: `1px solid ${t.divider}`, background: bgFor(i) }}>
                  <div style={{ fontSize: 10, color: t.textMuted, marginBottom: 8, letterSpacing: '0.04em' }}>
                    score: <span style={{ color: accentFor(i), fontWeight: 600 }}>{scores[c.id]?.[o.id] ?? 5}</span>/10
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    {[1,2,3,4,5,6,7,8,9,10].map(v => (
                      <ScoreButton
                        key={v} value={v}
                        active={scores[c.id]?.[o.id] === v}
                        color={accentFor(i)}
                        onClick={() => setScore(c.id, o.id, v)}
                        t={t}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {/* Empty action column */}
              <div style={{ borderLeft: `1px solid ${t.divider}` }} />
            </div>
          ))}
        </div>

        {/* ── Results ──────────────────────────────────────────────────────── */}
        <div style={{ ...card, padding: '24px 28px', marginBottom: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.15em', color: t.textSecondary, textTransform: 'uppercase', marginBottom: 20 }}>
            Weighted Results
          </div>

          {/* Score cards */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            {options.map((o, i) => {
              const score    = weightedScores[i]
              const pct      = (score / 10) * 100
              const isWinner = i === winnerIdx && options.length > 1
              return (
                <div key={o.id} style={{
                  flex: '1 1 120px',
                  background: isWinner ? bgFor(i) : t.resultCardBg,
                  border: `1.5px solid ${isWinner ? accentFor(i) : t.cardBorder}`,
                  borderRadius: 10, padding: '20px',
                  transition: 'all 0.3s ease',
                }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 14, color: accentFor(i), marginBottom: 8, fontWeight: 600 }}>
                    {o.label}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: t.textPrimary, letterSpacing: '-0.02em', marginBottom: 8, ...labelMono }}>
                    {score.toFixed(2)}
                  </div>
                  <div style={{ height: 4, background: t.barTrack, borderRadius: 2, overflow: 'hidden', marginBottom: 10 }}>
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
          <div style={{ borderTop: `1px solid ${t.divider}`, paddingTop: 16 }}>
            <div style={{ fontSize: 11, color: t.textMuted, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
              Breakdown
            </div>
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <span style={{ width: 140, fontSize: 10, color: t.textBreakdown }}>Criterion</span>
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
                  <span style={{ width: 140, fontSize: 11, color: t.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.icon} {c.label}
                  </span>
                  {vals.map((v, i) => (
                    <span key={options[i].id} style={{
                      flex: 1, fontSize: 12, fontWeight: 600, textAlign: 'center',
                      color: v === rowMax ? accentFor(i) : t.textBreakdown,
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

        <div style={{ fontSize: 10, color: t.footer, textAlign: 'center', letterSpacing: '0.08em' }}>
          Click any name or description to edit · Adjust weights to reach 100
        </div>
      </div>
    </div>
  )
}
