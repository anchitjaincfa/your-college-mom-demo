import { useEffect, useMemo, useState } from 'react'
import {
  backupActivationScenario,
  blockedRequestScenario,
  decideAccess,
  SCENARIO_PROVIDER,
  SCENARIO_SPONSOR,
  SEED_PROVIDER_STATEMENTS,
  toSponsorProjection,
} from '../domain'
import type { PolicyRequest } from '../domain'

type Persona = 'student' | 'parent' | 'sponsor' | 'lead' | 'ops'
type Tab = 'overview' | 'requests' | 'privacy' | 'policy' | 'scenarios'

type DemoState = Readonly<{ persona: Persona; tab: Tab; task: string; policyIndex: number }>
const STORAGE_KEY = 'harbor-hall-demo:v1'
const BUILD_STAMP = 'remote-concept-v1'

const defaultState: DemoState = { persona: 'student', tab: 'overview', task: 'move-in', policyIndex: 0 }

const personas: ReadonlyArray<Readonly<{ id: Persona; label: string; kicker: string; title: string; copy: string }>> = [
  { id: 'student', label: 'Student', kicker: 'Student-owned relationship', title: 'Local support, on your terms.', copy: 'You choose what to request, what stays private, and when a sponsor needs to approve a cost.' },
  { id: 'parent', label: 'Parent', kicker: 'Your College Mom - parent view', title: 'Fund support without watching your student.', copy: 'You receive service delivery and spending information, not a window into private conversations or a location feed.' },
  { id: 'sponsor', label: 'Sponsor', kicker: 'Sponsor lens', title: 'Pay for coverage, not surveillance.', copy: 'This view proves provider readiness and operational performance without turning a student into a reporting surface.' },
  { id: 'lead', label: 'Care Lead', kicker: 'Care Lead workspace', title: 'One named relationship, backed by a backup.', copy: 'The queue shows policy-limited work, structured completion evidence, and a narrow handoff path instead of an open marketplace.' },
  { id: 'ops', label: 'Ops', kicker: 'Operations console', title: 'Policy first. Dispatch second.', copy: 'Ops coordinates coverage, credentials, service levels, and audit decisions. It does not manufacture visibility into a student.' },
]

const tabs: ReadonlyArray<Readonly<{ id: Tab; label: string }>> = [
  { id: 'overview', label: 'Overview' },
  { id: 'requests', label: 'Service catalog' },
  { id: 'privacy', label: 'Visibility' },
  { id: 'policy', label: 'Policy inspector' },
  { id: 'scenarios', label: 'Scenario lab' },
]

const tasks = Object.freeze([
  { id: 'move-in', title: 'Move-in companion', tier: 'T0 logistics', price: '$95 first hour', visibility: 'Full structured outcome', sla: 'Scheduled confirmation within 2 hours', note: 'Student chooses the appointment; sponsor can approve an over-cap amount.' },
  { id: 'errand', title: 'Errand and delivery', tier: 'T1 household', price: '$45 + goods', visibility: 'Category and amount band', sla: 'Member request acknowledged in the published window', note: 'The demonstration uses a fixed price book; there is no bidding or public rating flow.' },
  { id: 'gift', title: 'Care package', tier: 'T1 household', price: '$35 + goods', visibility: 'Delivery outcome only', sla: 'Scheduled delivery window', note: 'A standing surprise-delivery permission can be revoked by the student at any time.' },
  { id: 'sensitive', title: 'Private support request', tier: 'T3 sensitive', price: 'Pre-authorized allowance', visibility: 'Hidden from sponsor statement', sla: 'Provider review, not a promise of emergency response', note: 'Sensitive details and private threads do not become a condition of sponsor funding.' },
])

const policyOptions: ReadonlyArray<Readonly<{ label: string; request: PolicyRequest }>> = [
  { label: 'Sponsor attempts to read private content', request: blockedRequestScenario.request },
  { label: 'Provider reads assigned operational artifact', request: { actor: SCENARIO_PROVIDER, capability: 'read-content', resource: 'private-artifact' } },
  { label: 'Sponsor reads its aggregate report', request: { actor: SCENARIO_SPONSOR, capability: 'read-metadata', resource: 'sponsor-report' } },
  { label: 'Backup receives a minimal handoff', request: { actor: { role: 'handoff', actorId: 'handoff:backup-desk', serviceDesk: 'Harbor backup desk' }, capability: 'read-metadata', resource: 'handoff-brief' } },
]

function validPersona(value: unknown): value is Persona {
  return typeof value === 'string' && personas.some((persona) => persona.id === value)
}
function validTab(value: unknown): value is Tab {
  return typeof value === 'string' && tabs.some((tab) => tab.id === value)
}
function loadState(): DemoState {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<DemoState> | null
    if (saved && validPersona(saved.persona) && validTab(saved.tab) && typeof saved.task === 'string' && tasks.some((task) => task.id === saved.task) && typeof saved.policyIndex === 'number' && saved.policyIndex >= 0 && saved.policyIndex < policyOptions.length) {
      return { persona: saved.persona, tab: saved.tab, task: saved.task, policyIndex: saved.policyIndex }
    }
  } catch {
    // A stale or tampered demo state starts over rather than becoming a record.
  }
  return defaultState
}

function icon(label: string) {
  return <span aria-hidden="true" className="wb-icon">{label}</span>
}

export function OperationalWorkbench() {
  const [state, setState] = useState<DemoState>(loadState)
  const [announcement, setAnnouncement] = useState('Demo ready. All examples are simulated.')
  const person = personas.find((item) => item.id === state.persona) ?? personas[0]!
  const selectedTask = tasks.find((item) => item.id === state.task) ?? tasks[0]!
  const option = policyOptions[state.policyIndex] ?? policyOptions[0]!
  const decision = decideAccess(option.request)
  const sponsorProjection = useMemo(() => toSponsorProjection(SEED_PROVIDER_STATEMENTS, 'Illustrative academic month'), [])
  const set = (patch: Partial<DemoState>, message?: string) => {
    const next = { ...state, ...patch }
    setState(next)
    if (message) setAnnouncement(message)
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage can be blocked; the concept still works as an in-memory demonstration.
    }
  }, [state])

  const reset = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Resetting in-memory state is still safe when browser storage is unavailable.
    }
    setState(defaultState)
    setAnnouncement('Demo state reset. No account or request was created.')
  }

  return <div className="workbench">
    <a className="wb-skip" href="#demo-main">Skip to workspace</a>
    <header className="wb-header">
      <div className="wb-brand"><span className="wb-brand-mark" aria-hidden="true">H</span><span>Harbor &amp; Hall</span><b>CONCEPT DEMO</b></div>
      <div className="wb-status">{icon('demo')} Simulated data only <button type="button" onClick={reset}>Reset demo</button></div>
    </header>

    <aside className="wb-banner" aria-label="Demonstration limitation">
      <strong>Demonstration - simulated data, no real service.</strong>
      <span>This browser-only concept has no accounts, payments, messages, screening, credentials, dispatch, emergency response, or school connection.</span>
      <a href="#limitations">Limitations</a>
    </aside>

    <main id="demo-main" className="wb-main" tabIndex={-1}>
      <section className="wb-hero">
        <div>
          <p className="wb-kicker">{person.kicker} <span>SIMULATED</span></p>
          <h1>{person.title}</h1>
          <p>{person.copy}</p>
          <div className="wb-hero-actions">
            <button type="button" className="wb-primary" onClick={() => set({ tab: 'requests' }, 'Service catalog opened. This changes only local demo state.')}>Explore the price book</button>
            <button type="button" className="wb-secondary" onClick={() => set({ tab: 'policy' }, 'Policy inspector opened.')}>Inspect a rule</button>
          </div>
        </div>
        <div className="wb-trust-card">
          <p>What the sponsor can verify</p>
          <strong>{sponsorProjection.activeRouteCount} <small>illustrative active routes</small></strong>
          <ul>
            <li>Coverage and backup readiness</li>
            <li>Published price bands and allowances</li>
            <li>Provider-side service level status</li>
          </ul>
          <em>Never message content, live location, a class schedule, or a wellbeing score.</em>
        </div>
      </section>

      <section className="wb-personas" aria-label="View as simulated persona">
        <span>View as <b>simulated</b></span>
        <div>{personas.map((item) => <button key={item.id} type="button" className={item.id === state.persona ? 'is-current' : ''} aria-pressed={item.id === state.persona} onClick={() => set({ persona: item.id, tab: 'overview' }, item.label + ' lens selected.')}><span>{item.label}</span></button>)}</div>
      </section>

      <nav className="wb-tabs" aria-label="Demo workspace sections">
        {tabs.map((item) => <button key={item.id} type="button" className={item.id === state.tab ? 'is-current' : ''} aria-pressed={item.id === state.tab} onClick={() => set({ tab: item.id }, item.label + ' opened.')}>{item.label}</button>)}
      </nav>

      <div className="wb-live" aria-live="polite">{announcement}</div>

      {state.tab === 'overview' && <Overview person={state.persona} projection={sponsorProjection} onOpen={(tab) => set({ tab }, tab + ' opened.')} />}
      {state.tab === 'requests' && <Catalog selected={selectedTask.id} onSelect={(task) => set({ task }, 'Selected ' + (tasks.find((item) => item.id === task)?.title ?? 'catalog item') + '. No request was sent.')} />}
      {state.tab === 'privacy' && <Visibility />}
      {state.tab === 'policy' && <PolicyInspector selected={state.policyIndex} option={option} decision={decision} onSelect={(policyIndex) => set({ policyIndex }, 'Policy decision recomputed locally.')} />}
      {state.tab === 'scenarios' && <ScenarioLab onOpenPolicy={() => set({ tab: 'policy', policyIndex: 0 }, 'The blocked sponsor request is selected in the inspector.')} />}
    </main>

    <section id="limitations" className="wb-limitations">
      <div><p className="wb-kicker">Limitations</p><h2>A product concept, not an offer to sell.</h2></div>
      <div>
        <p>All names, roles, routes, metrics, policies, records, and task states in this experience are fictional. Browser controls persist only in this browser to demonstrate a resettable interface and are not durable or tamper-evident records.</p>
        <p>This is not counseling, therapy, medical care, or a crisis service. In an immediate emergency, contact local emergency services. In the U.S., call or text <strong>988</strong> for the Suicide &amp; Crisis Lifeline; that resource is real and external to this demo.</p>
      </div>
    </section>
    <footer className="wb-footer"><span>[DEMO] Harbor &amp; Hall / Your College Mom parent concept</span><span>Build stamp: {BUILD_STAMP}</span><a href="https://github.com/anchitjaincfa/your-college-mom-demo">Private source</a></footer>
  </div>
}

function Overview({ person, projection, onOpen }: Readonly<{ person: Persona; projection: ReturnType<typeof toSponsorProjection>; onOpen: (tab: Tab) => void }>) {
  const cards: Record<Persona, ReadonlyArray<Readonly<{ title: string; value: string; copy: string }>>> = {
    student: [
      { title: 'Your relationship', value: 'Active by consent', copy: 'Consent controls are simulated here. A real student could pause participation without explaining why.' },
      { title: 'Private channel', value: 'Student + Care Lead', copy: 'Sponsors never receive direct-message content in this product model.' },
      { title: 'Task proposal', value: 'Visible before service', copy: 'A sponsor may propose a task; a student accepts, declines, or changes it.' },
    ],
    parent: [
      { title: 'Your role', value: 'Sponsor, not account owner', copy: 'Funding, spend caps, and task proposals do not grant access to a student record.' },
      { title: 'Service statement', value: 'Provider-side evidence', copy: 'You see readiness and delivered operational outcomes rather than student behavior.' },
      { title: 'Contact route', value: 'Parent to Ops', copy: 'There is no private line from a sponsor to a Care Lead.' },
    ],
    sponsor: [
      { title: 'Operational status', value: projection.operationalStatus === 'steady' ? 'Illustrative: steady' : 'Illustrative: backup active', copy: 'This is a sanitized projection with no private artifact fields.' },
      { title: 'Support notices', value: String(projection.noticeCount) + ' illustrative events', copy: 'Provider-only notices become aggregate counts, not a behavioral report.' },
      { title: 'Allowance model', value: 'Tier-banded', copy: 'Sensitive-support allowance is pre-authorized and non-itemized in the sponsor view.' },
    ],
    lead: [
      { title: 'Assignment', value: 'Primary + backup', copy: 'Continuity comes from a named relationship and a controlled backup path.' },
      { title: 'Allowed work', value: 'Catalog + policy', copy: 'No prohibited purchase, surveillance task, medical service, or open-ended bidding flow.' },
      { title: 'Handoff', value: 'Minimal operational brief', copy: 'A backup receives scheduling and routing context, not a private message history.' },
    ],
    ops: [
      { title: 'Dispatch', value: 'Managed service', copy: 'One campus may use a human dispatch board rather than a matching algorithm.' },
      { title: 'Audit', value: 'Rule-linked decision', copy: 'Each simulated policy decision carries a rule ID and rationale.' },
      { title: 'Credential gate', value: 'Illustrative only', copy: 'The green status in this demo is not a real screening or credential verification.' },
    ],
  }
  return <section className="wb-section">
    <div className="wb-section-heading"><div><p className="wb-kicker">Workspace overview</p><h2>Designed around a student-owned support relationship.</h2></div><span className="wb-chip">SIMULATED</span></div>
    <div className="wb-card-grid">{cards[person].map((card) => <article key={card.title} className="wb-card"><p>{card.title}</p><h3>{card.value}</h3><span>{card.copy}</span></article>)}</div>
    <div className="wb-flow">
      <div><b>1</b><span>Student accepts a sponsored relationship</span></div>
      <div><b>2</b><span>Catalog request is checked against policy and consent</span></div>
      <div><b>3</b><span>Ops assigns a primary or backup Care Lead</span></div>
      <div><b>4</b><span>Structured outcome, service statement, and audit event are generated</span></div>
    </div>
    <div className="wb-action-row"><button type="button" onClick={() => onOpen('privacy')}>See what each role can view</button><button type="button" onClick={() => onOpen('scenarios')}>Run the failure-first scenarios</button></div>
  </section>
}

function Catalog({ selected, onSelect }: Readonly<{ selected: string; onSelect: (task: string) => void }>) {
  const task = tasks.find((item) => item.id === selected) ?? tasks[0]!
  return <section className="wb-section">
    <div className="wb-section-heading"><div><p className="wb-kicker">Fixed service catalog</p><h2>A price book, not a bid board.</h2><p>All amounts are illustrative. The real product would publish coverage windows, exclusions, tax treatment, refunds, and actual availability separately.</p></div><span className="wb-chip">ILLUSTRATIVE</span></div>
    <div className="wb-catalog">{tasks.map((item) => <button type="button" key={item.id} className={item.id === selected ? 'is-selected' : ''} onClick={() => onSelect(item.id)}><span>{item.tier}</span><strong>{item.title}</strong><b>{item.price}</b><small>{item.visibility}</small></button>)}</div>
    <article className="wb-detail-card"><div><p className="wb-kicker">{task.tier}</p><h3>{task.title}</h3><p>{task.note}</p></div><dl><div><dt>Price</dt><dd>{task.price}</dd></div><div><dt>Sponsor view</dt><dd>{task.visibility}</dd></div><div><dt>Operational promise</dt><dd>{task.sla}</dd></div></dl><button type="button" className="wb-primary" onClick={() => window.alert('Simulated only: no request is created or sent.')}>Simulate request review</button></article>
  </section>
}

function Visibility() {
  const rows = [
    ['Structured task outcome', 'Full', 'Category only', 'Full', 'Full'],
    ['Student-Care Lead message body', 'Full', 'Hidden', 'Full', 'Audit scoped'],
    ['Sponsor-Ops message body', 'Hidden', 'Full', 'Hidden', 'Audit scoped'],
    ['Sensitive-tier task existence', 'Full', 'Hidden', 'Full', 'Full'],
    ['Provider coverage status', 'Full', 'Full', 'Full', 'Full'],
    ['Audit reads of student record', 'Full', 'Hidden', 'Hidden', 'Full'],
  ]
  return <section className="wb-section">
    <div className="wb-section-heading"><div><p className="wb-kicker">Disclosure model</p><h2>Parents buy outcomes, not observation.</h2><p>Every table value is a concept-level representation. A real implementation must enforce these boundaries on the server, never in browser code alone.</p></div><span className="wb-chip">NO LOCATION TRACKING</span></div>
    <div className="wb-table-wrap"><table><thead><tr><th scope="col">Artifact</th><th scope="col">Student</th><th scope="col">Sponsor</th><th scope="col">Care Lead</th><th scope="col">Ops</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={row[0] + '-' + index} className={index > 0 && cell === 'Hidden' ? 'wb-hidden' : ''}>{cell}</td>)}</tr>)}</tbody></table></div>
    <div className="wb-note"><strong>Hard boundary:</strong> Sponsor access to message content is structurally absent from the projection type and has no configurable override in this demo.</div>
  </section>
}

function PolicyInspector({ selected, option, decision, onSelect }: Readonly<{ selected: number; option: Readonly<{ label: string; request: PolicyRequest }>; decision: ReturnType<typeof decideAccess>; onSelect: (index: number) => void }>) {
  return <section className="wb-section">
    <div className="wb-section-heading"><div><p className="wb-kicker">Executable policy inspector</p><h2>Ask a policy question. See the rule, not a hand-wave.</h2><p>The same pure, deny-by-default policy function used by the test suite evaluates these display-only requests in the browser.</p></div><span className="wb-chip">LOCAL EVALUATION</span></div>
    <div className="wb-policy-layout"><fieldset><legend>Select a request</legend>{policyOptions.map((item, index) => <label key={item.label}><input type="radio" name="policy-request" checked={selected === index} onChange={() => onSelect(index)} />{item.label}</label>)}</fieldset><article className={decision.allowed ? 'wb-decision allow' : 'wb-decision deny'}><p>{decision.allowed ? 'Allowed by explicit rule' : 'Denied by default'}</p><strong>{decision.allowed ? 'ALLOW' : 'DENY'}</strong><dl><div><dt>Actor</dt><dd>{option.request.actor.role}</dd></div><div><dt>Capability</dt><dd>{option.request.capability}</dd></div><div><dt>Resource</dt><dd>{option.request.resource}</dd></div><div><dt>Rule ID</dt><dd>{decision.ruleId}</dd></div></dl><span>{decision.rationale}</span></article></div>
    <div className="wb-note"><strong>Privacy canary:</strong> The sponsor projection rendered above is derived from provider statements, yet it contains none of the private seed artifacts or their canary tokens. The automated test suite asserts this contract.</div>
  </section>
}

function ScenarioLab({ onOpenPolicy }: Readonly<{ onOpenPolicy: () => void }>) {
  return <section className="wb-section">
    <div className="wb-section-heading"><div><p className="wb-kicker">Failure-first scenario lab</p><h2>Show the uncomfortable states, not only a happy path.</h2><p>These are replayable display scenarios only. They do not page a person, dispatch a worker, contact a campus, or offer emergency services.</p></div><span className="wb-chip">SIMULATED</span></div>
    <div className="wb-scenario-grid">
      <article><p className="wb-kicker">Scenario 01</p><h3>{blockedRequestScenario.name}</h3><p>A sponsor tries to open private content. The policy engine returns {blockedRequestScenario.decision.allowed ? 'allow' : 'deny'} with rule {blockedRequestScenario.decision.ruleId}.</p><button type="button" onClick={onOpenPolicy}>Inspect denial</button></article>
      <article><p className="wb-kicker">Scenario 02</p><h3>Backup activation</h3><p>A primary desk is unavailable. The model produces a minimal handoff action: {backupActivationScenario.handoff.requiredAction}</p><button type="button" onClick={() => window.alert('Simulated only: backup activation changes no real coverage.')}>Replay scenario</button></article>
      <article><p className="wb-kicker">Scenario 03</p><h3>Funding withdrawal</h3><p>Policy principle: a sponsor may pause funding, but cannot demand private information in exchange for continuation. Record ownership remains with the student.</p><button type="button" onClick={() => window.alert('Simulated only: no funding source is connected.')}>View principle</button></article>
      <article><p className="wb-kicker">Scenario 04</p><h3>Credential expiry</h3><p>Policy principle: an expired credential blocks an assignment and routes the task to operations or a qualified backup. Credential chips in this demo are illustrative only.</p><button type="button" onClick={() => window.alert('Simulated only: no credential provider is connected.')}>View safeguard</button></article>
    </div>
  </section>
}

