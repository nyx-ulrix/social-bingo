import { supabase } from './supabase'

export const RESET_CONFIRMATION_CODE = 'PASSW0RD'

export type AdminResetResult = {
  deleted_players: number
  deleted_submissions: number
  deleted_storage: number
}

export function isResetConfirmationValid(code: string) {
  return code === RESET_CONFIRMATION_CODE
}

export async function adminResetEvent(confirmationCode: string): Promise<AdminResetResult> {
  if (!isResetConfirmationValid(confirmationCode)) {
    throw new Error('Invalid confirmation code.')
  }

  const { data, error } = await supabase.rpc('admin_reset_event', {
    confirmation_code: confirmationCode,
  })

  if (error) {
    throw new Error(error.message)
  }

  return data as AdminResetResult
}
