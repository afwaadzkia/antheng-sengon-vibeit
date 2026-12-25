import type { AreaGuide } from '../../content/demo/venue.ts'
import type { Eligibility, Observation } from '../../domain/selectors.ts'

export interface AreaState {
  guide: AreaGuide
  /** null selama penyimpanan belum atau tidak bisa dibaca. */
  observation: Observation | null
  permission: Eligibility | null
  version: number
}
