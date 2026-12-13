'use client'

import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { getCampaigns } from '@/lib/api'
import { queryKeys } from '@/lib/queryKeys'
import { useTranslations } from '@/hooks/useTranslations'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface Campaign {
  id: string
  name: string
  status: 'active' | 'paused' | 'completed' | 'draft' | 'pending_mailbox_approval'
  send_on_weekends?: boolean
  is_warmup?: boolean
  target_group?: { name: string }
  campaign_sequences?: { sequence: { name: string } | null }[]
  created_at: string
  contacts_count?: number
  steps_executed?: number
  steps_total?: number
  replies_count?: number
  positive_replies_count?: number
}

export default function CampaignsPage() {
  const t = useTranslations()
  const router = useRouter()

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.campaigns.all,
    queryFn: () => getCampaigns(),
  })

  const campaigns: Campaign[] = data?.campaigns || data || []

  const statusLabel = (status: Campaign['status']) => {
    const map: Record<Campaign['status'], string> = {
      active: t['campaigns.active'],
      paused: t['campaigns.paused'],
      completed: t['campaigns.completed'],
      draft: t['campaigns.draft'],
      pending_mailbox_approval: t['campaigns.pendingMailboxApproval'],
    }
    return map[status] ?? status
  }

  return (
    <div>
      <PageHeader
        title={t['campaigns.title']}
        action={
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={() => router.push('/campaigns/new')}
          >
            <Plus className="h-4 w-4 mr-2" />
            {t['campaigns.new']}
          </Button>
        }
      />

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <EmptyState
          title={t['campaigns.noCampaigns']}
          description={t['campaigns.noCampaignsDesc']}
          action={
            <Button
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              onClick={() => router.push('/campaigns/new')}
            >
              <Plus className="h-4 w-4 mr-2" />
              {t['campaigns.new']}
            </Button>
          }
        />
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.name']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.status']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.contacts']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.progress']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.totalReplies']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.positiveRepliesColumn']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.targetGroup']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.sequence']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['campaigns.sendOnWeekends']}
                </TableHead>
                <TableHead className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {t['common.createdAt']}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((campaign) => (
                <TableRow
                  key={campaign.id}
                  className="cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => router.push(`/campaigns/${campaign.id}`)}
                >
                  <TableCell className="font-medium text-slate-900">
                    {campaign.name?.trim() || '—'}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={campaign.status}
                      label={statusLabel(campaign.status)}
                    />
                  </TableCell>
                  <TableCell className="text-slate-700 text-sm tabular-nums">
                    {campaign.contacts_count ?? 0}
                  </TableCell>
                  <TableCell className="text-slate-600 text-sm min-w-[9rem]">
                    <p className="font-medium tabular-nums text-slate-900">
                      {campaign.steps_executed ?? 0} / {campaign.steps_total ?? 0}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                      {t['campaigns.stepsExecutedDetail']
                        .replace('{executed}', String(campaign.steps_executed ?? 0))
                        .replace('{total}', String(campaign.steps_total ?? 0))}
                    </p>
                  </TableCell>
                  <TableCell className="text-slate-700 text-sm tabular-nums">
                    {campaign.replies_count ?? 0}
                  </TableCell>
                  <TableCell className="text-slate-700 text-sm tabular-nums">
                    {campaign.positive_replies_count ?? 0}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {campaign.target_group?.name ?? '—'}
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {campaign.campaign_sequences?.[0]?.sequence?.name ?? '—'}
                  </TableCell>
                  <TableCell className="text-slate-600 text-sm whitespace-nowrap">
                    <Badge variant="outline" className="font-normal border-slate-200 text-slate-700">
                      {campaign.send_on_weekends
                        ? t['campaigns.sendOnWeekendsOn']
                        : t['campaigns.sendOnWeekendsOff']}
                    </Badge>
                    {campaign.is_warmup && (
                      <Badge variant="outline" className="ml-1.5 font-normal border-amber-200 text-amber-700">
                        {t['campaigns.warmupBadge']}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm whitespace-nowrap">
                    {new Date(campaign.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
