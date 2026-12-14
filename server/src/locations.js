import { Country, State } from 'country-state-city'
import districtData from 'india-state-district/dist/data/data.json' with { type: 'json' }

// The two datasets use different codes for three Indian states.
const DISTRICT_KEY = { CT: 'CG', OR: 'OD', UT: 'UK' }

const countries = Country.getAllCountries().map(c => ({ name: c.name, code: c.isoCode }))

export const getCountries = () => countries

export const getStates = countryCode =>
  State.getStatesOfCountry(countryCode).map(s => ({ name: s.name, code: s.isoCode }))

/** District lists are only bundled for India. Other countries return [] so the form falls back to manual entry. */
export function getDistricts(countryCode, stateCode) {
  if (countryCode !== 'IN') return []
  const list = districtData[DISTRICT_KEY[stateCode] || stateCode] || []
  return list.map(d => d.trim()).sort((a, b) => a.localeCompare(b))
}
