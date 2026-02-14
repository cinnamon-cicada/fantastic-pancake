'use client'

import React, { createContext, useContext, useReducer, useCallback } from 'react'
import type { Resume, TemplateBox, LinkGroup, ToolMode, Box, GraphicShape } from '@/actions/types'
import { generateId, now } from '@/actions/lib/utils'
import * as db from '@/actions/lib/db'

// ─── State ───────────────────────────────────────────────────────────────────

interface State {
  userId: string | null
  template: { id: string; boxes: TemplateBox[] } | null
  resumes: Resume[]
  linkGroups: LinkGroup[]
  // UI
  toolMode: ToolMode
  selectedBoxIds: string[]
  expandedResumeId: string | null
  highlightedLinkGroupId: string | null
  draggedTemplateBoxId: string | null
  isLoading: boolean
}

const initialState: State = {
  userId: null,
  template: null,
  resumes: [],
  linkGroups: [],
  toolMode: 'select',
  selectedBoxIds: [],
  expandedResumeId: null,
  highlightedLinkGroupId: null,
  draggedTemplateBoxId: null,
  isLoading: true,
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'INIT'; userId: string; template: State['template']; resumes: Resume[]; linkGroups: LinkGroup[] }
  | { type: 'SET_TOOL'; mode: ToolMode }
  | { type: 'SET_EXPANDED_RESUME'; resumeId: string | null }
  | { type: 'SET_HIGHLIGHTED_LINK_GROUP'; linkGroupId: string | null }
  | { type: 'SET_DRAGGED_TEMPLATE_BOX'; boxId: string | null }
  | { type: 'SELECT_BOX'; boxId: string; multi: boolean }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'ADD_TEMPLATE_BOX'; box: TemplateBox }
  | { type: 'UPDATE_TEMPLATE_BOX'; boxId: string; updates: Partial<TemplateBox> }
  | { type: 'REMOVE_TEMPLATE_BOX'; boxId: string }
  | { type: 'ADD_RESUME'; resume: Resume }
  | { type: 'UPDATE_RESUME'; resumeId: string; updates: Partial<Resume> }
  | { type: 'REMOVE_RESUME'; resumeId: string }
  | { type: 'ADD_BOX_TO_RESUME'; resumeId: string; box: Box }
  | { type: 'UPDATE_BOX_IN_RESUME'; resumeId: string; boxId: string; updates: Partial<Box> }
  | { type: 'REMOVE_BOX_FROM_RESUME'; resumeId: string; boxId: string }
  | { type: 'ADD_LINK_GROUP'; linkGroup: LinkGroup }
  | { type: 'UPDATE_LINK_GROUP'; linkGroupId: string; resumeBoxMap: Record<string, string> }
  | { type: 'REMOVE_LINK_GROUP'; linkGroupId: string }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'INIT':
      return { ...state, userId: action.userId, template: action.template, resumes: action.resumes, linkGroups: action.linkGroups, isLoading: false }

    case 'SET_TOOL':
      return { ...state, toolMode: action.mode }

    case 'SET_EXPANDED_RESUME':
      return { ...state, expandedResumeId: action.resumeId }

    case 'SET_HIGHLIGHTED_LINK_GROUP':
      return { ...state, highlightedLinkGroupId: action.linkGroupId }

    case 'SET_DRAGGED_TEMPLATE_BOX':
      return { ...state, draggedTemplateBoxId: action.boxId }

    case 'SELECT_BOX':
      if (action.multi) {
        const already = state.selectedBoxIds.includes(action.boxId)
        return {
          ...state,
          selectedBoxIds: already
            ? state.selectedBoxIds.filter(id => id !== action.boxId)
            : [...state.selectedBoxIds, action.boxId],
        }
      }
      return { ...state, selectedBoxIds: [action.boxId] }

    case 'CLEAR_SELECTION':
      return { ...state, selectedBoxIds: [] }

    case 'ADD_TEMPLATE_BOX':
      return state.template
        ? { ...state, template: { ...state.template, boxes: [...state.template.boxes, action.box] } }
        : state

    case 'UPDATE_TEMPLATE_BOX':
      return state.template
        ? {
            ...state,
            template: {
              ...state.template,
              boxes: state.template.boxes.map(b => b.id === action.boxId ? { ...b, ...action.updates } : b),
            },
          }
        : state

    case 'REMOVE_TEMPLATE_BOX':
      return state.template
        ? { ...state, template: { ...state.template, boxes: state.template.boxes.filter(b => b.id !== action.boxId) } }
        : state

    case 'ADD_RESUME':
      return { ...state, resumes: [...state.resumes, action.resume] }

    case 'UPDATE_RESUME':
      return {
        ...state,
        resumes: state.resumes.map(r => r.id === action.resumeId ? { ...r, ...action.updates } : r),
      }

    case 'REMOVE_RESUME':
      return { ...state, resumes: state.resumes.filter(r => r.id !== action.resumeId), expandedResumeId: state.expandedResumeId === action.resumeId ? null : state.expandedResumeId }

    case 'ADD_BOX_TO_RESUME':
      return {
        ...state,
        resumes: state.resumes.map(r =>
          r.id === action.resumeId ? { ...r, boxes: [...r.boxes, action.box] } : r
        ),
      }

    case 'UPDATE_BOX_IN_RESUME':
      return {
        ...state,
        resumes: state.resumes.map(r =>
          r.id === action.resumeId
            ? { ...r, boxes: r.boxes.map(b => b.id === action.boxId ? { ...b, ...action.updates } : b) }
            : r
        ),
      }

    case 'REMOVE_BOX_FROM_RESUME':
      return {
        ...state,
        resumes: state.resumes.map(r =>
          r.id === action.resumeId
            ? { ...r, boxes: r.boxes.filter(b => b.id !== action.boxId) }
            : r
        ),
      }

    case 'ADD_LINK_GROUP':
      return { ...state, linkGroups: [...state.linkGroups, action.linkGroup] }

    case 'UPDATE_LINK_GROUP':
      return {
        ...state,
        linkGroups: state.linkGroups.map(lg =>
          lg.id === action.linkGroupId ? { ...lg, resumeBoxMap: action.resumeBoxMap } : lg
        ),
      }

    case 'REMOVE_LINK_GROUP':
      return { ...state, linkGroups: state.linkGroups.filter(lg => lg.id !== action.linkGroupId) }

    default:
      return state
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextValue {
  state: State
  // UI actions
  setTool: (mode: ToolMode) => void
  setExpandedResume: (resumeId: string | null) => void
  setHighlightedLinkGroup: (linkGroupId: string | null) => void
  setDraggedTemplateBox: (boxId: string | null) => void
  selectBox: (boxId: string, multi?: boolean) => void
  clearSelection: () => void
  // Template actions
  addTemplateBox: (type: 'text' | 'image') => Promise<void>
  updateTemplateBox: (boxId: string, updates: Partial<TemplateBox>) => Promise<void>
  removeTemplateBox: (boxId: string) => Promise<void>
  // Resume actions
  addResume: () => Promise<void>
  updateResume: (resumeId: string, updates: Partial<Pick<Resume, 'title' | 'boxes'>>) => Promise<void>
  removeResume: (resumeId: string) => Promise<void>
  addBoxToResume: (resumeId: string, type: 'text' | 'image') => Promise<void>
  addGraphicToResume: (resumeId: string, shape: GraphicShape) => Promise<void>
  updateBoxInResume: (resumeId: string, boxId: string, updates: Partial<Box>) => Promise<void>
  removeBoxFromResume: (resumeId: string, boxId: string) => Promise<void>
  // Linking
  dropTemplateBoxOnResume: (templateBoxId: string, resumeId: string) => Promise<void>
  unlinkBoxInResume: (resumeId: string, boxId: string) => Promise<void>
  // Helpers
  getLinkGroupForTemplateBox: (templateBoxId: string) => LinkGroup | undefined
  getLinkGroupById: (linkGroupId: string) => LinkGroup | undefined
}

const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

// ─── Provider ────────────────────────────────────────────────────────────────

interface AppProviderProps {
  children: React.ReactNode
  userId: string
  initialTemplate: State['template']
  initialResumes: Resume[]
  initialLinkGroups: LinkGroup[]
}

export function AppProvider({ children, userId, initialTemplate, initialResumes, initialLinkGroups }: AppProviderProps) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    userId,
    template: initialTemplate,
    resumes: initialResumes,
    linkGroups: initialLinkGroups,
    isLoading: false,
  })

  // ── UI ──────────────────────────────────────────────────────────────────────
  const setTool = useCallback((mode: ToolMode) => dispatch({ type: 'SET_TOOL', mode }), [])
  const setExpandedResume = useCallback((resumeId: string | null) => dispatch({ type: 'SET_EXPANDED_RESUME', resumeId }), [])
  const setHighlightedLinkGroup = useCallback((linkGroupId: string | null) => dispatch({ type: 'SET_HIGHLIGHTED_LINK_GROUP', linkGroupId }), [])
  const setDraggedTemplateBox = useCallback((boxId: string | null) => dispatch({ type: 'SET_DRAGGED_TEMPLATE_BOX', boxId }), [])
  const selectBox = useCallback((boxId: string, multi = false) => dispatch({ type: 'SELECT_BOX', boxId, multi }), [])
  const clearSelection = useCallback(() => dispatch({ type: 'CLEAR_SELECTION' }), [])

  // ── Template ────────────────────────────────────────────────────────────────
  const addTemplateBox = useCallback(async (type: 'text' | 'image') => {
    const box: TemplateBox = {
      id: generateId(),
      type,
      content: type === 'text' ? 'New section' : '',
      position: { x: 16, y: (state.template?.boxes.length ?? 0) * 80 + 16 },
      size: { width: 280, height: type === 'text' ? 60 : 120 },
      rotation: 0,
      linkGroupId: null,
      linkedResumeIds: [],
      createdAt: now(),
      updatedAt: now(),
    }
    dispatch({ type: 'ADD_TEMPLATE_BOX', box })
    if (state.template) {
      await db.upsertTemplate(userId, [...(state.template?.boxes ?? []), box])
    } else {
      await db.upsertTemplate(userId, [box])
    }
  }, [state.template, userId])

  const updateTemplateBox = useCallback(async (boxId: string, updates: Partial<TemplateBox>) => {
    dispatch({ type: 'UPDATE_TEMPLATE_BOX', boxId, updates })
    if (!state.template) return
    const newBoxes = state.template.boxes.map(b => b.id === boxId ? { ...b, ...updates } : b)
    await db.upsertTemplate(userId, newBoxes)

    // Propagate content change to all linked resume boxes
    const box = state.template.boxes.find(b => b.id === boxId)
    if (box?.linkGroupId && updates.content !== undefined) {
      const lg = state.linkGroups.find(g => g.id === box.linkGroupId)
      if (lg) {
        for (const [resumeId, boxId2] of Object.entries(lg.resumeBoxMap)) {
          const resume = state.resumes.find(r => r.id === resumeId)
          if (!resume) continue
          const newBoxes2 = resume.boxes.map(b => b.id === boxId2 ? { ...b, content: updates.content! } : b)
          dispatch({ type: 'UPDATE_RESUME', resumeId, updates: { boxes: newBoxes2 } })
          await db.updateResume(resumeId, { boxes: newBoxes2 })
        }
      }
    }
  }, [state.template, state.linkGroups, state.resumes, userId])

  const removeTemplateBox = useCallback(async (boxId: string) => {
    if (!state.template) return
    const box = state.template.boxes.find(b => b.id === boxId)
    // Remove linked boxes from all resumes
    if (box?.linkGroupId) {
      const lg = state.linkGroups.find(g => g.id === box.linkGroupId)
      if (lg) {
        for (const [resumeId, linkedBoxId] of Object.entries(lg.resumeBoxMap)) {
          const resume = state.resumes.find(r => r.id === resumeId)
          if (!resume) continue
          const newBoxes = resume.boxes.filter(b => b.id !== linkedBoxId)
          dispatch({ type: 'UPDATE_RESUME', resumeId, updates: { boxes: newBoxes } })
          await db.updateResume(resumeId, { boxes: newBoxes })
        }
        await db.deleteLinkGroup(lg.id)
        dispatch({ type: 'REMOVE_LINK_GROUP', linkGroupId: lg.id })
      }
    }
    dispatch({ type: 'REMOVE_TEMPLATE_BOX', boxId })
    const newBoxes = state.template.boxes.filter(b => b.id !== boxId)
    await db.upsertTemplate(userId, newBoxes)
  }, [state.template, state.linkGroups, state.resumes, userId])

  // ── Resumes ─────────────────────────────────────────────────────────────────
  const addResume = useCallback(async () => {
    const resume = await db.createResume(userId)
    dispatch({ type: 'ADD_RESUME', resume })
    dispatch({ type: 'SET_EXPANDED_RESUME', resumeId: resume.id })
  }, [userId])

  const updateResume = useCallback(async (resumeId: string, updates: Partial<Pick<Resume, 'title' | 'boxes'>>) => {
    dispatch({ type: 'UPDATE_RESUME', resumeId, updates })
    await db.updateResume(resumeId, updates)
  }, [])

  const removeResume = useCallback(async (resumeId: string) => {
    dispatch({ type: 'REMOVE_RESUME', resumeId })
    await db.deleteResume(resumeId)
    // Clean link groups
    for (const lg of state.linkGroups) {
      if (resumeId in lg.resumeBoxMap) {
        const newMap = { ...lg.resumeBoxMap }
        delete newMap[resumeId]
        dispatch({ type: 'UPDATE_LINK_GROUP', linkGroupId: lg.id, resumeBoxMap: newMap })
        await db.updateLinkGroup(lg.id, newMap)
      }
    }
  }, [state.linkGroups])

  const addBoxToResume = useCallback(async (resumeId: string, type: 'text' | 'image') => {
    const resume = state.resumes.find(r => r.id === resumeId)
    if (!resume) return
    const box: Box = {
      id: generateId(),
      type,
      content: type === 'text' ? 'New text' : '',
      position: { x: 16, y: resume.boxes.length * 80 + 16 },
      size: { width: 280, height: type === 'text' ? 60 : 120 },
      rotation: 0,
      linkGroupId: null,
      createdAt: now(),
      updatedAt: now(),
    }
    const newBoxes = [...resume.boxes, box]
    dispatch({ type: 'UPDATE_RESUME', resumeId, updates: { boxes: newBoxes } })
    await db.updateResume(resumeId, { boxes: newBoxes })
  }, [state.resumes])

  const addGraphicToResume = useCallback(async (resumeId: string, shape: GraphicShape) => {
    const resume = state.resumes.find(r => r.id === resumeId)
    if (!resume) return
    const box: Box = {
      id: generateId(),
      type: 'graphic',
      content: shape,
      position: { x: 40, y: 40 },
      size: { width: shape.includes('line') ? 200 : 160, height: shape.includes('line') ? 20 : 80 },
      rotation: 0,
      linkGroupId: null,
      createdAt: now(),
      updatedAt: now(),
    }
    const newBoxes = [...resume.boxes, box]
    dispatch({ type: 'UPDATE_RESUME', resumeId, updates: { boxes: newBoxes } })
    await db.updateResume(resumeId, { boxes: newBoxes })
  }, [state.resumes])

  const updateBoxInResume = useCallback(async (resumeId: string, boxId: string, updates: Partial<Box>) => {
    const resume = state.resumes.find(r => r.id === resumeId)
    if (!resume) return
    const box = resume.boxes.find(b => b.id === boxId)

    // If modifying content of a linked box → unlink it
    if (box?.linkGroupId && updates.content !== undefined && updates.content !== box.content) {
      const lg = state.linkGroups.find(g => g.id === box.linkGroupId)
      if (lg) {
        const newMap = { ...lg.resumeBoxMap }
        delete newMap[resumeId]
        dispatch({ type: 'UPDATE_LINK_GROUP', linkGroupId: lg.id, resumeBoxMap: newMap })
        await db.updateLinkGroup(lg.id, newMap)
        updates = { ...updates, linkGroupId: null }
      }
    }

    const newBoxes = resume.boxes.map(b => b.id === boxId ? { ...b, ...updates, updatedAt: now() } : b)
    dispatch({ type: 'UPDATE_RESUME', resumeId, updates: { boxes: newBoxes } })
    await db.updateResume(resumeId, { boxes: newBoxes })
  }, [state.resumes, state.linkGroups])

  const removeBoxFromResume = useCallback(async (resumeId: string, boxId: string) => {
    const resume = state.resumes.find(r => r.id === resumeId)
    if (!resume) return
    const box = resume.boxes.find(b => b.id === boxId)
    // Clean up link group entry
    if (box?.linkGroupId) {
      const lg = state.linkGroups.find(g => g.id === box.linkGroupId)
      if (lg) {
        const newMap = { ...lg.resumeBoxMap }
        delete newMap[resumeId]
        dispatch({ type: 'UPDATE_LINK_GROUP', linkGroupId: lg.id, resumeBoxMap: newMap })
        await db.updateLinkGroup(lg.id, newMap)
      }
    }
    const newBoxes = resume.boxes.filter(b => b.id !== boxId)
    dispatch({ type: 'UPDATE_RESUME', resumeId, updates: { boxes: newBoxes } })
    await db.updateResume(resumeId, { boxes: newBoxes })
  }, [state.resumes, state.linkGroups])

  // ── Linking ─────────────────────────────────────────────────────────────────
  const dropTemplateBoxOnResume = useCallback(async (templateBoxId: string, resumeId: string) => {
    const tbox = state.template?.boxes.find(b => b.id === templateBoxId)
    const resume = state.resumes.find(r => r.id === resumeId)
    if (!tbox || !resume) return

    // Create new box in resume
    const newBox: Box = {
      id: generateId(),
      type: tbox.type,
      content: tbox.content,
      position: { x: 16, y: resume.boxes.length * 80 + 16 },
      size: { ...tbox.size },
      rotation: tbox.rotation ?? 0,
      linkGroupId: null, // will update below
      createdAt: now(),
      updatedAt: now(),
    }

    let linkGroupId: string
    let existingLg = tbox.linkGroupId ? state.linkGroups.find(g => g.id === tbox.linkGroupId) : undefined

    if (!existingLg) {
      // Create a link group
      const lg = await db.createLinkGroup(userId, templateBoxId, { [resumeId]: newBox.id })
      dispatch({ type: 'ADD_LINK_GROUP', linkGroup: lg })
      linkGroupId = lg.id
      // Update template box
      dispatch({ type: 'UPDATE_TEMPLATE_BOX', boxId: templateBoxId, updates: { linkGroupId: lg.id, linkedResumeIds: [resumeId] } })
      await db.upsertTemplate(userId, (state.template?.boxes ?? []).map(b => b.id === templateBoxId ? { ...b, linkGroupId: lg.id, linkedResumeIds: [resumeId] } : b))
    } else {
      // Update existing link group
      const newMap = { ...existingLg.resumeBoxMap, [resumeId]: newBox.id }
      dispatch({ type: 'UPDATE_LINK_GROUP', linkGroupId: existingLg.id, resumeBoxMap: newMap })
      await db.updateLinkGroup(existingLg.id, newMap)
      linkGroupId = existingLg.id
      // Update linked resume ids
      const updatedLinkedIds = [...new Set([...(tbox.linkedResumeIds ?? []), resumeId])]
      dispatch({ type: 'UPDATE_TEMPLATE_BOX', boxId: templateBoxId, updates: { linkedResumeIds: updatedLinkedIds } })
      await db.upsertTemplate(userId, (state.template?.boxes ?? []).map(b => b.id === templateBoxId ? { ...b, linkedResumeIds: updatedLinkedIds } : b))
    }

    newBox.linkGroupId = linkGroupId
    const newBoxes = [...resume.boxes, newBox]
    dispatch({ type: 'UPDATE_RESUME', resumeId, updates: { boxes: newBoxes } })
    await db.updateResume(resumeId, { boxes: newBoxes })
  }, [state.template, state.resumes, state.linkGroups, userId])

  const unlinkBoxInResume = useCallback(async (resumeId: string, boxId: string) => {
    const resume = state.resumes.find(r => r.id === resumeId)
    const box = resume?.boxes.find(b => b.id === boxId)
    if (!box?.linkGroupId) return
    const lg = state.linkGroups.find(g => g.id === box.linkGroupId)
    if (lg) {
      const newMap = { ...lg.resumeBoxMap }
      delete newMap[resumeId]
      dispatch({ type: 'UPDATE_LINK_GROUP', linkGroupId: lg.id, resumeBoxMap: newMap })
      await db.updateLinkGroup(lg.id, newMap)
    }
    await updateBoxInResume(resumeId, boxId, { linkGroupId: null })
  }, [state.resumes, state.linkGroups, updateBoxInResume])

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const getLinkGroupForTemplateBox = useCallback((templateBoxId: string) => {
    return state.linkGroups.find(lg => lg.templateBoxId === templateBoxId)
  }, [state.linkGroups])

  const getLinkGroupById = useCallback((linkGroupId: string) => {
    return state.linkGroups.find(lg => lg.id === linkGroupId)
  }, [state.linkGroups])

  const value: AppContextValue = {
    state,
    setTool, setExpandedResume, setHighlightedLinkGroup, setDraggedTemplateBox,
    selectBox, clearSelection,
    addTemplateBox, updateTemplateBox, removeTemplateBox,
    addResume, updateResume, removeResume,
    addBoxToResume, addGraphicToResume, updateBoxInResume, removeBoxFromResume,
    dropTemplateBoxOnResume, unlinkBoxInResume,
    getLinkGroupForTemplateBox, getLinkGroupById,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
