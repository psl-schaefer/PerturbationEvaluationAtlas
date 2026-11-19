import { useState } from 'react'
import './InteractiveGraphicalAbstract.css'

type FlowStage = {
  id: string
  label: string
  description: string
  href?: string
}

const FLOW_STAGES: FlowStage[] = [
  { id: 'application', label: 'Application', description: 'The intended application determines which predictive capabilities an evaluation should test.' },
  { id: 'criteria', label: 'Guiding criteria', description: 'Guiding criteria translate the application and prediction task into requirements for a complete evaluation protocol.', href: '#/criteria' },
  { id: 'protocol', label: 'Evaluation protocol', description: 'Representation defines what is compared, the metric defines how it is compared, and reporting determines how the resulting scores are summarized.', href: '#/framework' },
  { id: 'models-data', label: 'Models and data', description: 'The selected protocol compares candidate model predictions with observed cellular responses to perturbations.' },
  { id: 'selection', label: 'Model selection', description: 'Applying the evaluation protocol to model predictions and ground-truth data produces the ranking used for model selection.' },
]

function FlowIcon({ stage }: { stage: FlowStage }) {
  if (stage.id === 'application') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path d="M12 42V6m1 2h24l-5 8 5 8H13" /></svg>
    </span>
  )
  if (stage.id === 'criteria') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" /><path d="M24 6v4m0 28v4M6 24h4m28 0h4" /><path className="ga-icon-fill" d="m30.5 17.5-4 9.5-9.5 4 4-9.5 9.5-4Z" /><path className="ga-icon-solid" d="m30.5 17.5-4 9.5-5.5-5.5Z" /><circle cx="24" cy="24" r="2.4" /></svg>
    </span>
  )
  if (stage.id === 'protocol') return (
    <span className="ga-flow-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path d="M13 5h17l7 7v31H13Z" /><path d="M30 5v8h7M18 21l2 2 4-4m4 3h4M18 30l2 2 4-4m4 3h4M18 39h14" /></svg>
    </span>
  )
  if (stage.id === 'models-data') return (
    <span className="ga-flow-icon ga-flow-icon--wide" aria-hidden="true">
      <svg viewBox="0 0 84 48">
        <path className="ga-icon-network" d="M9 14 20 9M9 14 20 24M9 14 20 39M9 34 20 9M9 34 20 24M9 34 20 39M26 9l11 15M26 24h11M26 39l11-15" />
        <circle cx="6" cy="14" r="3" /><circle cx="6" cy="34" r="3" /><circle cx="23" cy="9" r="3" /><circle cx="23" cy="24" r="3" /><circle cx="23" cy="39" r="3" /><circle cx="40" cy="24" r="3" />
        <ellipse cx="69" cy="10" rx="11" ry="3.5" /><path d="M58 10v26c0 2.3 4.9 4 11 4s11-1.7 11-4V10M58 19c0 2.3 4.9 4 11 4s11-1.7 11-4m-22 8.5c0 2.3 4.9 4 11 4s11-1.7 11-4" />
      </svg>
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
      <div className="ga-flow" aria-label="Application informs guiding criteria, evaluation protocol, model and data comparison, and model selection">
        <svg className="ga-flow-connectors" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker id="ga-arrowhead" viewBox="0 0 6 6" refX="5.2" refY="3" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0 6 3 0 6Z" />
            </marker>
          </defs>
          <path d="M62 18C68 18 71 25 74 31" />
          <path d="M87 56C87 62 82 67 79 70" />
          <path d="M61 82C54 88 46 88 39 82" />
          <path d="M21 65C17 62 14 59 13 56" />
          <path d="M28 31C32 24 35 18 38 18" />
        </svg>
        {FLOW_STAGES.map((stage, index) => <FlowNode key={stage.id} stage={stage} active={index === activeIndex} onSelect={() => setActiveIndex(index)} />)}
      </div>
      <div className="ga-details" aria-live="polite">
        <h3>{active.href ? <a href={active.href}>{active.label}</a> : active.label}</h3>
        <p>{active.description}</p>
      </div>
    </div>
  )
}
