/** Usulan uji dari acuan/integrasi/Reservasi.md. Belum disahkan pengelola. */
export const RESPONSE_SECONDS = 120
export const HOLD_SECONDS = 900
export const PARTY = { min: 1, max: 4 } as const
export const ETA = { min: 1, max: 15 } as const
export const WARNING_SECONDS = 120

/** Selisih kecil antartab pada satu perangkat masih wajar. Lebih dari ini dianggap jam keliru. */
export const FUTURE_TOLERANCE_MS = 2000

export const withinWhole = (value: unknown, range: { min: number; max: number }): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= range.min && value <= range.max
