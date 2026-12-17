export const ROLE = {
  SPECIALIST: 'Specialist',
  CLIENT: 'Client',
} as const

export type Role = (typeof ROLE)[keyof typeof ROLE]
