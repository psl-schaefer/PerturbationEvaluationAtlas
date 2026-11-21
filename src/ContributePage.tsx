import site from '../content/site.json'

const contributionRoutes = [
  {
    title: 'Suggest a paper or software resource',
    description: 'Add a relevant model paper, public model release, independent benchmark, community challenge, or reusable evaluation tool.',
    template: 'missing-resource.yml',
  },
  {
    title: 'Correct the Atlas',
    description: 'Report a curation error, missing evidence, or an incorrectly described evaluation protocol.',
    template: 'curation-error.yml',
  },
  {
    title: 'Improve the taxonomy',
    description: 'Propose clearer terminology, a missing evaluation component, or a revised relationship between components.',
    template: 'ontology-proposal.yml',
  },
  {
    title: 'Revise the Guiding Criteria',
    description: 'Challenge a criterion, suggest another one, or contribute supporting evidence and examples.',
    template: 'guiding-criteria.yml',
  },
  {
    title: 'Discuss evaluation practice',
    description: 'Raise a broader question about intended uses, benchmark design, or the choice of evaluation protocols.',
    template: 'evaluation-discussion.yml',
  },
] as const

export function ContributePage() {
  return (
    <div className="contribute-page page-width">
      <header className="page-hero compact">
        <p className="page-kicker">Contribute</p>
        <h1>Help shape the Evaluation Atlas</h1>
        <p>The Atlas is a living resource. We welcome additions, corrections, proposals, evidence, and discussion from everyone who develops, benchmarks, studies, or seeks to use virtual-cell models.</p>
      </header>

      <section className="contribution-routes" aria-labelledby="contribution-routes-heading">
        <div className="section-heading-row">
          <div>
            <p className="page-kicker">Ways to contribute</p>
            <h2 id="contribution-routes-heading">Choose the route that best fits your contribution</h2>
          </div>
        </div>
        <div className="contribution-route-grid">
          {contributionRoutes.map((route, index) => (
            <a key={route.template} href={`${site.repository}/issues/new?template=${route.template}`} target="_blank" rel="noreferrer">
              <span className="contribution-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span>
                <strong>{route.title}</strong>
                <small>{route.description}</small>
                <span className="contribution-action">Open a GitHub issue</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="contribution-contact">
        <div>
          <p className="page-kicker">Direct contact</p>
          <h2>Prefer to reach out directly?</h2>
          <p>You can also send feedback, evidence, or ideas by email. During the private-repository preview, GitHub issue links may return a 404 unless you have repository access.</p>
        </div>
        <a href={`mailto:${site.contact}`}>{site.contact}</a>
      </section>
    </div>
  )
}
