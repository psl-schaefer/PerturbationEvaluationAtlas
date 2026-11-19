import { useState } from 'react'
import './InteractiveGraphicalAbstract.css'

type FlowStage = {
  id: string
  label: string
  description: string
  href?: string
}

const FLOW_STAGES: FlowStage[] = [
  { id: 'application', label: 'Application', description: 'The intended scientific use determines which predictive capabilities an evaluation should test.' },
  { id: 'criteria', label: 'Guiding criteria', description: 'The proposed criteria translate the application and prediction task into requirements for a complete evaluation protocol.', href: '#/criteria' },
  { id: 'protocol', label: 'Evaluation protocol', description: 'Representation defines what is compared, the metric defines how it is compared, and reporting determines how the resulting scores are summarized.', href: '#/framework' },
  { id: 'models-data', label: 'Models and data', description: 'The selected protocol compares candidate model predictions with observed cellular responses to perturbations.' },
  { id: 'ranking', label: 'Model ranking', description: 'Protocol scores produce a model ranking. Changing the protocol can change that ranking, including which model appears best.', href: '#/atlas' },
  { id: 'selection', label: 'Model selection', description: 'The ranking informs which model is selected for the intended application, closing the evaluation loop.' },
]

function FlowIcon({ stage }: { stage: FlowStage }) {
  if (stage.id === 'application') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path d="M12 42V6m1 2h24l-5 8 5 8H13" /></svg>
    </span>
  )
  if (stage.id === 'criteria') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" /><path className="ga-icon-fill" d="m31 13-5.5 13-13 5.5 5.5-13L31 13Z" /><circle cx="24" cy="24" r="2.5" /></svg>
    </span>
  )
  if (stage.id === 'protocol') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path d="M13 5h17l7 7v31H13Z" /><path d="M30 5v8h7M18 21l2 2 4-4m4 3h4M18 30l2 2 4-4m4 3h4M18 39h14" /></svg>
    </span>
  )
  if (stage.id === 'models-data') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><circle cx="10" cy="14" r="4" /><circle cx="10" cy="34" r="4" /><circle cx="38" cy="14" r="4" /><circle cx="38" cy="34" r="4" /><rect x="19" y="17" width="10" height="14" rx="2" /><path d="m14 14 5 5m-5 15 5-5m10-10 5-5m-5 15 5 5" /></svg>
    </span>
  )
  if (stage.id === 'ranking') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path className="ga-icon-fill" d="M6 28h11v14H6Zm13-12h11v26H19Zm13 7h10v19H32Z" /><path d="M6 42h36" /></svg>
    </span>
  )
  return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" /><path d="m15 24 6 6 13-14" /></svg>
    </span>
  )
}

function FlowNode({ stage, active, onSelect }: { stage: FlowStage; active: boolean; onSelect: () => void }) {
  return (
    <button className={`ga-flow-node ga-flow-node--${stage.id}${active ? ' active' : ''}`} type="button" aria-pressed={active} onClick={onSelect}>
      <FlowIcon stage={stage} />
      <strong>{stage.label}</strong>
    </button>
  )
}

export function InteractiveGraphicalAbstract() {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = FLOW_STAGES[activeIndex]
  const move = (amount: number) => setActiveIndex((activeIndex + amount + FLOW_STAGES.length) % FLOW_STAGES.length)

  return (
    <div className="ga-interactive">
      <div className="ga-guided-header">
        <span>Evaluation loop · {activeIndex + 1} of {FLOW_STAGES.length}</span>
        <strong>{active.label}</strong>
        <div>
          <button type="button" aria-label="Previous stage" onClick={() => move(-1)}>←</button>
          <button type="button" aria-label="Next stage" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <div className="ga-flow" aria-label="Application informs guiding criteria, evaluation protocol, model and data comparison, model ranking, and model selection">
        {FLOW_STAGES.map((stage, index) => <FlowNode key={stage.id} stage={stage} active={index === activeIndex} onSelect={() => setActiveIndex(index)} />)}
        <span className="ga-flow-arrow ga-flow-arrow--one" aria-hidden="true" />
        <span className="ga-flow-arrow ga-flow-arrow--two" aria-hidden="true" />
        <span className="ga-flow-arrow ga-flow-arrow--three" aria-hidden="true" />
        <span className="ga-flow-arrow ga-flow-arrow--four" aria-hidden="true" />
        <span className="ga-flow-arrow ga-flow-arrow--five" aria-hidden="true" />
        <span className="ga-flow-loop" aria-hidden="true"><i /></span>
      </div>
      <div className="ga-details" aria-live="polite">
        <h3>{active.href ? <a href={active.href}>{active.label}</a> : active.label}</h3>
        <p>{active.description}</p>
      </div>
    </div>
  )
}
