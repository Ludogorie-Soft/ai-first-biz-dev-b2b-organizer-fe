'use client'

import { useQuery } from '@tanstack/react-query'
import { getMailboxes, getSequences } from '@/lib/api'
import { queryKeys } from '@/lib/queryKeys'
import { sequenceStepCount } from '@/lib/sequenceSteps'
import { useCompanyStore } from '@/stores/companyStore'

export function useSetupStatus() {
  const activeCompanyId = useCompanyStore((s) => s.activeCompanyId)

  const { data: mailboxesData, isLoading: mailboxesLoading } = useQuery({
    queryKey: [...queryKeys.mailboxes.all, activeCompanyId],
    queryFn: getMailboxes,
    enabled: !!activeCompanyId,
  })

  const { data: sequencesData, isLoading: sequencesLoading } = useQuery({
    queryKey: [...queryKeys.sequences.all, activeCompanyId],
    queryFn: getSequences,
    enabled: !!activeCompanyId,
  })

  const isLoading = !activeCompanyId || mailboxesLoading || sequencesLoading

  const mailboxes = mailboxesData?.mailboxes || mailboxesData || []
  const sequences: { id: string; sequence_steps?: unknown[] | null; step_count?: number | null }[] =
    sequencesData?.sequences || sequencesData || []

  const sequenceWithStep = sequences.some((seq) => sequenceStepCount(seq) > 0)
  const sequenceNeedingStep = sequences.find((seq) => sequenceStepCount(seq) === 0)

  const completion = {
    mailbox: mailboxes.length > 0,
    sequence: sequenceWithStep,
  }

  const isComplete = completion.mailbox && completion.sequence
  const sequenceHref = sequenceNeedingStep
    ? `/sequences/${sequenceNeedingStep.id}`
    : '/sequences/new'

  return { isLoading, isComplete, completion, sequenceHref }
}
