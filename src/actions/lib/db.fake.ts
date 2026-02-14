/**
 * Fake in-memory database — drop-in replacement for the Supabase db.ts.
 * Data lives in module-level Maps and survives across requests within one
 * Next.js dev-server process (hot-reload will reset it, which is fine for
 * development). Swap back to db.ts by changing the import in db.ts.
 */

import type { Resume, TemplateBox, LinkGroup } from '@/actions/types'
import { generateId, now } from './utils'

// ─── Store ────────────────────────────────────────────────────────────────────

interface TemplateRow {
  id: string
  user_id: string
  boxes: TemplateBox[]
  created_at: string
  updated_at: string
}

const templates = new Map<string, TemplateRow>()       // keyed by user_id
const resumes   = new Map<string, Resume>()             // keyed by resume id
const linkGroups = new Map<string, LinkGroup>()         // keyed by link group id

// ─── Seed data ────────────────────────────────────────────────────────────────
// Pre-populate so the app isn't completely empty on first load.

const DEMO_USER = 'demo-user-local'

function seed() {
  if (templates.has(DEMO_USER)) return   // already seeded

  templates.set(DEMO_USER, {
    id: generateId(),
    user_id: DEMO_USER,
    boxes: [
      {
        id: 'tbox-1',
        type: 'text',
        content: 'Software Engineer with 5+ years building scalable web applications.',
        position: { x: 16, y: 16 },
        size: { width: 280, height: 70 },
        linkGroupId: null,
        linkedResumeIds: [],
        createdAt: now(),
        updatedAt: now(),
        rotation: 0,
      },
      {
        id: 'tbox-2',
        type: 'text',
        content: 'Skills: TypeScript, React, Next.js, Node.js, PostgreSQL',
        position: { x: 16, y: 102 },
        size: { width: 280, height: 60 },
        linkGroupId: null,
        linkedResumeIds: [],
        createdAt: now(),
        updatedAt: now(),
        rotation: 0,
      },
    ],
    created_at: now(),
    updated_at: now(),
  })

  const r1: Resume = {
    id: 'resume-1',
    userId: DEMO_USER,
    title: 'Frontend Role',
    boxes: [],
    createdAt: now(),
    updatedAt: now(),
  }
  const r2: Resume = {
    id: 'resume-2',
    userId: DEMO_USER,
    title: 'Full-Stack Role',
    boxes: [],
    createdAt: now(),
    updatedAt: now(),
  }
  resumes.set(r1.id, r1)
  resumes.set(r2.id, r2)
}

seed()

// ─── Template ─────────────────────────────────────────────────────────────────

export async function getTemplate(userId: string) {
  return templates.get(userId) ?? null
}

export async function upsertTemplate(userId: string, boxes: TemplateBox[]) {
  const existing = templates.get(userId)
  const row: TemplateRow = existing
    ? { ...existing, boxes, updated_at: now() }
    : { id: generateId(), user_id: userId, boxes, created_at: now(), updated_at: now() }
  templates.set(userId, row)
  return row
}

// ─── Resumes ──────────────────────────────────────────────────────────────────

export async function getResumes(userId: string): Promise<Resume[]> {
  return [...resumes.values()]
    .filter(r => r.userId === userId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function createResume(userId: string, title = 'Untitled Resume'): Promise<Resume> {
  const resume: Resume = {
    id: generateId(),
    userId,
    title,
    boxes: [],
    createdAt: now(),
    updatedAt: now(),
  }
  resumes.set(resume.id, resume)
  return resume
}

export async function updateResume(
  resumeId: string,
  updates: Partial<Pick<Resume, 'title' | 'boxes'>>
) {
  const existing = resumes.get(resumeId)
  if (!existing) return
  resumes.set(resumeId, { ...existing, ...updates, updatedAt: now() })
}

export async function deleteResume(resumeId: string) {
  resumes.delete(resumeId)
}

// ─── Link Groups ──────────────────────────────────────────────────────────────

export async function getLinkGroups(userId: string): Promise<LinkGroup[]> {
  return [...linkGroups.values()].filter(lg => lg.userId === userId)
}

export async function createLinkGroup(
  userId: string,
  templateBoxId: string,
  initialResumeBoxMap: Record<string, string> = {}
): Promise<LinkGroup> {
  const lg: LinkGroup = {
    id: generateId(),
    userId,
    templateBoxId,
    resumeBoxMap: initialResumeBoxMap,
    createdAt: now(),
  }
  linkGroups.set(lg.id, lg)
  return lg
}

export async function updateLinkGroup(
  linkGroupId: string,
  resumeBoxMap: Record<string, string>
) {
  const existing = linkGroups.get(linkGroupId)
  if (!existing) return
  linkGroups.set(linkGroupId, { ...existing, resumeBoxMap })
}

export async function deleteLinkGroup(linkGroupId: string) {
  linkGroups.delete(linkGroupId)
}