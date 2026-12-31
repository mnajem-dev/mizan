import { expect, it } from 'vitest'
import { fitReasons } from './fitReasons'

const student = { level: 'Licence', field: 'Computing', country: 'Mauritania' }

it('names what the student and the scholarship have in common', () => {
  const limited = { eligible_levels: ['licence'], eligible_fields: ['computing', 'law'], home_countries: ['MR'] }
  expect(fitReasons(student, limited)).toEqual(['Licence', 'Computing', 'Mauritania'])
})

it('says so when a scholarship is open to everyone', () => {
  const open = { eligible_levels: [], eligible_fields: [], home_countries: [] }
  expect(fitReasons(student, open)).toEqual(['Any level', 'Any field', 'Any nationality'])
})
