import type { TranslationKey } from '@/lib/i18n'

/** Pause details the API returns for each mailbox. */
export interface MailboxPauseInfo {
  is_paused: boolean
  paused_reason: string | null
  paused_at: string | null
  paused_bounce_rate: number | string | null
  paused_bounced_count: number | null
  paused_total_count: number | null
  /** Saved wait, in days, before this mailbox sends again after a bounce pause. */
  bounce_cooldown_days?: number | null
  /** When a scheduled restart will clear the pause. Null until an admin sets one. */
  resume_at?: string | null
}

/** Wait options an admin can choose before a bounce-paused mailbox sends again. */
export const BOUNCE_COOLDOWN_DAY_OPTIONS = [1, 2, 3, 4, 5, 10] as const
export const DEFAULT_BOUNCE_COOLDOWN_DAYS = 1

export function cooldownDaysOf(mb: MailboxPauseInfo): number {
  const days = Number(mb.bounce_cooldown_days)
  return (BOUNCE_COOLDOWN_DAY_OPTIONS as readonly number[]).includes(days) ? days : DEFAULT_BOUNCE_COOLDOWN_DAYS
}

const DAY_MS = 24 * 60 * 60 * 1000

/** When sending may restart: the wait is counted from when the mailbox was blocked. */
export function resumeAtFromPause(pausedAt: string | null | undefined, days: number, now = new Date()): Date {
  const parsed = pausedAt ? new Date(pausedAt) : now
  const start = Number.isNaN(parsed.getTime()) ? now : parsed
  return new Date(start.getTime() + days * DAY_MS)
}

/** Hard-bounce rate above which a mailbox is auto-paused (API: HARD_BOUNCE_THRESHOLD). */
export const BOUNCE_PAUSE_THRESHOLD_PERCENT = 5

/** Why the mailbox is paused, as one sentence for the UI. */
export function pauseReasonText(mb: MailboxPauseInfo, t: Record<TranslationKey, string>): string {
  if (mb.paused_reason === 'high_bounce_rate') {
    // Paused before the numbers were recorded
    if (mb.paused_bounce_rate == null || mb.paused_total_count == null) {
      return t['mailboxPause.reasonBounceNoNumbers'].replace('{limit}', String(BOUNCE_PAUSE_THRESHOLD_PERCENT))
    }
    return t['mailboxPause.reasonBounce']
      .replace('{rate}', (Number(mb.paused_bounce_rate) * 100).toFixed(1))
      .replace('{bounced}', String(mb.paused_bounced_count ?? 0))
      .replace('{total}', String(mb.paused_total_count))
      .replace('{limit}', String(BOUNCE_PAUSE_THRESHOLD_PERCENT))
  }
  return t['mailboxPause.reasonUnknown']
}

/** "since <date>" suffix, or empty when the pause time is unknown. */
export function pausedSinceText(mb: MailboxPauseInfo, t: Record<TranslationKey, string>): string {
  if (!mb.paused_at) return ''
  return t['mailboxPause.since'].replace('{date}', new Date(mb.paused_at).toLocaleString())
}

/** When sending is scheduled to restart, or empty when it is not. */
export function resumesAtText(mb: MailboxPauseInfo, t: Record<TranslationKey, string>): string {
  if (!mb.resume_at) return ''
  const at = new Date(mb.resume_at)
  if (Number.isNaN(at.getTime())) return ''
  return t['mailboxPause.resumesAt'].replace('{date}', at.toLocaleString())
}
