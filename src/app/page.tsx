import * as db from '@/actions/lib/db'
import { AppProvider } from '@/hooks/useAppState'
import Workspace from '@/components/Workspace'
import type { TemplateBox } from '@/actions/types'

// While using the fake DB, we use a fixed demo user.
// When you switch to Supabase, replace this with:
//   import { createServerSupabaseClient } from '@/lib/supabase-server'
//   const { data: { user } } = await createServerSupabaseClient().auth.getUser()
//   const userId = user?.id ?? redirect('/login')
const DEMO_USER = 'demo-user-local'

export default async function HomePage() {
  const [templateRow, resumes, linkGroups] = await Promise.all([
    db.getTemplate(DEMO_USER).catch(() => null),
    db.getResumes(DEMO_USER).catch(() => []),
    db.getLinkGroups(DEMO_USER).catch(() => []),
  ])

  const template = templateRow
    ? { id: templateRow.id as string, boxes: (templateRow.boxes ?? []) as TemplateBox[] }
    : null

  return (
    <AppProvider
      userId={DEMO_USER}
      initialTemplate={template}
      initialResumes={resumes}
      initialLinkGroups={linkGroups}
    >
      <Workspace />
    </AppProvider>
  )
}
