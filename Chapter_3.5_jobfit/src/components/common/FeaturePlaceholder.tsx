import { ArrowRight } from 'lucide-react'

type FeaturePlaceholderProps = {
  title: string
}

export function FeaturePlaceholder({ title }: FeaturePlaceholderProps) {
  return (
    <section className="feature-page">
      <div className="feature-heading">
        <div>
          <p className="feature-kicker">CareerPilot</p>
          <h1>{title}</h1>
        </div>
      </div>
      <div className="feature-placeholder">
        <div className="feature-placeholder-icon" aria-hidden="true">
          <ArrowRight size={22} />
        </div>
        <div>
          <h2>{title} is ready for implementation</h2>
          <p>This phase establishes the shared application shell. Feature content will be added in its approved development phase.</p>
        </div>
      </div>
    </section>
  )
}
