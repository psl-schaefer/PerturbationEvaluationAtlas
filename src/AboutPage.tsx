import { useState } from 'react'
import site from '../content/site.json'
import team from '../content/team.json'

const CITATION = 'Schäfer, P. S. L., Reid, K. A., Boldyga, Z., Aksu, E. D., Hakem, H., & Saez-Rodriguez, J. (2026). Towards Principled Evaluation of Single-Cell Perturbation Prediction Models. bioRxiv. https://doi.org/10.64898/2026.07.23.740433'
const BIBTEX = `@article{Schafer_2026_scPertEval,
  author  = {Sch{\\"a}fer, Philipp S. L. and Reid, Kendall A. and Boldyga, Zach and Aksu, Ekin D. and Hakem, Hugo and Saez-Rodriguez, Julio},
  title   = {Towards Principled Evaluation of Single-Cell Perturbation Prediction Models},
  journal = {bioRxiv},
  year    = {2026},
  doi     = {10.64898/2026.07.23.740433}
}`

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return <button type="button" onClick={() => navigator.clipboard.writeText(value).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500) })}>{copied ? 'Copied' : label}</button>
}

export function AboutPage() {
  return (
    <div className="about-page page-width">
      <header className="page-hero compact"><p className="page-kicker">About</p><h1>Built to make evaluation comparable and discussable</h1><p>The Atlas extends the taxonomy and evidence base introduced in the accompanying preprint. Its current scope centers on intervention-conditioned single-cell response and cell-state prediction; inverse-design evaluation can be added as the field and its evaluation questions mature.</p></header>
      <section className="citation-panel" id="cite"><div><p className="page-kicker">Cite this work</p><h2>Towards Principled Evaluation of Single-Cell Perturbation Prediction Models</h2><p>{CITATION}</p><div className="button-row"><CopyButton value={CITATION} label="Copy citation" /><CopyButton value={BIBTEX} label="Copy BibTeX" /><a href={site.preprint} target="_blank" rel="noreferrer">Open preprint</a><a href={`${import.meta.env.BASE_URL}CITATION.cff`} download>Download CITATION.cff</a></div></div><pre><code>{BIBTEX}</code></pre></section>
      <section className="team-section"><div className="section-heading-row"><div><p className="page-kicker">Team</p><h2>Preprint authors</h2></div></div><div className="team-grid">{team.map((person) => <article className="team-card" key={person.name}><h3>{person.name}</h3><p className="affiliations">{person.affiliations.join(' · ')}</p><p>{person.contribution}</p><div className="source-links"><a href={person.orcid} target="_blank" rel="noreferrer">ORCID</a>{person.email ? <a href={`mailto:${person.email}`}>Email</a> : null}</div></article>)}</div></section>
    </div>
  )
}
