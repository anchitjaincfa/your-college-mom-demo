import { useId, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type DemoPersona = "student" | "supporter" | "sponsor" | "lead" | "ops";
export type DemoScenario = "steady" | "full-week" | "new-campus";
export type DemoFocus = "overview" | "sharing" | "limits";

export interface DemoUiState {
  persona: DemoPersona;
  scenario: DemoScenario;
  showInspector: boolean;
  focus: DemoFocus;
}

export interface AppProps {
  /** Pass this to make the surface controlled; otherwise App is self-contained. */
  state?: Partial<DemoUiState>;
  onStateChange?: (next: DemoUiState) => void;
  className?: string;
}

interface PersonaContent {
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  metric: string;
  metricDetail: string;
  timelineTitle: string;
  timeline: Array<{ title: string; detail: string; tone: "warm" | "cool" | "plain" }>;
  sideTitle: string;
  sideCopy: string;
  sideList: string[];
}

const defaultState: DemoUiState = { persona: "student", scenario: "steady", showInspector: true, focus: "overview" };

const personas: Array<{ id: DemoPersona; label: string; short: string }> = [
  { id: "student", label: "Student", short: "Student" },
  { id: "supporter", label: "Parent / supporter", short: "Supporter" },
  { id: "sponsor", label: "Sponsor", short: "Sponsor" },
  { id: "lead", label: "Program lead", short: "Lead" },
  { id: "ops", label: "Program ops", short: "Ops" },
];

const scenarios: Array<{ id: DemoScenario; label: string; description: string }> = [
  { id: "steady", label: "Steady week", description: "A calm sample week with room between commitments." },
  { id: "full-week", label: "Full week", description: "A fuller sample week that makes trade-offs visible." },
  { id: "new-campus", label: "New campus", description: "An early-term sample focused on orientation and choices." },
];

const content: Record<DemoPersona, PersonaContent> = {
  student: {
    label: "Student view", eyebrow: "A private-feeling planning space — simulated", title: "Make a sample week feel a little more yours.",
    description: "Try a small set of choices, see what you want to share, and leave the rest in your own hands.", metric: "Illustrative: 3 open blocks", metricDetail: "Example only — not a record of anyone’s schedule.", timelineTitle: "This sample week",
    timeline: [
      { title: "Choose a starting point", detail: "A short welcome path, shown as an example.", tone: "warm" },
      { title: "Keep one block open", detail: "A sample boundary that can be changed at any time.", tone: "cool" },
      { title: "Decide what to share", detail: "The demo shows choices, but never sends them anywhere.", tone: "plain" },
    ],
    sideTitle: "Your sharing is a choice", sideCopy: "This concept keeps the sample small: a plan can be visible to you, summarized for a supporter, or left unshared.", sideList: ["No sign-in in this demo", "No messages are sent", "No personal details are collected"],
  },
  supporter: {
    label: "Parent / supporter view", eyebrow: "A bounded family-facing summary — simulated", title: "See the shape of a week, not someone’s whole life.",
    description: "This sample makes the sharing boundary easy to read: what is offered, what stays private, and what is simply not part of the concept.", metric: "Illustrative: 2 shared choices", metricDetail: "Sample content only — no family account exists here.", timelineTitle: "A limited recap",
    timeline: [
      { title: "A student chooses the boundary", detail: "The example begins with student-led sharing.", tone: "warm" },
      { title: "A short recap appears", detail: "It shows an agreed summary, not a detailed activity log.", tone: "cool" },
      { title: "The boundary stays visible", detail: "The concept explains what is excluded in plain language.", tone: "plain" },
    ],
    sideTitle: "Designed for clarity", sideCopy: "A supporter can understand the shape of the sample without being invited into every detail.", sideList: ["No location history", "No private conversations", "No hidden score or ranking"],
  },
  sponsor: {
    label: "Sponsor view", eyebrow: "A partnership conversation starter — simulated", title: "Explore a program idea without overstating what it can prove.",
    description: "This view frames a limited pilot conversation around understandable choices, participation boundaries, and learning questions.", metric: "Illustrative: 4 pilot prompts", metricDetail: "Fictional demo number — it is not an outcome or forecast.", timelineTitle: "A sample pilot arc",
    timeline: [
      { title: "Name a narrow question", detail: "For example: can boundaries be explained clearly?", tone: "warm" },
      { title: "Review the concept", detail: "Discuss the experience before discussing any rollout.", tone: "cool" },
      { title: "Keep claims modest", detail: "Examples are labeled, and no result is implied.", tone: "plain" },
    ],
    sideTitle: "A transparent starting point", sideCopy: "The sponsor view is about possible design questions, not evidence of impact or a live program.", sideList: ["No live participant data", "No performance promises", "No automatic eligibility decisions"],
  },
  lead: {
    label: "Program lead view", eyebrow: "A design review surface — simulated", title: "Keep the people-facing promise smaller than the system behind it.",
    description: "Use this concept view to talk through understandable boundaries, language, and situations that should stay outside the product.", metric: "Illustrative: 5 review prompts", metricDetail: "Example count only — not a readiness assessment.", timelineTitle: "A review conversation",
    timeline: [
      { title: "Start with plain language", detail: "Describe the experience without making guarantees.", tone: "warm" },
      { title: "Test the boundary", detail: "Ask what each view should never display.", tone: "cool" },
      { title: "Document the limit", detail: "Make the non-goals visible in the interface itself.", tone: "plain" },
    ],
    sideTitle: "Built for review, not rollout", sideCopy: "The concept offers a shared vocabulary for program teams before any institutional commitment is made.", sideList: ["No ranking of students", "No automated action", "No claims about effectiveness"],
  },
  ops: {
    label: "Program ops view", eyebrow: "An implementation sandbox — simulated", title: "Inspect the rules before you imagine the workflow.",
    description: "This sample makes policy choices legible: which categories do not belong here, which actions are off limits, and where a human review would begin.", metric: "Illustrative: 6 policy checks", metricDetail: "Example checklist only — it does not validate a real program.", timelineTitle: "A policy-first setup",
    timeline: [
      { title: "State what stays out", detail: "The demo has no personal records, messaging, or campus feed.", tone: "warm" },
      { title: "Show the rule in context", detail: "Every sample view includes the same visible limitation.", tone: "cool" },
      { title: "Route uncertainty to review", detail: "The concept does not make decisions about people.", tone: "plain" },
    ],
    sideTitle: "A small operating boundary", sideCopy: "The inspector below is a conversation surface, not a policy engine or an administrative console.", sideList: ["No account provisioning", "No institution integration", "No background data collection"],
  },
};

function cx(...values: Array<string | false | undefined>) { return values.filter(Boolean).join(" "); }
function Mark({ children }: { children: ReactNode }) { return <span className="simulated-mark">{children}</span>; }
function PolicyItem({ title, children }: { title: string; children: ReactNode }) { return <article className="policy-item"><h3>{title}</h3><p>{children}</p></article>; }

export function App({ state, onStateChange, className }: AppProps) {
  const [uncontrolledState, setUncontrolledState] = useState<DemoUiState>(defaultState);
  const isControlled = state !== undefined;
  const current = useMemo(() => (isControlled ? { ...defaultState, ...state } : uncontrolledState), [isControlled, state, uncontrolledState]);
  const update = (patch: Partial<DemoUiState>) => { const next = { ...current, ...patch }; if (!isControlled) setUncontrolledState(next); onStateChange?.(next); };
  const selected = content[current.persona];
  const selectedScenario = scenarios.find(({ id }) => id === current.scenario) ?? scenarios[0];
  const titleId = useId();

  return (
    <div className={cx("college-mom-demo", className)}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#main-content" aria-label="Campus Commons concept demo home"><span className="brand-dot" aria-hidden="true" /><span>Campus Commons</span><small>concept demo</small></a>
        <div className="header-status" aria-label="Demonstration status"><span aria-hidden="true">◇</span> Simulated environment</div>
      </header>
      <aside className="disclosure-banner" aria-label="Demonstration disclosure"><div><strong>Concept only.</strong> This interactive preview uses invented examples. It has no sign-in, no campus connection, no messages, and no live information.</div><a href="#limits">Read the limits <span aria-hidden="true">↓</span></a></aside>
      <main id="main-content" className="demo-shell" tabIndex={-1}>
        <nav className="persona-nav" aria-label="View as simulated persona">
          <div className="nav-label"><span>View as</span> <Mark>simulated</Mark></div>
          <div className="persona-buttons">{personas.map((persona) => <button key={persona.id} type="button" className={cx("persona-button", current.persona === persona.id && "is-active")} aria-pressed={current.persona === persona.id} onClick={() => update({ persona: persona.id, focus: "overview" })}><span className="full-label">{persona.label}</span><span className="short-label">{persona.short}</span></button>)}</div>
        </nav>
        <section className="hero-card" aria-labelledby={titleId}>
          <div className="hero-copy"><p className="eyebrow">{selected.eyebrow}</p><h1 id={titleId}>{selected.title}</h1><p className="lede">{selected.description}</p><div className="hero-actions"><a className="button button-primary" href="#scenario">Try the sample controls <span aria-hidden="true">→</span></a><a className="text-link" href="#policy-inspector" onClick={() => update({ showInspector: true, focus: "limits" })}>Inspect the limits</a></div></div>
          <aside className="metric-card" aria-label="Illustrative metric"><p className="metric-kicker">Illustrative example</p><strong>{selected.metric}</strong><p>{selected.metricDetail}</p><span className="metric-foot">Not measured. Not stored. <Mark>Simulated</Mark></span></aside>
        </section>
        <section className="content-grid" aria-label={selected.label + " sample content"}>
          <article className="timeline-card"><div className="section-heading"><div><p className="eyebrow">{selected.label}</p><h2>{selected.timelineTitle}</h2></div><span className="quiet-chip">Example path</span></div><ol className="timeline-list">{selected.timeline.map((item, index) => <li key={item.title} className="timeline-item"><span className={cx("timeline-number", "tone-" + item.tone)} aria-hidden="true">0{index + 1}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div></li>)}</ol></article>
          <aside className="boundary-card"><p className="eyebrow">Visible boundary</p><h2>{selected.sideTitle}</h2><p>{selected.sideCopy}</p><ul>{selected.sideList.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul><a href="#limits" className="text-link">What this demo does not do</a></aside>
        </section>
        <section id="scenario" className="scenario-card" aria-labelledby="scenario-title"><div className="scenario-intro"><p className="eyebrow">Scenario controls <Mark>simulated</Mark></p><h2 id="scenario-title">Change the sample, not a person.</h2><p>These controls only revise the invented copy on this page. Nothing is sent, saved, or connected to an account.</p></div><fieldset className="scenario-controls"><legend>Choose an illustrative situation</legend><div className="scenario-options">{scenarios.map((scenario) => <button key={scenario.id} type="button" className={cx("scenario-option", current.scenario === scenario.id && "is-selected")} aria-pressed={current.scenario === scenario.id} onClick={() => update({ scenario: scenario.id, focus: "overview" })}>{scenario.label}</button>)}</div><p className="scenario-result" aria-live="polite"><strong>{selectedScenario.label}:</strong> {selectedScenario.description}</p></fieldset></section>
        <section id="policy-inspector" className="inspector-card" aria-labelledby="inspector-title"><div className="inspector-heading"><div><p className="eyebrow">Policy inspector <Mark>simulated</Mark></p><h2 id="inspector-title">The product boundary, in plain language.</h2></div><button type="button" className="button button-quiet" aria-expanded={current.showInspector} onClick={() => update({ showInspector: !current.showInspector, focus: "limits" })}>{current.showInspector ? "Collapse detail" : "Show detail"}</button></div><p className="inspector-summary">A concept should be easy to question. These are interface principles for the demo, not a legal policy or a deployed system.</p>{current.showInspector && <div className="policy-grid"><PolicyItem title="Personal information">The preview does not ask for, receive, or retain personal information.</PolicyItem><PolicyItem title="Sharing boundary">Any sharing shown here is invented and visibly bounded; there is no account, feed, or message channel.</PolicyItem><PolicyItem title="Automated decisions">The concept does not classify, rank, recommend, or take action about anyone.</PolicyItem><PolicyItem title="Institutional connection">The preview is not linked to a campus, school, directory, or operational system.</PolicyItem></div>}</section>
        <section id="limits" className="limits-card" aria-labelledby="limits-title"><div><p className="eyebrow">Limitations</p><h2 id="limits-title">What this concept is — and is not.</h2></div><div className="limits-copy"><p>It is a visual conversation starter about understandable boundaries. It is not a service, a campus program, or a way to contact anyone.</p><ul><li>All names, counts, pathways, and summaries are illustrative.</li><li>No actions shown in this preview reach a person or an institution.</li><li>The demo does not provide advice, outreach, or contact pathways.</li></ul></div></section>
      </main>
      <footer className="site-footer"><span>Campus Commons concept demo</span><span>Designed for discussion, not production use.</span></footer>
    </div>
  );
}

export default App;
