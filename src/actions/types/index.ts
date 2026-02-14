// ─── Box Types ───────────────────────────────────────────────────────────────

export type BoxType = 'text' | 'image' | 'graphic'

export type GraphicShape = 'line' | 'dotted-line' | 'rect-frame' | 'rect-filled'

export interface Position {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

/** A box on either the template or a resume */
export interface Box {
  id: string
  type: BoxType
  // Content: text string, image URL, or GraphicShape name
  content: string
  // Layout within its parent resume/template
  position: Position
  size: Size
  // Transform
  rotation: number   // degrees, default 0
  // Linking
  linkGroupId: string | null
  // Meta
  createdAt: string
  updatedAt: string
}

// ─── Resume Types ─────────────────────────────────────────────────────────────

export interface Resume {
  id: string
  userId: string
  title: string
  boxes: Box[]
  createdAt: string
  updatedAt: string
}

// ─── Template Types ───────────────────────────────────────────────────────────

/** The left-side master template */
export interface TemplateResume {
  id: string
  userId: string
  boxes: TemplateBox[]
  createdAt: string
  updatedAt: string
}

export interface TemplateBox extends Box {
  /** IDs of resumes that have a box linked to this template box's linkGroupId */
  linkedResumeIds: string[]
}

// ─── Link Group ───────────────────────────────────────────────────────────────

/** Tracks which boxes across resumes share a link group */
export interface LinkGroup {
  id: string
  userId: string
  templateBoxId: string
  resumeBoxMap: Record<string, string> // resumeId -> boxId
  createdAt: string
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type ToolMode = 'select' | 'text' | 'image' | 'link' | 'graphic'

export interface AppState {
  toolMode: ToolMode
  selectedBoxIds: string[]
  expandedResumeId: string | null
  highlightedLinkGroupId: string | null
  draggedTemplateBoxId: string | null
}

// ─── Supabase DB Row types ────────────────────────────────────────────────────

export interface DbResume {
  id: string
  user_id: string
  title: string
  boxes: Box[]
  created_at: string
  updated_at: string
}

export interface DbTemplate {
  id: string
  user_id: string
  boxes: TemplateBox[]
  created_at: string
  updated_at: string
}

export interface DbLinkGroup {
  id: string
  user_id: string
  template_box_id: string
  resume_box_map: Record<string, string>
  created_at: string
}
