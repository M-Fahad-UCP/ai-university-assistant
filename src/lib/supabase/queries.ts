import { createClient } from "./server";
import type {
  Chat,
  Message,
  TimetableEntry,
  Assignment,
  UploadedPDF,
  Profile,
  ChatType,
} from "@/types";

// ============================================================
// PROFILE
// ============================================================
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Omit<Profile, "id" | "email" | "created_at" | "updated_at">>
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();
  return { data, error };
}

// ============================================================
// CHATS
// ============================================================
export async function getUserChats(userId: string): Promise<Chat[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("chats")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  return data ?? [];
}

export async function createChat(
  userId: string,
  title: string,
  chatType: ChatType = "general",
  pdfId?: string
): Promise<Chat | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("chats")
    .insert({ user_id: userId, title, chat_type: chatType, pdf_id: pdfId ?? null })
    .select()
    .single();
  return data;
}

export async function updateChatTitle(chatId: string, title: string) {
  const supabase = await createClient();
  return supabase.from("chats").update({ title }).eq("id", chatId);
}

export async function deleteChat(chatId: string) {
  const supabase = await createClient();
  return supabase.from("chats").delete().eq("id", chatId);
}

// ============================================================
// MESSAGES
// ============================================================
export async function getChatMessages(chatId: string): Promise<Message[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select("*")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });
  return data ?? [];
}

export async function saveMessage(
  chatId: string,
  userId: string,
  role: "user" | "assistant",
  content: string,
  tokensUsed = 0
): Promise<Message | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .insert({ chat_id: chatId, user_id: userId, role, content, tokens_used: tokensUsed })
    .select()
    .single();
  return data;
}

// ============================================================
// TIMETABLE
// ============================================================
export async function getTimetableEntries(userId: string): Promise<TimetableEntry[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("timetable_entries")
    .select("*")
    .eq("user_id", userId)
    .order("day_of_week")
    .order("start_time");
  return data ?? [];
}

export async function createTimetableEntry(
  userId: string,
  entry: Omit<TimetableEntry, "id" | "user_id" | "created_at" | "updated_at">
): Promise<TimetableEntry | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("timetable_entries")
    .insert({ ...entry, user_id: userId })
    .select()
    .single();
  return data;
}

export async function updateTimetableEntry(
  entryId: string,
  updates: Partial<Omit<TimetableEntry, "id" | "user_id" | "created_at" | "updated_at">>
) {
  const supabase = await createClient();
  return supabase.from("timetable_entries").update(updates).eq("id", entryId);
}

export async function deleteTimetableEntry(entryId: string) {
  const supabase = await createClient();
  return supabase.from("timetable_entries").delete().eq("id", entryId);
}

// ============================================================
// ASSIGNMENTS
// ============================================================
export async function getAssignments(userId: string): Promise<Assignment[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("assignments")
    .select("*")
    .eq("user_id", userId)
    .order("due_date", { ascending: true, nullsFirst: false });
  return data ?? [];
}

export async function createAssignment(
  userId: string,
  assignment: Omit<Assignment, "id" | "user_id" | "created_at" | "updated_at">
): Promise<Assignment | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("assignments")
    .insert({ ...assignment, user_id: userId })
    .select()
    .single();
  return data;
}

export async function updateAssignment(
  assignmentId: string,
  updates: Partial<Omit<Assignment, "id" | "user_id" | "created_at" | "updated_at">>
) {
  const supabase = await createClient();
  return supabase.from("assignments").update(updates).eq("id", assignmentId);
}

// ============================================================
// PDFs
// ============================================================
export async function getUserPDFs(userId: string): Promise<UploadedPDF[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("uploaded_pdfs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getPDFById(pdfId: string): Promise<UploadedPDF | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("uploaded_pdfs")
    .select("*")
    .eq("id", pdfId)
    .single();
  return data;
}
