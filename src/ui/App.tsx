import { useId, useState } from "react";
import type { ReactNode } from "react";

export type DemoPersona = "student" | "parent" | "sponsor" | "careLead" | "ops";
export type DemoScenario = "orientation" | "full-week" | "pilot";

export interface DemoUiState {
  persona: DemoPersona;
  scenario: DemoScenario;
  showInspector: boolean;
}

export interface AppProps {
  /** Supply state and update it from onStateChange to control this static UI. */
  state?: Partial<DemoUiState>;
  onStateChange?: (next: DemoUiState) => void;
  className?: string;
}

type Tone = "warm" | "cool" | "plain";
interface LifecycleStep { title: string; detail: string; tone: Tone; }
interface PersonaCopy { label: string; eyebrow: string; title: string; description: string; metric: string; metricDetail: string; taskTitle: string; taskDetail: string; coverage: string; approval: string; privacy: string; boundaryTitle: string; boundaryCopy: string; boundaryList: string[]; }

const defaults: DemoUiState = { persona: "student", scenario: "orientation", showInspector: true };
const personas: Array<{ id: DemoPersona; label: string; short: string }> = [
  { id: "student", label: "Student", short: "Student" },
  { id: "parent", label: "Parent view", short: "Parent" },
  { id: "sponsor", label: "Sponsor", short: "Sponsor" },
  { id: "careLead", label: "Care Lead", short: "Care lead" },
  { id: "ops", label: "Ops", short: "Ops" },
];
const scenarios: Array<{ id: DemoScenario; label: string; description: string }> = [
  { id: "orientation", label: "Orientation week", description: "An invented first-week task with an unsubmitted request and a visible review boundary." },
  { id: "full-week", label: "Full week", description: "An invented busy-week task that shows an explicit boundary; it represents no capacity, staffing, or availability." },
  { id: "pilot", label: "Sponsorship scenario", description: "An invented sponsorship discussion; no partner, school program, enrollment, or eligibility exists." },
];
const copy: Record<DemoPersona, PersonaCopy> = {
  student: { label: "Student view", eyebrow: "Student-directed task boundary — simulated", title: "See an example task before anything is shared.", description: "This static concept shows a student-directed managed-service model; it includes no request, profile, or schedule.", metric: "Illustrative: sample task state", metricDetail: "Invented status only — no task has been created.", taskTitle: "Example: confirm welcome-week choices", taskDetail: "A made-up request displayed only to explain the lifecycle.", coverage: "Coverage boundary: no availability is represented", approval: "Illustrative approval: student boundary first", privacy: "No student information is entered or retained", boundaryTitle: "The student sets the example boundary", boundaryCopy: "The interface makes the approval point visible before a task is represented to anyone else.", boundaryList: ["No forms or account", "No messages or contact channel", "No school record connection"] },
  parent: { label: "Your College Mom • parent-facing view", eyebrow: "Parent-facing concept surface — simulated", title: "Understand the example boundary without seeing a student profile.", description: "Your College Mom appears only in this parent-facing mockup. The preview contains no parent portal or request channel.", metric: "Illustrative: sample summary state", metricDetail: "Invented status only — no family account exists.", taskTitle: "Example: approved summary", taskDetail: "A fictional summary with deliberately limited detail.", coverage: "Coverage boundary: no availability is represented", approval: "Illustrative approval: shown before summary", privacy: "No student profile, messages, or location history", boundaryTitle: "A parent sees the boundary, not a dossier", boundaryCopy: "The example focuses on what a parent-facing summary would exclude as much as what it could show.", boundaryList: ["No private conversation view", "No location history", "No hidden score or ranking"] },
  sponsor: { label: "Sponsor view", eyebrow: "Sponsorship conversation surface — simulated", title: "Explore the model without turning sponsorship into a school program.", description: "This fictional view frames a sponsor conversation around a managed-service model, defined approvals, and limits on what can be represented.", metric: "Illustrative: sponsorship questions", metricDetail: "Fictional count — not a forecast, outcome, or partnership.", taskTitle: "Example: sponsorship discussion prompt", taskDetail: "A mock discussion item about making boundaries legible.", coverage: "Coverage boundary: no service or availability is represented", approval: "Illustrative approval boundary: no eligibility decision", privacy: "No participant, school, or sponsor records", boundaryTitle: "Sponsorship is not institutional enrollment", boundaryCopy: "The concept does not depict a school program, school integration, campus directory, or participant roster.", boundaryList: ["No school affiliation claimed", "No impact promise", "No eligibility or enrollment"] },
  careLead: { label: "Care Lead view", eyebrow: "Sample Care Lead role — simulated", title: "Review a sample handoff. The preview cannot receive requests.", description: "The sample Care Lead surface makes static coverage and approval boundaries visible while staying outside a real service workflow.", metric: "Illustrative: sample review state", metricDetail: "Invented queue state — no one is assigned or contacted.", taskTitle: "Example: prepare a limited handoff", taskDetail: "A fictional task used to show a transparent sequence, not a personal record.", coverage: "Coverage boundary: no availability is represented", approval: "Illustrative approval: boundary checked", privacy: "No record, note, or personal detail", boundaryTitle: "A lead cannot infer more than the task boundary", boundaryCopy: "The preview has no intake, escalation, message, or case-management capability.", boundaryList: ["No task assignment capability", "No outreach workflow", "No personal record access"] },
  ops: { label: "Ops view", eyebrow: "Policy-first operations surface — simulated", title: "Inspect the operating boundary before you imagine a workflow.", description: "This static view turns lifecycle, coverage, approval, and privacy constraints into visible product language rather than hidden system behavior.", metric: "Illustrative: boundary checklist", metricDetail: "Example checklist only — it validates no real operation.", taskTitle: "Example: boundary review", taskDetail: "A fictional task object with no connected system behind it.", coverage: "Coverage boundary: no availability is represented", approval: "Illustrative approval: no automated action", privacy: "No collected or persisted data", boundaryTitle: "The policy inspector is a discussion tool", boundaryCopy: "It is not a policy engine, administrative console, or source of authority.", boundaryList: ["No provisioning", "No institution integration", "No background collection"] },
};
const lifecycle: LifecycleStep[] = [
  { title: "Requested", detail: "Example request only; it is never submitted.", tone: "warm" },
  { title: "Coverage boundary shown", detail: "Static label only; no staffing, response, or availability is represented.", tone: "cool" },
  { title: "Boundary approved", detail: "Simulated approval point; no person is asked.", tone: "plain" },
  { title: "Closed in preview", detail: "The static lifecycle ends here; no handoff occurs.", tone: "warm" },
];
function cx(...values: Array<string | false | undefined>) { return values.filter(Boolean).join(" "); }
function Mark({ children }: { children: ReactNode }) { return <span className="simulated-mark">{children}</span>; }
function PolicyItem({ title, children }: { title: string; children: ReactNode }) { return <article className="policy-item"><h3>{title}</h3><p>{children}</p></article>; }

export function App({ state, onStateChange, className }: AppProps) {
  const [internal, setInternal] = useState<DemoUiState>(defaults);
  const controlled = state !== undefined;
  const current = controlled ? { ...defaults, ...state } : internal;
  const update = (patch: Partial<DemoUiState>) => { const next = { ...current, ...patch }; if (!controlled) setInternal(next); onStateChange?.(next); };
  const selected = copy[current.persona];
  const scenario = scenarios.find((item) => item.id === current.scenario) ?? scenarios[0];
  const titleId = useId();

  return <div className={cx("college-mom-demo", className)}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <a className="brand" href="#main-content" aria-label="Harbor and Hall concept demo home"><span className="brand-dot" aria-hidden="true" /><span>Harbor &amp; Hall</span><small>concept demo</small></a>
      <div className="header-status" aria-label="Demonstration status"><span aria-hidden="true">◇</span> Static simulated preview</div>
    </header>
    <aside className="disclosure-banner" aria-label="Demonstration disclosure"><div><strong>Concept only.</strong> This static preview uses invented examples. It has no accounts, payments, messaging, data storage, school connection, or live managed-service workflow.</div><a href="#limits">Read the limits <span aria-hidden="true">↓</span></a></aside>
    <main id="main-content" className="demo-shell" tabIndex={-1}>
      <nav className="persona-nav" aria-label="View as simulated persona"><div className="nav-label"><span>View as</span> <Mark>simulated</Mark></div><div className="persona-buttons">{personas.map((person) => <button key={person.id} type="button" className={cx("persona-button", current.persona === person.id && "is-active")} aria-pressed={current.persona === person.id} onClick={() => update({ persona: person.id })}><span className="full-label">{person.label}</span><span className="short-label">{person.short}</span></button>)}</div></nav>
      <section className="hero-card" aria-labelledby={titleId}><div className="hero-copy"><p className="eyebrow">{selected.eyebrow}</p><h1 id={titleId}>{selected.title}</h1><p className="lede">{selected.description}</p><div className="hero-actions"><a className="button button-primary" href="#lifecycle">Inspect the example lifecycle <span aria-hidden="true">→</span></a><a className="text-link" href="#policy-inspector" onClick={() => update({ showInspector: true })}>Inspect the policy boundary</a></div></div><aside className="metric-card" aria-label="Illustrative metric"><p className="metric-kicker">Illustrative example</p><strong>{selected.metric}</strong><p>{selected.metricDetail}</p><span className="metric-foot">Not measured. Not stored. <Mark>Simulated</Mark></span></aside></section>
      <section className="snapshot-strip" aria-label="Illustrative task controls"><article><span>Task lifecycle</span><strong>Example only</strong><p>Requested → closed in preview</p></article><article><span>Coverage boundary</span><strong>Static label</strong><p>No capacity, staffing, or availability is represented</p></article><article><span>Approval</span><strong>Simulated boundary</strong><p>No request is routed to a person</p></article><article><span>Privacy boundary</span><strong>No input capture</strong><p>No profile or record is created</p></article></section>
      <section className="content-grid" aria-label={selected.label + " example task"}><article className="timeline-card task-card"><div className="section-heading"><div><p className="eyebrow">Illustrative task object</p><h2>{selected.taskTitle}</h2></div><span className="quiet-chip">Not submitted</span></div><p className="task-detail">{selected.taskDetail}</p><dl className="task-meta"><div><dt>Coverage boundary</dt><dd>{selected.coverage}</dd></div><div><dt>Approval</dt><dd>{selected.approval}</dd></div><div><dt>Privacy</dt><dd>{selected.privacy}</dd></div></dl></article><aside className="boundary-card"><p className="eyebrow">Privacy boundary</p><h2>{selected.boundaryTitle}</h2><p>{selected.boundaryCopy}</p><ul>{selected.boundaryList.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul><a href="#limits" className="text-link">What this preview does not do</a></aside></section>
      <section id="lifecycle" className="lifecycle-card" aria-labelledby="lifecycle-title"><div className="section-heading"><div><p className="eyebrow">Task lifecycle <Mark>simulated</Mark></p><h2 id="lifecycle-title">A visible managed-service boundary.</h2></div><span className="quiet-chip">No live handoff</span></div><ol className="lifecycle-list">{lifecycle.map((step, index) => <li key={step.title}><span className={cx("timeline-number", "tone-" + step.tone)} aria-hidden="true">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.detail}</p></div></li>)}</ol></section>
      <section id="scenario" className="scenario-card" aria-labelledby="scenario-title"><div className="scenario-intro"><p className="eyebrow">Scenario controls <Mark>simulated</Mark></p><h2 id="scenario-title">Change the example, not a person.</h2><p>These controls revise only invented task copy. They do not create availability, request approval, or contact a school, sponsor, parent, student, or Care Lead.</p></div><fieldset className="scenario-controls"><legend>Choose an illustrative situation</legend><div className="scenario-options">{scenarios.map((item) => <button key={item.id} type="button" className={cx("scenario-option", current.scenario === item.id && "is-selected")} aria-pressed={current.scenario === item.id} onClick={() => update({ scenario: item.id })}>{item.label}</button>)}</div><p className="scenario-result" aria-live="polite"><strong>{scenario.label}:</strong> {scenario.description}</p></fieldset></section>
      <section id="policy-inspector" className="inspector-card" aria-labelledby="inspector-title"><div className="inspector-heading"><div><p className="eyebrow">Policy inspector <Mark>simulated</Mark></p><h2 id="inspector-title">The operating boundary, in plain language.</h2></div><button type="button" className="button button-quiet" aria-expanded={current.showInspector} onClick={() => update({ showInspector: !current.showInspector })}>{current.showInspector ? "Collapse detail" : "Show detail"}</button></div><p className="inspector-summary">This is an interface for questioning a concept. It is not a legal policy, a service agreement, or a deployed operating system.</p>{current.showInspector && <div className="policy-grid"><PolicyItem title="Task lifecycle">The preview represents an invented task only. It cannot receive, assign, route, or close a real request.</PolicyItem><PolicyItem title="Coverage boundary">A coverage boundary label is static; it represents no staffing, response, access, or availability.</PolicyItem><PolicyItem title="Approval boundary">The preview does not obtain consent, verify identity, make eligibility decisions, or contact a person.</PolicyItem><PolicyItem title="Sponsorship and privacy">No school program, partnership, eligibility, enrollment, account, profile, personal record, or message channel exists in this demo.</PolicyItem></div>}</section>
      <section id="limits" className="limits-card" aria-labelledby="limits-title"><div><p className="eyebrow">Limitations</p><h2 id="limits-title">A concept surface, not a live service.</h2></div><div className="limits-copy"><p>Harbor &amp; Hall is a neutral visual brand for this static prototype.</p><ul><li>All task states, coverage labels, approvals, and metrics are illustrative.</li><li>No interaction reaches a student, parent, sponsor, school, Care Lead, or operations team.</li><li>This is not an emergency or crisis service and cannot connect anyone to help.</li></ul></div></section>
    </main>
    <footer className="site-footer"><span>Harbor &amp; Hall concept demo</span><span>Designed for discussion, not production use.</span></footer>
  </div>;
}
export default App;
