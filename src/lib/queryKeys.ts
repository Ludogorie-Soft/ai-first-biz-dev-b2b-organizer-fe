export const queryKeys = {
  admin: {
    pendingMailboxes: ['admin', 'pending-mailboxes'] as const,
    mailboxLimits: ['admin', 'mailbox-limits'] as const,
    jobs: (status: string) => ['admin', 'jobs', status] as const,
    campaign: (id: string) => ['admin', 'campaign', id] as const,
    users: ['admin', 'users'] as const,
  },
  campaigns: {
    all: ['campaigns'] as const,
    single: (id: string) => ['campaigns', id] as const,
    stats: (id: string) => ['campaigns', id, 'stats'] as const,
    emailLogs: (id: string, params?: object) => ['campaigns', id, 'email-logs', params] as const,
  },
  sequences: {
    all: ['sequences'] as const,
    single: (id: string) => ['sequences', id] as const,
  },
  targetGroups: {
    all: ['target-groups'] as const,
    single: (id: string) => ['target-groups', id] as const,
  },
  leads: {
    all: (params?: object) => ['leads', params] as const,
  },
  mailboxes: {
    all: ['mailboxes'] as const,
  },
  company: {
    profile: ['company'] as const,
    users: ['company', 'users'] as const,
  },
  org: {
    invitations: ['org', 'invitations'] as const,
    members: ['org', 'members'] as const,
  },
}
