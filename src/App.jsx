import { useState, useRef, useEffect, useCallback } from 'react'
import './App.css'
import {
  VENDORS, BOM, VENDOR_QUOTES, COMPARISON, LABOUR_OPS, COST_BASE,
  DEMO_JOB, STEPS, DEFAULT_VENDOR_MAP
} from './data/demo.js'

/* ─── Utility Components ─────────────────────────────────────── */
function Toast({ toasts }) {
  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>{t.msg}</div>
      ))}
    </div>
  )
}

function ScoreBar({ score, color }) {
  return (
    <div className="sbar">
      <div className="sbar-fill" style={{ width: `${score}%`, background: color }} />
      <span className="sbar-label">{score}</span>
    </div>
  )
}

function Tag({ label, color }) {
  return <span className="tag" style={{ background: color + '22', color, borderColor: color + '55' }}>{label}</span>
}

function StatusBadge({ status }) {
  const map = { done: ['✓', '#10B981'], active: ['●', '#0ABFCC'], appr: ['⏳', '#F59E0B'], locked: ['○', '#4B5563'] }
  const [icon, color] = map[status] || map.locked
  return <span style={{ color, fontWeight: 700, fontSize: 13 }}>{icon}</span>
}

/* ─── Step 1: Enquiry Intake ─────────────────────────────────── */
function Step1() {
  const j = DEMO_JOB
  return (
    <div>
      <div className="card">
        <div className="ctitle">📩 RFQ Email Received — Parsed by Agent</div>
        <div className="field-row">
          <div className="field"><div className="flabel">Customer</div><div className="fval">{j.customer}</div></div>
          <div className="field"><div className="flabel">Contact</div><div className="fval">{j.contact} · {j.email}</div></div>
        </div>
        <div className="field-row">
          <div className="field"><div className="flabel">Project</div><div className="fval">{j.project}</div></div>
          <div className="field"><div className="flabel">FG Part No.</div><div className="fval mono">{j.fgPart} Rev {j.revision}</div></div>
        </div>
        <div className="field-row">
          <div className="field"><div className="flabel">Lot Qty</div><div className="fval">{j.lotQty.toLocaleString()} pcs</div></div>
          <div className="field"><div className="flabel">Annual Qty</div><div className="fval">{j.annualQty.toLocaleString()} pcs/yr</div></div>
          <div className="field"><div className="flabel">Required Date</div><div className="fval">{j.reqDate}</div></div>
          <div className="field"><div className="flabel">Incoterm</div><div className="fval">{j.incoterm}</div></div>
        </div>
      </div>
      <div className="card">
        <div className="ctitle">📎 Document Checklist</div>
        <table className="tbl">
          <thead><tr><th>Document</th><th>Status</th><th>Note</th></tr></thead>
          <tbody>
            <tr><td>Engineering BOM</td><td><span className="pill green">✓ Received</span></td><td>9 line items parsed</td></tr>
            <tr><td>Assembly Drawing</td><td><span className="pill red">✗ Missing</span></td><td>Requested from customer</td></tr>
            <tr><td>RoHS Declaration</td><td><span className="pill red">✗ Missing</span></td><td>Required for compliance</td></tr>
            <tr><td>Packaging Spec</td><td><span className="pill amber">⚠ Assumed</span></td><td>Standard poly-bag applied</td></tr>
          </tbody>
        </table>
        <div className="info-box">Agent sent an automated email to <strong>{j.email}</strong> requesting the missing drawing and RoHS declaration. Follow-up scheduled in 48 hours.</div>
      </div>
    </div>
  )
}

/* ─── Step 2: BOM Parsing ────────────────────────────────────── */
function Step2() {
  return (
    <div>
      <div className="card">
        <div className="ctitle">📐 Engineering BOM — Parsed & Classified</div>
        <table className="tbl">
          <thead><tr><th>Part Code</th><th>Description</th><th>UOM</th><th>Qty/Set</th><th>Category</th><th>Sole Source</th></tr></thead>
          <tbody>
            {BOM.map(b => (
              <tr key={b.code}>
                <td className="mono">{b.code}</td>
                <td>{b.desc}</td>
                <td>{b.uom}</td>
                <td className="num">{b.qtySet}</td>
                <td><Tag label={b.cat} color={b.cat==='Wire'?'#0ABFCC':b.cat==='Terminal'?'#8B5CF6':b.cat==='Connector'?'#0891B2':b.cat==='HST'?'#10B981':'#F59E0B'} /></td>
                <td>{b.sole ? <span className="pill amber">Sole Source</span> : <span className="pill green">Competitive</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <div className="ctitle">📊 BOM Summary</div>
        <div className="stat-row">
          <div className="stat"><div className="sval">9</div><div className="slab">Line Items</div></div>
          <div className="stat"><div className="sval">5</div><div className="slab">Categories</div></div>
          <div className="stat"><div className="sval">2</div><div className="slab">Sole Source</div></div>
          <div className="stat"><div className="sval">7</div><div className="slab">Competitive</div></div>
        </div>
      </div>
    </div>
  )
}

/* ─── Step 3: Vendor Mapping (Interactive + Approval) ───────── */
function Step3({ onApprove, approved, vendorMap, setVendorMap }) {
  const [addTarget, setAddTarget] = useState(null)   // which commodity is showing add-dropdown
  const [newVendorKey, setNewVendorKey] = useState('')
  const commodities = Object.keys(vendorMap)

  const catColor = { Wire:'#0ABFCC', Terminal:'#8B5CF6', Connector:'#0891B2', HST:'#10B981', Solder:'#F59E0B' }

  const removeVendor = (cat, vKey) => {
    setVendorMap(prev => ({ ...prev, [cat]: prev[cat].filter(v => v !== vKey) }))
  }

  const addVendor = (cat) => {
    if (!newVendorKey || vendorMap[cat].includes(newVendorKey)) { setAddTarget(null); return }
    setVendorMap(prev => ({ ...prev, [cat]: [...prev[cat], newVendorKey] }))
    setNewVendorKey('')
    setAddTarget(null)
  }

  const totalVendors = new Set(Object.values(vendorMap).flat()).size
  const totalMappings = Object.values(vendorMap).reduce((a, v) => a + v.length, 0)

  return (
    <div>
      <div className="card">
        <div className="ctitle">🗺 Commodity → Vendor Mapping — Review & Edit</div>
        <div className="info-box" style={{ marginTop: 0, marginBottom: 14 }}>
          Agent auto-suggested vendors based on commodity expertise and past performance. Review each category, remove unsuitable vendors, or add new ones before approving to send RFQs.
        </div>

        <table className="tbl">
          <thead>
            <tr>
              <th style={{ width: 110 }}>Category</th>
              <th>BOM Lines</th>
              <th>Mapped Vendors</th>
              <th style={{ width: 100 }}>Add Vendor</th>
            </tr>
          </thead>
          <tbody>
            {commodities.map(cat => {
              const lines = BOM.filter(b => b.cat === cat)
              const isSole = lines.every(b => b.sole)
              return (
                <tr key={cat}>
                  <td>
                    <Tag label={cat} color={catColor[cat] || '#6B7280'} />
                    {isSole && <div style={{ fontSize: 9, color: '#F59E0B', marginTop: 3 }}>sole source</div>}
                  </td>
                  <td style={{ fontSize: 11 }}>
                    {lines.map(l => <div key={l.code} className="mono" style={{ color: '#6B7280' }}>{l.code}</div>)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {vendorMap[cat].length === 0 && (
                        <span style={{ color: '#EF4444', fontSize: 11, fontWeight: 600 }}>⚠ No vendor assigned</span>
                      )}
                      {vendorMap[cat].map(vKey => {
                        const v = VENDORS[vKey]
                        if (!v) return null
                        return (
                          <div key={vKey} className="vendor-chip" style={{ borderColor: v.color }}>
                            <span style={{ color: v.color, fontWeight: 700 }}>{v.name.split(' ')[0]}</span>
                            <span className="vendor-chip-sub">{v.lt} · {v.currency}</span>
                            {!isSole && (
                              <button
                                className="chip-remove"
                                onClick={() => removeVendor(cat, vKey)}
                                title={`Remove ${v.name}`}
                              >×</button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </td>
                  <td>
                    {!isSole && (
                      addTarget === cat ? (
                        <div className="add-vendor-inline">
                          <select
                            value={newVendorKey}
                            onChange={e => setNewVendorKey(e.target.value)}
                            className="vendor-select"
                          >
                            <option value="">Select…</option>
                            {Object.entries(VENDORS)
                              .filter(([k]) => !vendorMap[cat].includes(k))
                              .map(([k, v]) => (
                                <option key={k} value={k}>{v.name.split(' ')[0]}</option>
                              ))}
                          </select>
                          <button className="btn-add-ok" onClick={() => addVendor(cat)}>✓</button>
                          <button className="btn-add-cancel" onClick={() => { setAddTarget(null); setNewVendorKey('') }}>✕</button>
                        </div>
                      ) : (
                        <button className="btn-add-vendor" onClick={() => { setAddTarget(cat); setNewVendorKey('') }}>
                          + Add
                        </button>
                      )
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="ctitle">📊 Mapping Summary</div>
        <div className="stat-row">
          <div className="stat"><div className="sval">{commodities.length}</div><div className="slab">Categories</div></div>
          <div className="stat"><div className="sval">{totalVendors}</div><div className="slab">Unique Vendors</div></div>
          <div className="stat"><div className="sval">{totalMappings}</div><div className="slab">Total Mappings</div></div>
          <div className="stat">
            <div className="sval" style={{ color: Object.values(vendorMap).some(v => v.length === 0) ? '#EF4444' : '#10B981' }}>
              {Object.values(vendorMap).some(v => v.length === 0) ? '⚠' : '✓'}
            </div>
            <div className="slab">Coverage</div>
          </div>
        </div>
      </div>

      {/* Vendor Master Reference */}
      <div className="card">
        <div className="ctitle">🏭 Vendor Master — Reference</div>
        <table className="tbl">
          <thead>
            <tr><th>Vendor</th><th>Contact</th><th>Lead Time</th><th>Currency</th><th>Reliability</th><th>Commodities</th></tr>
          </thead>
          <tbody>
            {Object.entries(VENDORS).map(([key, v]) => (
              <tr key={key}>
                <td><strong style={{ color: v.color }}>{v.name}</strong></td>
                <td>{v.person}<br /><small style={{ color: '#9CA3AF' }}>{v.email}</small></td>
                <td>{v.lt}</td>
                <td>{v.currency}</td>
                <td><ScoreBar score={v.reliability} color={v.color} /></td>
                <td>{v.commodities.map(c => <Tag key={c} label={c} color={catColor[c]||'#6B7280'} />).reduce((a,b)=>[...a,' ',b],[])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!approved ? (
        <div className="gate">
          <div className="gate-icon">🗺</div>
          <div className="gate-title">Vendor Mapping Approval Required</div>
          <div className="gate-sub">Review the vendor assignments above. Add or remove vendors as needed, then approve to dispatch RFQ emails.</div>
          {Object.values(vendorMap).some(v => v.length === 0)
            ? <div style={{ color: '#EF4444', fontWeight: 700, marginBottom: 10, fontSize: 12 }}>⚠ One or more categories have no vendor assigned. Please assign a vendor before approving.</div>
            : null
          }
          <button
            className="btn-approve"
            onClick={onApprove}
            disabled={Object.values(vendorMap).some(v => v.length === 0)}
            style={Object.values(vendorMap).some(v => v.length === 0) ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
          >
            ✓ Approve Vendor List & Send RFQs
          </button>
        </div>
      ) : (
        <div className="gate gate-done">
          <div className="gate-icon">✅</div>
          <div className="gate-title">Vendor List Approved — Dispatching RFQ Emails...</div>
          <div className="gate-sub">{totalMappings} RFQ emails queued across {totalVendors} vendors.</div>
        </div>
      )}
    </div>
  )
}

/* ─── Step 4: RFQ Dispatch ───────────────────────────────────── */
function Step4({ vendorMap }) {
  const dispatched = Object.entries(vendorMap).flatMap(([cat, vKeys]) =>
    vKeys.map(vKey => ({
      vendor: VENDORS[vKey],
      cat,
      parts: BOM.filter(b => b.cat === cat).map(b => b.code).join(', '),
      time: '09:15 AM',
    }))
  ).filter(d => d.vendor)

  return (
    <div>
      <div className="card">
        <div className="ctitle">📧 Sample RFQ Email — Auto-Generated</div>
        <div className="email-preview">
          <div className="ep-row"><span className="ep-label">To:</span> rajesh@mithrael.com</div>
          <div className="ep-row"><span className="ep-label">Subject:</span> RFQ — Wire Harness Components | RFQ-2026-031 | Schneider Electric</div>
          <div className="ep-body">
            <p>Dear Rajesh Kumar,</p>
            <p>We are pleased to invite <strong>MITHRA ELECTRICAL</strong> to quote on the following components for our customer <em>Schneider Electric India Pvt. Ltd.</em></p>
            <table className="tbl" style={{ marginTop: 8 }}>
              <thead><tr><th>Part Code</th><th>Description</th><th>UOM</th><th>Qty (Lot)</th><th>Qty (Annual)</th></tr></thead>
              <tbody>
                <tr><td>W26R</td><td>Wire 26AWG Red 600V FR</td><td>MTR</td><td>22,500</td><td>225,000</td></tr>
                <tr><td>W26B</td><td>Wire 26AWG Black 600V FR</td><td>MTR</td><td>19,000</td><td>190,000</td></tr>
                <tr><td>W18GY</td><td>Wire 18AWG Green/Yellow 600V</td><td>MTR</td><td>11,000</td><td>110,000</td></tr>
              </tbody>
            </table>
            <p style={{ marginTop: 10 }}>Please provide unit pricing, lead time, and minimum order quantity. Deadline: <strong>28 Mar 2026 3:00 PM</strong>.</p>
            <p>Best regards,<br />Aaviza Procurement Agent<br /><em>Powered by Upcore Technologies</em></p>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="ctitle">📡 RFQ Dispatch Tracker</div>
        <table className="tbl">
          <thead><tr><th>Vendor</th><th>Category</th><th>Parts</th><th>Time Sent</th><th>Status</th></tr></thead>
          <tbody>
            {dispatched.map((d, i) => (
              <tr key={i}>
                <td><strong style={{ color: d.vendor.color }}>{d.vendor.name}</strong><br /><small>{d.vendor.person} · {d.vendor.email}</small></td>
                <td><Tag label={d.cat} color={'#0ABFCC'} /></td>
                <td className="mono" style={{ fontSize: 11 }}>{d.parts}</td>
                <td>{d.time}</td>
                <td><span className="pill green">✓ Sent</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="info-box">{dispatched.length} RFQ emails dispatched · 0 bounced · Auto-follow-up set for 2:00 PM if no reply</div>
      </div>
    </div>
  )
}

/* ─── Step 5: Quote Collection ───────────────────────────────── */
function Step5() {
  return (
    <div>
      <div className="card">
        <div className="ctitle">📥 Vendor Replies — Received & Parsed</div>
        <table className="tbl">
          <thead><tr><th>Vendor</th><th>Received</th><th>Parts Quoted</th><th>Status</th></tr></thead>
          <tbody>
            {Object.entries(VENDOR_QUOTES).map(([key, q]) => {
              const v = VENDORS[key]
              const parts = Object.keys(q).filter(k => k !== 'repliedAt' && k !== 'lt')
              return (
                <tr key={key}>
                  <td><strong style={{ color: v.color }}>{v.name}</strong></td>
                  <td>{q.repliedAt}</td>
                  <td className="mono" style={{ fontSize: 11 }}>{parts.join(', ')}</td>
                  <td><span className="pill green">✓ Parsed</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="card">
        <div className="ctitle">💬 Raw Email Extract — MITHRA ELECTRICAL</div>
        <div className="email-preview">
          <div className="ep-row"><span className="ep-label">From:</span> rajesh@mithrael.com</div>
          <div className="ep-row"><span className="ep-label">Received:</span> 10:38 AM · 28 Mar 2026</div>
          <div className="ep-body">
            <p>Hi Team, Please find our quotation below for RFQ-2026-031:</p>
            <table className="tbl" style={{ marginTop: 8 }}>
              <thead><tr><th>Part</th><th>Unit Price (INR)</th><th>Lead Time</th></tr></thead>
              <tbody>
                <tr><td>W26R — Wire 26AWG Red</td><td>₹ 48.50 / MTR</td><td>2 weeks</td></tr>
                <tr><td>W26B — Wire 26AWG Black</td><td>₹ 48.50 / MTR</td><td>2 weeks</td></tr>
                <tr><td>W18GY — Wire 18AWG Grn/Yel</td><td>₹ 72.00 / MTR</td><td>2 weeks</td></tr>
              </tbody>
            </table>
            <p style={{ marginTop: 8 }}>Prices valid for 30 days. Regards, Rajesh</p>
          </div>
        </div>
        <div className="info-box">Agent auto-extracted 3 line items, matched to BOM codes, and logged to comparison matrix.</div>
      </div>
    </div>
  )
}

/* ─── Step 6: Vendor Scoring ─────────────────────────────────── */
function Step6({ onApprove, approved }) {
  const [overrides, setOverrides] = useState({})
  const toggle = (code, vendor) => setOverrides(prev => ({ ...prev, [code]: prev[code] === vendor ? undefined : vendor }))
  const getSelected = (row) => overrides[row.code] || row.rec
  const vendorKeys = ['MITHRA', 'ANAND', 'PUNITH', 'WURTH', 'SRITEK']

  return (
    <div>
      <div className="card">
        <div className="ctitle">⚖️ Vendor Comparison Matrix — Click to Override</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl comparison-tbl">
            <thead>
              <tr>
                <th>Part</th>
                {vendorKeys.map(vk => <th key={vk} style={{ color: VENDORS[vk]?.color }}>{VENDORS[vk]?.name.split(' ')[0]}</th>)}
                <th>Score</th><th>Selected</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map(row => {
                const sel = getSelected(row)
                const isOverride = overrides[row.code] && overrides[row.code] !== row.rec
                return (
                  <tr key={row.code}>
                    <td>
                      <div className="mono" style={{ fontSize: 12 }}>{row.code}</div>
                      <div style={{ fontSize: 11, color: '#9CA3AF' }}>{row.desc}</div>
                      {row.sole && <span className="pill amber" style={{ fontSize: 10 }}>Sole</span>}
                    </td>
                    {vendorKeys.map(vk => {
                      const price = row[vk]
                      const isSelected = sel === vk
                      return (
                        <td key={vk}
                          className={`price-cell ${price ? (isSelected ? 'sel-cell' : 'avail-cell') : 'na-cell'}`}
                          onClick={() => price && !row.sole && toggle(row.code, vk)}
                        >
                          {price ? (
                            <>
                              <div style={{ fontWeight: 600 }}>₹{price}</div>
                              {row.scores?.[vk] && <ScoreBar score={row.scores[vk]} color={VENDORS[vk].color} />}
                              {row.rec === vk && <div style={{ fontSize: 9, color: '#10B981' }}>⭐ rec</div>}
                            </>
                          ) : '—'}
                        </td>
                      )
                    })}
                    <td className="num">{row.scores?.[sel] ? <ScoreBar score={row.scores[sel]} color={VENDORS[sel]?.color||'#10B981'} /> : '100'}</td>
                    <td>
                      <span style={{ color: VENDORS[sel]?.color||'#10B981', fontWeight: 700, fontSize: 12 }}>{VENDORS[sel]?.name.split(' ')[0]}</span>
                      {isOverride && <div style={{ fontSize: 10, color: '#F59E0B' }}>↑ Manual override</div>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="info-box">Scoring model: Price 40% · Lead Time 30% · Reliability 20% · Currency Risk 10%</div>
      </div>
      {!approved ? (
        <div className="gate">
          <div className="gate-icon">⚖️</div>
          <div className="gate-title">Human Approval Required</div>
          <div className="gate-sub">Review vendor selection above. Override any line item by clicking a price cell, then approve to proceed.</div>
          <button className="btn-approve" onClick={onApprove}>✓ Approve Vendor Selection</button>
        </div>
      ) : (
        <div className="gate gate-done">
          <div className="gate-icon">✅</div>
          <div className="gate-title">Vendor Selection Approved</div>
          <div className="gate-sub">Proceeding to Labour Calculation...</div>
        </div>
      )}
    </div>
  )
}

/* ─── Step 7: Labour Calc ────────────────────────────────────── */
function Step7() {
  const RATE = 150
  const totalMins = LABOUR_OPS.reduce((acc, op) => acc + op.cycles * op.cycleTime, 0)
  const totalHrs = totalMins / 60
  const totalCost = totalHrs * RATE
  return (
    <div>
      <div className="card">
        <div className="ctitle">🔧 Labour Operations — Auto-Assigned from BOM</div>
        <table className="tbl">
          <thead><tr><th>Operation</th><th>Cycles</th><th>Cycle Time (min)</th><th>Total Mins</th></tr></thead>
          <tbody>
            {LABOUR_OPS.map((op, i) => (
              <tr key={i}><td>{op.op}</td><td className="num">{op.cycles}</td><td className="num">{op.cycleTime.toFixed(2)}</td><td className="num">{(op.cycles*op.cycleTime).toFixed(2)}</td></tr>
            ))}
            <tr style={{ fontWeight:700, borderTop:'2px solid #1F2937' }}>
              <td colSpan={3}>TOTAL</td><td className="num">{totalMins.toFixed(2)} min</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="card">
        <div className="ctitle">💰 Labour Cost Summary</div>
        <div className="stat-row">
          <div className="stat"><div className="sval">{totalMins.toFixed(1)}</div><div className="slab">Total Minutes</div></div>
          <div className="stat"><div className="sval">{totalHrs.toFixed(3)}</div><div className="slab">Hours / Set</div></div>
          <div className="stat"><div className="sval">₹{RATE}</div><div className="slab">Rate / Hour</div></div>
          <div className="stat"><div className="sval" style={{ color:'#0ABFCC' }}>₹{totalCost.toFixed(2)}</div><div className="slab">Labour / Set</div></div>
        </div>
      </div>
    </div>
  )
}

/* ─── Step 8: Cost Rollup ────────────────────────────────────── */
function Step8({ onApprove, approved }) {
  const [margin, setMargin] = useState(11.5)
  const cb = COST_BASE
  const totalCost = cb.material + cb.labour + cb.packing + cb.scrap + cb.freight + cb.engOH + cb.inventory
  const sellingPrice = totalCost / (1 - margin / 100)
  const usd = sellingPrice / 83.2
  return (
    <div>
      <div className="card">
        <div className="ctitle">🧮 Cost Rollup Summary</div>
        <table className="tbl">
          <thead><tr><th>Cost Element</th><th>Basis</th><th>Amount (₹)</th></tr></thead>
          <tbody>
            <tr><td>Material Cost</td><td>BOM × best vendor prices</td><td className="num">₹{cb.material.toFixed(2)}</td></tr>
            <tr><td>Labour Cost</td><td>11 ops × cycle times</td><td className="num">₹{cb.labour.toFixed(2)}</td></tr>
            <tr><td>Packing</td><td>Standard poly-bag</td><td className="num">₹{cb.packing.toFixed(2)}</td></tr>
            <tr><td>Scrap Allowance</td><td>2% of material</td><td className="num">₹{cb.scrap.toFixed(2)}</td></tr>
            <tr><td>Freight</td><td>4.76% of material</td><td className="num">₹{cb.freight.toFixed(2)}</td></tr>
            <tr><td>Engineering OH</td><td>Fixed</td><td className="num">₹{cb.engOH.toFixed(2)}</td></tr>
            <tr><td>Inventory OH</td><td>2% of material</td><td className="num">₹{cb.inventory.toFixed(2)}</td></tr>
            <tr style={{ fontWeight:700, background:'#111827' }}>
              <td colSpan={2}>TOTAL COST / SET</td><td className="num">₹{totalCost.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="card">
        <div className="ctitle">📊 Margin & Selling Price</div>
        <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16 }}>
          <label style={{ color:'#9CA3AF', fontSize:13 }}>Gross Margin</label>
          <input type="range" min={8} max={25} step={0.5} value={margin} onChange={e => setMargin(parseFloat(e.target.value))} style={{ flex:1, accentColor:'#0ABFCC' }} />
          <span style={{ color:'#0ABFCC', fontWeight:700, minWidth:45 }}>{margin.toFixed(1)}%</span>
        </div>
        <div className="stat-row">
          <div className="stat"><div className="sval">₹{totalCost.toFixed(2)}</div><div className="slab">Total Cost</div></div>
          <div className="stat"><div className="sval" style={{ color:'#0ABFCC' }}>₹{sellingPrice.toFixed(2)}</div><div className="slab">Selling Price</div></div>
          <div className="stat"><div className="sval">${usd.toFixed(2)}</div><div className="slab">USD Equiv.</div></div>
          <div className="stat"><div className="sval" style={{ color:'#10B981' }}>{margin.toFixed(1)}%</div><div className="slab">Gross Margin</div></div>
        </div>
      </div>
      {!approved ? (
        <div className="gate">
          <div className="gate-icon">🧮</div>
          <div className="gate-title">Final Price Approval Required</div>
          <div className="gate-sub">Adjust margin above if needed, then approve to generate the quote document.</div>
          <button className="btn-approve" onClick={onApprove}>✓ Approve Price & Generate Quote</button>
        </div>
      ) : (
        <div className="gate gate-done">
          <div className="gate-icon">✅</div>
          <div className="gate-title">Price Approved — Generating Quote Document...</div>
        </div>
      )}
    </div>
  )
}

/* ─── Step 9: Quote Output ───────────────────────────────────── */
function Step9() {
  const cb = COST_BASE
  const margin = 11.5
  const totalCost = cb.material + cb.labour + cb.packing + cb.scrap + cb.freight + cb.engOH + cb.inventory
  const sellingPrice = totalCost / (1 - margin / 100)
  const lotQty = DEMO_JOB.lotQty
  const lotTotal = sellingPrice * lotQty
  return (
    <div>
      <div className="card qdoc">
        <div className="qdoc-header">
          <div>
            <div className="qdoc-company">AAVIZA WIRE HARNESS</div>
            <div className="qdoc-tagline">Precision Cable Assemblies · Bangalore, Karnataka</div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ color:'#0ABFCC', fontWeight:700, fontSize:18 }}>QUOTATION</div>
            <div className="qdoc-refno">{DEMO_JOB.id}</div>
            <div style={{ fontSize:12, color:'#9CA3AF' }}>Date: {DEMO_JOB.rfqDate}</div>
          </div>
        </div>
        <div className="qdoc-bill">
          <div>
            <div style={{ color:'#9CA3AF', fontSize:11, marginBottom:4 }}>BILL TO</div>
            <div style={{ fontWeight:700 }}>{DEMO_JOB.customer}</div>
            <div style={{ fontSize:13 }}>Attn: {DEMO_JOB.contact}</div>
            <div style={{ fontSize:12, color:'#9CA3AF' }}>{DEMO_JOB.email}</div>
          </div>
          <div>
            <div style={{ color:'#9CA3AF', fontSize:11, marginBottom:4 }}>DETAILS</div>
            <div style={{ fontSize:13 }}>Project: {DEMO_JOB.project}</div>
            <div style={{ fontSize:13 }}>FG Part: <span className="mono">{DEMO_JOB.fgPart}</span></div>
            <div style={{ fontSize:13 }}>Incoterm: {DEMO_JOB.incoterm}</div>
          </div>
        </div>
        <table className="tbl" style={{ marginTop:16 }}>
          <thead><tr><th>#</th><th>Description</th><th>UOM</th><th>Qty</th><th>Unit Price</th><th>Amount</th></tr></thead>
          <tbody>
            <tr>
              <td>1</td>
              <td><strong>Control Panel Cable Assembly</strong><br /><small style={{ color:'#9CA3AF' }}>Part: {DEMO_JOB.fgPart} Rev A · Schneider Electric Bangalore Plant</small></td>
              <td>SET</td>
              <td className="num">{lotQty.toLocaleString()}</td>
              <td className="num">₹{sellingPrice.toFixed(2)}</td>
              <td className="num">₹{lotTotal.toLocaleString('en-IN',{maximumFractionDigits:0})}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr><td colSpan={5} style={{ textAlign:'right', fontWeight:700 }}>TOTAL</td><td className="num" style={{ fontWeight:700, color:'#0ABFCC' }}>₹{lotTotal.toLocaleString('en-IN',{maximumFractionDigits:0})}</td></tr>
          </tfoot>
        </table>
        <div className="qdoc-terms">
          <div><strong>Validity:</strong> 30 days from quotation date</div>
          <div><strong>Lead Time:</strong> 3 weeks from PO receipt</div>
          <div><strong>Payment:</strong> 50% advance, 50% on delivery</div>
          <div><strong>Incoterm:</strong> {DEMO_JOB.incoterm}</div>
        </div>
      </div>
      <div className="card">
        <div className="ctitle">✉️ Email Draft — Ready to Send</div>
        <div className="email-preview">
          <div className="ep-row"><span className="ep-label">To:</span> {DEMO_JOB.email}</div>
          <div className="ep-row"><span className="ep-label">CC:</span> accounts@aaviza.in</div>
          <div className="ep-row"><span className="ep-label">Subject:</span> Quotation {DEMO_JOB.id} — {DEMO_JOB.fgPart} | {DEMO_JOB.customer}</div>
          <div className="ep-body">
            <p>Dear {DEMO_JOB.contact},</p>
            <p>Thank you for your inquiry. Please find our quotation for the <em>Control Panel Cable Assembly</em> for the Bangalore Plant Upgrade project.</p>
            <p><strong>Unit Price:</strong> ₹{sellingPrice.toFixed(2)} per set<br />
            <strong>Lot Quantity:</strong> {lotQty.toLocaleString()} sets<br />
            <strong>Total Value:</strong> ₹{lotTotal.toLocaleString('en-IN',{maximumFractionDigits:0})}<br />
            <strong>Validity:</strong> 30 days · <strong>Lead Time:</strong> 3 weeks from PO</p>
            <p>Kindly review the attached quotation document. We look forward to your confirmation.</p>
            <p>Best regards,<br />Aaviza Wire Harness Team</p>
          </div>
        </div>
        <div style={{ display:'flex', gap:10, marginTop:12 }}>
          <button className="btn-secondary">📋 Copy Email</button>
          <button className="btn-secondary">📄 Download PDF</button>
          <button className="btn-approve" style={{ flex:1 }}>📤 Send to {DEMO_JOB.customer}</button>
        </div>
      </div>
    </div>
  )
}

/* ─── Main App ───────────────────────────────────────────────── */
const INIT_STATUS = { 1:'active', 2:'locked', 3:'locked', 4:'locked', 5:'locked', 6:'locked', 7:'locked', 8:'locked', 9:'locked' }

export default function App() {
  const [current, setCurrent] = useState(1)
  const [statuses, setStatuses] = useState(INIT_STATUS)
  const [approvals, setApprovals] = useState({ 3: false, 6: false, 8: false })
  const [vendorMap, setVendorMap] = useState({ ...DEFAULT_VENDOR_MAP })
  const [toasts, setToasts] = useState([])
  const [demoRunning, setDemoRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const elapsedRef = useRef(null)
  const scheduleRef = useRef([])

  const addToast = useCallback((msg, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, msg, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  const advanceTo = useCallback((step) => {
    setStatuses(prev => {
      const next = { ...prev }
      for (let i = 1; i < step; i++) next[i] = 'done'
      next[step] = 'active'
      return next
    })
    setCurrent(step)
  }, [])

  const approve = useCallback((gate) => {
    setApprovals(prev => ({ ...prev, [gate]: true }))
    const msgs = {
      3: '✓ Vendor list approved — dispatching RFQs',
      6: '✓ Vendor selection approved',
      8: '✓ Price approved — generating quote',
    }
    addToast(msgs[gate] || '✓ Approved', 'success')
  }, [addToast])

  // Auto-advance after each approval when demo is running
  useEffect(() => {
    if (!demoRunning || !approvals[3]) return
    const t1 = setTimeout(() => advanceTo(4), 600)
    const t2 = setTimeout(() => advanceTo(5), 2000)
    const t3 = setTimeout(() => advanceTo(6), 3600)
    const t4 = setTimeout(() => {
      setStatuses(prev => ({ ...prev, 6: 'appr' }))
      addToast('⏳ Awaiting vendor selection approval...', 'warn')
    }, 3600)
    return () => [t1,t2,t3,t4].forEach(clearTimeout)
  }, [approvals[3]])

  useEffect(() => {
    if (!demoRunning || !approvals[6]) return
    const t1 = setTimeout(() => advanceTo(7), 600)
    const t2 = setTimeout(() => advanceTo(8), 1800)
    const t3 = setTimeout(() => {
      setStatuses(prev => ({ ...prev, 8: 'appr' }))
      addToast('⏳ Awaiting final price approval...', 'warn')
    }, 1800)
    return () => [t1,t2,t3].forEach(clearTimeout)
  }, [approvals[6]])

  useEffect(() => {
    if (!demoRunning || !approvals[8]) return
    const t = setTimeout(() => {
      advanceTo(9)
      setTimeout(() => { setDemoRunning(false); addToast('🎉 Quote generated successfully!', 'success') }, 800)
    }, 600)
    return () => clearTimeout(t)
  }, [approvals[8]])

  const runDemo = useCallback(() => {
    setDemoRunning(true)
    setApprovals({ 3: false, 6: false, 8: false })
    setVendorMap({ ...DEFAULT_VENDOR_MAP })
    setElapsed(0)
    advanceTo(1)
    addToast('▶ Demo started — auto-playing...', 'info')
    // Advance steps 1→2→3 automatically, then pause for Step 3 approval
    const t1 = setTimeout(() => advanceTo(2), 1200)
    const t2 = setTimeout(() => {
      advanceTo(3)
      setStatuses(prev => ({ ...prev, 3: 'appr' }))
      addToast('⏳ Awaiting vendor list approval...', 'warn')
    }, 2800)
    scheduleRef.current = [t1, t2]
  }, [advanceTo, addToast])

  const resetDemo = () => {
    scheduleRef.current.forEach(clearTimeout)
    setStatuses(INIT_STATUS)
    setCurrent(1)
    setApprovals({ 3: false, 6: false, 8: false })
    setVendorMap({ ...DEFAULT_VENDOR_MAP })
    setDemoRunning(false)
    setElapsed(0)
    clearInterval(elapsedRef.current)
    addToast('↺ Demo reset', 'info')
  }

  useEffect(() => {
    if (demoRunning) {
      elapsedRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    } else {
      clearInterval(elapsedRef.current)
    }
    return () => clearInterval(elapsedRef.current)
  }, [demoRunning])

  const clickStep = (id) => { if (statuses[id] !== 'locked') setCurrent(id) }
  const fmt = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
  const totalDone = Object.values(statuses).filter(s => s === 'done').length
  const progress = Math.round((totalDone / 9) * 100)

  const renderStep = () => {
    switch (current) {
      case 1: return <Step1 />
      case 2: return <Step2 />
      case 3: return <Step3 onApprove={() => approve(3)} approved={approvals[3]} vendorMap={vendorMap} setVendorMap={setVendorMap} />
      case 4: return <Step4 vendorMap={vendorMap} />
      case 5: return <Step5 />
      case 6: return <Step6 onApprove={() => approve(6)} approved={approvals[6]} />
      case 7: return <Step7 />
      case 8: return <Step8 onApprove={() => approve(8)} approved={approvals[8]} />
      case 9: return <Step9 />
      default: return null
    }
  }

  return (
    <div className="shell">
      <Toast toasts={toasts} />
      {/* Header */}
      <header className="hdr">
        <div className="hdr-left">
          <div className="logo-mark">A</div>
          <div>
            <div className="hdr-title">Aaviza Quote Agent</div>
            <div className="hdr-sub">AI-Powered Quotation Workflow</div>
          </div>
        </div>
        <div className="hdr-chips">
          <span className="chip chip-teal">{DEMO_JOB.id}</span>
          <span className="chip">{DEMO_JOB.customer.split(' ')[0]} {DEMO_JOB.customer.split(' ')[1]}</span>
          <span className="chip">{DEMO_JOB.fgPart}</span>
          <span className="chip">{DEMO_JOB.lotQty.toLocaleString()} pcs</span>
        </div>
        <div className="hdr-actions">
          {demoRunning && <span className="elapsed">{fmt(elapsed)}</span>}
          <div className="prog-wrap">
            <div className="prog-bar"><div className="prog-fill" style={{ width:`${progress}%` }} /></div>
            <span className="prog-label">{progress}%</span>
          </div>
          {!demoRunning
            ? <button className="btn-demo" onClick={runDemo}>▶ Run Demo</button>
            : <button className="btn-reset" onClick={resetDemo}>↺ Reset</button>}
        </div>
      </header>

      <div className="body-wrap">
        {/* Sidebar */}
        <nav className="sidebar">
          {STEPS.map(s => {
            const st = statuses[s.id]
            const isCurrent = current === s.id
            return (
              <div key={s.id} className={`sr ${st} ${isCurrent ? 'cur' : ''}`} onClick={() => clickStep(s.id)}>
                <div className="sc">{s.icon}</div>
                <div className="si">
                  <div className="sn">{s.name}</div>
                  <div className="ss">{s.sub}</div>
                </div>
                <div className="sbadge">
                  {s.approval && st !== 'done' && st !== 'locked' && <span className="appr-dot" />}
                  <StatusBadge status={st} />
                </div>
              </div>
            )
          })}
        </nav>

        {/* Main Panel */}
        <main className="main-panel">
          <div className="step-header">
            <div className="step-icon-lg">{STEPS[current-1].icon}</div>
            <div>
              <div className="step-name-lg">Step {current} — {STEPS[current-1].name}</div>
              <div className="step-sub-lg">{STEPS[current-1].sub}</div>
            </div>
            {STEPS[current-1].approval && <span className="appr-badge">Approval Gate</span>}
          </div>

          <div className="step-content">
            {statuses[current] === 'locked'
              ? <div className="locked-msg"><div style={{ fontSize:40, marginBottom:12 }}>🔒</div><div>This step is locked. Press <strong>Run Demo</strong> to auto-play, or complete previous steps first.</div></div>
              : renderStep()
            }
          </div>

          <div className="step-nav">
            {current > 1 && statuses[current-1] !== 'locked' && <button className="btn-nav" onClick={() => clickStep(current-1)}>← Back</button>}
            {current < 9 && statuses[current+1] !== 'locked' && <button className="btn-nav btn-nav-fwd" onClick={() => clickStep(current+1)}>Next →</button>}
          </div>
        </main>
      </div>
    </div>
  )
}
