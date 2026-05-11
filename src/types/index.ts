// ============================================================
// Core domain types for AI University Assistant
// ============================================================

export type ChatType = "general" | "pdf" | "timetable" | "assignment";
export type MessageRole = "user" | "assistant" | "system";
export type PDFStatus = "pending" | "processing" | "done" | "error";
export type AssignmentStatus = "todo" | "in_progress" | "done";
export type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  university: string | null;
  course: string | null;
  year: number | null;
  created_at: string;
  updated_at: string;
}

export interface Chat {
  id: string;
  user_id: string;
  title: string;
  chat_type: ChatType;
  pdf_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  chat_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  tokens_used: number;
  created_at: string;
}

export interface UploadedPDF {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  extracted_text: string | null;
  chunk_count: number;
  processing_status: PDFStatus;
  created_at: string;
}

export interface TimetableEntry {
  id: string;
  user_id: string;
  subject: string;
  lecturer: string | null;
  room: string | null;
  day_of_week: DayOfWeek;
  start_time: string; // HH:MM format
  end_time: string;
  semester: string | null;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  subject: string | null;
  due_date: string | null;
  status: AssignmentStatus;
  ai_suggestions: string | null;
  created_at: string;
  updated_at: string;
}

// UI-only types
export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  created_at: string;
  isStreaming?: boolean;
}

export interface AssignmentIdea {
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  estimatedTime: string;
}

export interface TimetableQueryResult {
  day: string;
  entries: TimetableEntry[];
  message: string;
}

// API response shapes
export interface ApiResponse<T = unknown> {
  data: T | null;
  error: string | null;
}

export interface ChatApiRequest {
  message: string;
  chatId?: string;
  chatType?: ChatType;
  pdfId?: string;
  timetableContext?: TimetableEntry[];
}

export interface PDFUploadResponse {
  pdfId: string;
  fileName: string;
  chunkCount: number;
  extractedLength: number;
}
