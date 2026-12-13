'use client'

import { useQuery } from '@tanstack/react-query'
import { getMailboxes, getSequences } from '@/lib/api'
import { queryKeys } from '@/lib/queryKeys'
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
  const sequences = sequencesData?.sequences || sequencesData || []

  const completion = {
    mailbox: mailboxes.length > 0,
    sequence: sequences.length > 0,
  }

  const isComplete = completion.mailbox && completion.sequence

  return { isLoading, isComplete, completion }
}
