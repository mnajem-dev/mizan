export type Student = { level: string; field: string; country: string }

type Eligibility = { eligible_levels: string[]; eligible_fields: string[]; home_countries: string[] }

/**
 * Why a matched scholarship fits, as short chips: "Licence", "Any field", "Mauritania".
 * match_scholarships has already checked the match. An empty list means open to everyone.
 */
export function fitReasons(student: Student, scholarship: Eligibility) {
  return [
    scholarship.eligible_levels.length > 0 ? student.level : 'Any level',
    scholarship.eligible_fields.length > 0 ? student.field : 'Any field',
    scholarship.home_countries.length > 0 ? student.country : 'Any nationality',
  ]
}
