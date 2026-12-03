import { Scale, Plus, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { JobApplication, Offer } from '../../database/schema'
import { getApplications } from '../../services/applicationService'
import { compareOffers, createOffer, getOffers, updateOffer } from '../../services/offerService'

type OfferDraft = {
  applicationId: string
  company: string
  jobTitle: string
  expectedCtc: string
  offeredCtc: string
  fixedSalary: string
  variableSalary: string
  bonus: string
  benefits: string
  currency: string
  joiningDate: string
  offerReceivedDate: string
  offerExpiryDate: string
  noticePeriod: string
  negotiationHistory: string
  decisionNotes: string
  status: Offer['status']
}

const blankOffer = (): OfferDraft => ({
  applicationId: '',
  company: '',
  jobTitle: '',
  expectedCtc: '',
  offeredCtc: '',
  fixedSalary: '',
  variableSalary: '',
  bonus: '',
  benefits: '',
  currency: 'INR',
  joiningDate: '',
  offerReceivedDate: '',
  offerExpiryDate: '',
  noticePeriod: '',
  negotiationHistory: '',
  decisionNotes: '',
  status: 'Received',
})

const statuses: Offer['status'][] = ['Received', 'Negotiating', 'Accepted', 'Declined', 'Expired']

export function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [draft, setDraft] = useState<OfferDraft>(blankOffer())
  const [open, setOpen] = useState(false)

  async function load() {
    setOffers(await getOffers())
    setApplications(await getApplications())
  }

  useEffect(() => {
    let active = true
    Promise.all([getOffers(), getApplications()]).then(([offerRecords, applicationRecords]) => {
      if (active) {
        setOffers(offerRecords)
        setApplications(applicationRecords)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const comparison = useMemo(() => compareOffers(offers), [offers])

  function numberValue(value: string) {
    return value === '' ? undefined : Number(value)
  }

  async function saveOffer() {
    if (!draft.company.trim() || !draft.jobTitle.trim()) return
    await createOffer({
      applicationId: draft.applicationId,
      company: draft.company.trim(),
      jobTitle: draft.jobTitle.trim(),
      expectedCtc: numberValue(draft.expectedCtc),
      offeredCtc: numberValue(draft.offeredCtc),
      fixedSalary: numberValue(draft.fixedSalary),
      variableSalary: numberValue(draft.variableSalary),
      bonus: numberValue(draft.bonus),
      benefits: draft.benefits || undefined,
      currency: draft.currency,
      joiningDate: draft.joiningDate || undefined,
      offerReceivedDate: draft.offerReceivedDate || undefined,
      offerExpiryDate: draft.offerExpiryDate || undefined,
      noticePeriod: draft.noticePeriod || undefined,
      negotiationHistory: draft.negotiationHistory || undefined,
      decisionNotes: draft.decisionNotes || undefined,
      status: draft.status,
    })
    setDraft(blankOffer())
    setOpen(false)
    await load()
  }

  async function changeStatus(offer: Offer, status: Offer['status']) {
    await updateOffer({ ...offer, status })
    await load()
  }

  function chooseApplication(applicationId: string) {
    const application = applications.find((item) => item.id === applicationId)
    setDraft((current) => ({
      ...current,
      applicationId,
      company: application?.companyName || current.company,
      jobTitle: application?.jobTitle || current.jobTitle,
    }))
  }

  return (
    <section className="offers-page">
      <header className="feature-heading pipeline-heading">
        <div><p className="feature-kicker">Compensation</p><h1>Offers & Salary</h1></div>
        <button className="primary-button" type="button" onClick={() => setOpen(true)}><Plus size={17} /> Add offer</button>
      </header>

      {offers.length > 1 && (
        <section className="details-card offer-comparison">
          <h2><Scale size={17} /> Side-by-side offer comparison</h2>
          <div className="application-table-wrap">
            <table className="application-table">
              <thead><tr><th>Company</th><th>Role</th><th>Offered CTC</th><th>Fixed</th><th>Variable</th><th>Bonus</th><th>Status</th></tr></thead>
              <tbody>
                {comparison.map((item) => {
                  const offer = offers.find((record) => record.id === item.id)
                  return (
                    <tr key={item.id}>
                      <td>{item.company}</td><td>{item.jobTitle}</td>
                      <td>{item.currency} {item.total.toLocaleString()}</td><td>{item.currency} {item.fixed.toLocaleString()}</td>
                      <td>{item.currency} {item.variable.toLocaleString()}</td><td>{item.currency} {item.bonus.toLocaleString()}</td>
                      <td><span className="status-chip">{offer?.status}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="offer-grid">
        {offers.map((offer) => (
          <article className="offer-card" key={offer.id}>
            <header>
              <div><p>{offer.company}</p><b>{offer.jobTitle}</b></div>
              <select value={offer.status} onChange={(event) => void changeStatus(offer, event.target.value as Offer['status'])}>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </header>
            <div className="offer-total">
              <span>Offered CTC</span>
              <strong>{offer.currency} {(offer.offeredCtc ?? offer.fixedSalary ?? 0).toLocaleString()}</strong>
            </div>
            <dl className="offer-details">
              {offer.fixedSalary !== undefined && <div><dt>Fixed</dt><dd>{offer.currency} {offer.fixedSalary.toLocaleString()}</dd></div>}
              {offer.variableSalary !== undefined && <div><dt>Variable</dt><dd>{offer.currency} {offer.variableSalary.toLocaleString()}</dd></div>}
              {offer.bonus !== undefined && <div><dt>Bonus</dt><dd>{offer.currency} {offer.bonus.toLocaleString()}</dd></div>}
              {offer.joiningDate && <div><dt>Joining</dt><dd>{new Date(offer.joiningDate).toLocaleDateString()}</dd></div>}
              {offer.offerExpiryDate && <div><dt>Expires</dt><dd>{new Date(offer.offerExpiryDate).toLocaleDateString()}</dd></div>}
              {offer.noticePeriod && <div><dt>Notice</dt><dd>{offer.noticePeriod}</dd></div>}
            </dl>
            {offer.benefits && <div className="offer-note"><b>Benefits</b><p>{offer.benefits}</p></div>}
            {offer.negotiationHistory && <div className="offer-note"><b>Negotiation history</b><p>{offer.negotiationHistory}</p></div>}
            {offer.decisionNotes && <div className="offer-note"><b>Decision notes</b><p>{offer.decisionNotes}</p></div>}
          </article>
        ))}
        {offers.length === 0 && <div className="table-empty interview-empty">No offers recorded.</div>}
      </div>

      {open && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="offer-title">
            <header className="modal-header"><div><p className="feature-kicker">Offer record</p><h2 id="offer-title">Add offer</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button></header>
            <div className="job-form">
              <div className="form-grid">
                <label className="form-wide"><span>Linked application</span><select value={draft.applicationId} onChange={(event) => chooseApplication(event.target.value)}><option value="">No application association</option>{applications.map((application) => <option key={application.id} value={application.id}>{application.companyName} — {application.jobTitle}</option>)}</select></label>
                <label><span>Company *</span><input value={draft.company} onChange={(event) => setDraft({ ...draft, company: event.target.value })} /></label>
                <label><span>Job title *</span><input value={draft.jobTitle} onChange={(event) => setDraft({ ...draft, jobTitle: event.target.value })} /></label>
                <label><span>Expected CTC</span><input type="number" value={draft.expectedCtc} onChange={(event) => setDraft({ ...draft, expectedCtc: event.target.value })} /></label>
                <label><span>Offered CTC</span><input type="number" value={draft.offeredCtc} onChange={(event) => setDraft({ ...draft, offeredCtc: event.target.value })} /></label>
                <label><span>Fixed salary</span><input type="number" value={draft.fixedSalary} onChange={(event) => setDraft({ ...draft, fixedSalary: event.target.value })} /></label>
                <label><span>Variable salary</span><input type="number" value={draft.variableSalary} onChange={(event) => setDraft({ ...draft, variableSalary: event.target.value })} /></label>
                <label><span>Bonus</span><input type="number" value={draft.bonus} onChange={(event) => setDraft({ ...draft, bonus: event.target.value })} /></label>
                <label><span>Currency</span><input value={draft.currency} onChange={(event) => setDraft({ ...draft, currency: event.target.value })} /></label>
                <label><span>Joining date</span><input type="date" value={draft.joiningDate} onChange={(event) => setDraft({ ...draft, joiningDate: event.target.value })} /></label>
                <label><span>Offer received date</span><input type="date" value={draft.offerReceivedDate} onChange={(event) => setDraft({ ...draft, offerReceivedDate: event.target.value })} /></label>
                <label><span>Offer expiry date</span><input type="date" value={draft.offerExpiryDate} onChange={(event) => setDraft({ ...draft, offerExpiryDate: event.target.value })} /></label>
                <label><span>Notice period</span><input value={draft.noticePeriod} onChange={(event) => setDraft({ ...draft, noticePeriod: event.target.value })} /></label>
                <label><span>Status</span><select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as Offer['status'] })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
                <label className="form-wide"><span>Benefits</span><textarea rows={3} value={draft.benefits} onChange={(event) => setDraft({ ...draft, benefits: event.target.value })} /></label>
                <label className="form-wide"><span>Negotiation history</span><textarea rows={3} value={draft.negotiationHistory} onChange={(event) => setDraft({ ...draft, negotiationHistory: event.target.value })} /></label>
                <label className="form-wide"><span>Decision notes</span><textarea rows={3} value={draft.decisionNotes} onChange={(event) => setDraft({ ...draft, decisionNotes: event.target.value })} /></label>
              </div>
              <footer className="modal-footer"><button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="button" onClick={() => void saveOffer()}>Save offer</button></footer>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
