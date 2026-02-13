import { createClient } from './supabase'
import type { Resume, TemplateBox, LinkGroup, Box } from '@/actions/types'
import { now } from './utils'

export * from './db.fake'

// ─── Template ────────────────────────────────────────────────────────────────

// export async function getTemplate(userId: string) {
//   const supabase = createClient()
//   const { data, error } = await supabase
//     .from('templates')
//     .select('*')
//     .eq('user_id', userId)
//     .single()

//   if (error && error.code !== 'PGRST116') throw error
//   return data
// }

// export async function upsertTemplate(userId: string, boxes: TemplateBox[]) {
//   const supabase = createClient()
//   const { data, error } = await supabase
//     .from('templates')
//     .upsert({ user_id: userId, boxes, updated_at: now() }, { onConflict: 'user_id' })
//     .select()
//     .single()

//   if (error) throw error
//   return data
// }

// // ─── Resumes ─────────────────────────────────────────────────────────────────

// export async function getResumes(userId: string): Promise<Resume[]> {
//   const supabase = createClient()
//   const { data, error } = await supabase
//     .from('resumes')
//     .select('*')
//     .eq('user_id', userId)
//     .order('created_at', { ascending: true })

//   if (error) throw error
//   return (data ?? []).map(row => ({
//     id: row.id,
//     userId: row.user_id,
//     title: row.title,
//     boxes: row.boxes as Box[],
//     createdAt: row.created_at,
//     updatedAt: row.updated_at,
//   }))
// }

// export async function createResume(userId: string, title = 'Untitled Resume'): Promise<Resume> {
//   const supabase = createClient()
//   const { data, error } = await supabase
//     .from('resumes')
//     .insert({ user_id: userId, title, boxes: [] })
//     .select()
//     .single()

//   if (error) throw error
//   return {
//     id: data.id,
//     userId: data.user_id,
//     title: data.title,
//     boxes: data.boxes as Box[],
//     createdAt: data.created_at,
//     updatedAt: data.updated_at,
//   }
// }

// export async function updateResume(resumeId: string, updates: Partial<Pick<Resume, 'title' | 'boxes'>>) {
//   const supabase = createClient()
//   const payload: Record<string, unknown> = { updated_at: now() }
//   if (updates.title !== undefined) payload.title = updates.title
//   if (updates.boxes !== undefined) payload.boxes = updates.boxes

//   const { error } = await supabase
//     .from('resumes')
//     .update(payload)
//     .eq('id', resumeId)

//   if (error) throw error
// }

// export async function deleteResume(resumeId: string) {
//   const supabase = createClient()
//   const { error } = await supabase
//     .from('resumes')
//     .delete()
//     .eq('id', resumeId)

//   if (error) throw error
// }

// // ─── Link Groups ─────────────────────────────────────────────────────────────

// export async function getLinkGroups(userId: string): Promise<LinkGroup[]> {
//   const supabase = createClient()
//   const { data, error } = await supabase
//     .from('link_groups')
//     .select('*')
//     .eq('user_id', userId)

//   if (error) throw error
//   return (data ?? []).map(row => ({
//     id: row.id,
//     userId: row.user_id,
//     templateBoxId: row.template_box_id,
//     resumeBoxMap: row.resume_box_map as Record<string, string>,
//     createdAt: row.created_at,
//   }))
// }

// export async function createLinkGroup(
//   userId: string,
//   templateBoxId: string,
//   initialResumeBoxMap: Record<string, string> = {}
// ): Promise<LinkGroup> {
//   const supabase = createClient()
//   const { data, error } = await supabase
//     .from('link_groups')
//     .insert({ user_id: userId, template_box_id: templateBoxId, resume_box_map: initialResumeBoxMap })
//     .select()
//     .single()

//   if (error) throw error
//   return {
//     id: data.id,
//     userId: data.user_id,
//     templateBoxId: data.template_box_id,
//     resumeBoxMap: data.resume_box_map as Record<string, string>,
//     createdAt: data.created_at,
//   }
// }

// export async function updateLinkGroup(linkGroupId: string, resumeBoxMap: Record<string, string>) {
//   const supabase = createClient()
//   const { error } = await supabase
//     .from('link_groups')
//     .update({ resume_box_map: resumeBoxMap })
//     .eq('id', linkGroupId)

//   if (error) throw error
// }

// export async function deleteLinkGroup(linkGroupId: string) {
//   const supabase = createClient()
//   const { error } = await supabase
//     .from('link_groups')
//     .delete()
//     .eq('id', linkGroupId)

//   if (error) throw error
// }
