// Fictional agent transcripts and timelines for the run detail page.
import type { AgentKind, Run } from './types'
import { rng } from './seed'

export type Block =
  | { t: 'user'; who: string; text: string }
  | { t: 'agent'; parts: (string | string[])[] }
  | { t: 'thinking'; text: string }
  | { t: 'tool'; name: string; args: string; out: string }
  | { t: 'worked'; secs: number }
  | { t: 'approval'; who: string; text: string }
  | { t: 'payload'; lines: string[] }

export interface Lane {
  agent: AgentKind
  bars: { start: number; end: number; done: boolean }[]
}

const SUB: Record<AgentKind, AgentKind[]> = {
  foreman: ['triage', 'spec', 'implementation', 'code-review'],
  implementation: ['implementation', 'code-review'],
  'code-review': ['code-review'],
  spec: ['triage', 'spec'],
  triage: ['triage'],
  design: ['design'],
}

export function agentsInRun(run: Run): AgentKind[] {
  const list = run.agent === 'foreman' ? ['foreman' as AgentKind, ...SUB.foreman] : run.agent === 'implementation' ? ['foreman' as AgentKind, ...SUB.implementation] : ['foreman' as AgentKind, run.agent]
  return Array.from(new Set(list))
}

// Bars are in minutes from the run start.
export function timeline(run: Run): { lanes: Lane[]; total: number; idle: { at: number; label: string } | null } {
  const agents = agentsInRun(run)
  const r = rng(run.id.charCodeAt(1) * 31 + run.id.length)
  const total = Math.max(12, run.durationMin)
  const lanes: Lane[] = []
  let cursor = total * 0.08
  agents.forEach((a, i) => {
    if (a === 'foreman') {
      lanes.push({ agent: a, bars: [{ start: total * 0.03, end: total * 0.86, done: run.status !== 'running' }, { start: total * 0.95, end: total * 0.985, done: run.status === 'complete' }] })
      return
    }
    const len = (total * 0.7) / Math.max(1, agents.length - 1) * (0.7 + r() * 0.5)
    const start = cursor
    const end = Math.min(total * 0.9, start + len)
    cursor = end + total * 0.02
    const running = run.status === 'running' && i === agents.length - 1
    lanes.push({ agent: a, bars: [{ start, end: running ? start + (end - start) * run.progress : end, done: !running }] })
  })
  const idle = run.agent === 'foreman' && run.durationMin > 20 ? { at: total * 0.9, label: 'Idle for 1d 1h' } : null
  return { lanes, total, idle }
}

export function transcript(run: Run, owner: string): Record<AgentKind, Block[]> {
  const out = {} as Record<AgentKind, Block[]>
  for (const a of agentsInRun(run)) out[a] = blocksFor(a, run, owner)
  return out
}

function blocksFor(agent: AgentKind, run: Run, owner: string): Block[] {
  const title = run.title
  if (run.trigger && agent === 'foreman') {
    const tr = run.trigger
    return [
      {
        t: 'payload',
        lines: [
          'You have been triggered by a factory automation.',
          `Provider: ${tr.provider}`,
          `Event kind: ${tr.event}`,
          `Delivery ID: ${tr.deliveryId}`,
          `Automation ID: ${tr.automationId}`,
          '## Slack metadata:',
          `Channel ID: ${tr.channelId}`,
          `Reply thread timestamp: ${tr.threadTs}`,
          `Requester Slack user ID: ${tr.requester}`,
          `Requester Slack mention format: <@${tr.requester}>`,
          'To mention the requester by display name in Slack, write the mention format exactly in your final response. Slack will render it as their display name.',
        ],
      },
      { t: 'worked', secs: 12 },
      { t: 'thinking', text: 'The meeting notes are in the thread. I should summarise decisions and owners, not every remark, and leave out personal details.' },
      { t: 'tool', name: 'slack.read_thread', args: `channel=${tr.channelId} ts=${tr.threadTs}`, out: '48 messages, 3 attachments' },
      { t: 'agent', parts: ['Summary posted in the thread:', ['Pilot extended to two more departments from January.', 'Client wants the PDF export before the next workshop (IMP-421).', 'Open question: SSO via Entra ID, owner Mira.'], 'I created no tickets; IMP-421 already covers the export.'] },
    ]
  }
  switch (agent) {
    case 'foreman':
      return [
        { t: 'user', who: owner, text: `${title}. Please take this through the factory and keep me posted in the thread.` },
        { t: 'worked', secs: 5 },
        { t: 'thinking', text: 'Cheapest path first: check for duplicates, then ask for a spec only if scope is unclear.' },
        { t: 'tool', name: 'linear.search_issues', args: `query="${title.slice(0, 40)}"`, out: '1 related issue found, no duplicate' },
        { t: 'agent', parts: ['I’ll check the approval and the current state of the branch, then route the work accordingly.'] },
        { t: 'worked', secs: 51 },
        { t: 'approval', who: 'Elena Maier', text: 'approved the spec · 6 min' },
        { t: 'agent', parts: [`The spec is approved with no requested changes. I handed implementation to the implementation agent and code review to the review agent. Status is updated in Linear and in the original thread.`] },
        { t: 'agent', parts: ['Next step: the PR needs one human review before merge. The factory task stays open until then.'] },
      ]
    case 'triage':
      return [
        { t: 'worked', secs: 8 },
        { t: 'tool', name: 'linear.search_issues', args: 'similar to request', out: 'No duplicates above 0.8 similarity' },
        { t: 'agent', parts: ['Classified as **feature**, priority **medium**.', ['Project: matched from the request text', `Owner: ${owner}`, 'Labels: factory, needs-spec']] },
      ]
    case 'spec':
      return [
        { t: 'worked', secs: 34 },
        { t: 'agent', parts: ['Spec drafted:', ['Problem: users cannot do this today without support.', 'Scope: one screen, one API endpoint, German and English copy.', 'Out of scope: mobile layout.', 'Acceptance: e2e test plus a screen recording.'], 'Waiting for the requester to approve.'] },
      ]
    case 'implementation':
      return [
        { t: 'worked', secs: 41 },
        { t: 'tool', name: 'git.checkout', args: `-b feat/${run.id}`, out: 'Switched to a new branch' },
        { t: 'tool', name: 'bash', args: 'npm test -- --changed', out: '42 passed, 0 failed (6.1s)' },
        {
          t: 'agent',
          parts: [
            'Changes made:',
            ['Updated `src/features/filters/DepartmentFilter.tsx`', 'Added `src/api/departments.ts` with a typed client', 'Deleted `src/legacy/filter_old.ts`, which only covered the removed dropdown'],
            'The diff contains 3 files, 1 insertion block and 63 deletions, with no runtime changes outside the feature flag. Passed:',
            ['`npm test -- --changed` (42 passed)', '`npm run lint` (0 issues)', '`npm run typecheck`', 'Screen recording attached to the PR'],
          ],
        },
      ]
    case 'code-review':
      return [
        { t: 'worked', secs: 27 },
        { t: 'tool', name: 'github.get_diff', args: 'pull request', out: '3 files changed' },
        { t: 'agent', parts: ['**Verdict: approve with one finding.**', ['Medium: missing loading state when the department list is empty.'], 'Routed the finding back to implementation. A human review is still required before merge.'] },
      ]
    case 'design':
      return [
        { t: 'worked', secs: 22 },
        { t: 'agent', parts: ['I asked the requester two questions about the user story and built three variants in Figma:', ['A: calendar first', 'B: list of open slots', 'C: suggested slot with one-click confirm'], 'Variant C fits the “book in under 30 seconds” goal best.'] },
      ]
  }
}
