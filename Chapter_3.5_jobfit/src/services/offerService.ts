import { getAllRecords, putRecord } from '../database/repositories'
import type { Offer } from '../database/schema'

function createId() {
  return crypto.randomUUID()
}

function now() {
  return new Date().toISOString()
}

export type OfferInput = Omit<Offer, 'id' | 'createdAt' | 'updatedAt'>

export async function getOffers() {
  return getAllRecords('offers')
}

export async function createOffer(input: OfferInput) {
  const timestamp = now()
  const offer: Offer = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  await putRecord('offers', offer)
  return offer
}

export async function updateOffer(offer: Offer) {
  const updated = { ...offer, updatedAt: now() }
  await putRecord('offers', updated)
  return updated
}

export function compareOffers(offers: Offer[]) {
  return offers.map((offer) => ({
    id: offer.id,
    company: offer.company,
    jobTitle: offer.jobTitle,
    currency: offer.currency,
    fixed: offer.fixedSalary ?? 0,
    variable: offer.variableSalary ?? 0,
    bonus: offer.bonus ?? 0,
    total: (offer.offeredCtc ?? offer.fixedSalary ?? 0),
  }))
}
