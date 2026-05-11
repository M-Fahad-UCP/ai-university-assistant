import { createEmbedding } from "./openai";
import { chunkText } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

export interface ProcessedPDF {
  extractedText: string;
  chunks: string[];
  chunkCount: number;
}

// Extract text from a PDF buffer using pdf-parse
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return data.text;
}

// Split text into chunks and optionally create embeddings
export async function processPDFText(
  text: string,
  chunkSize = 1000,
  overlap = 200
): Promise<ProcessedPDF> {
  const chunks = chunkText(text, chunkSize, overlap);
  return {
    extractedText: text,
    chunks,
    chunkCount: chunks.length,
  };
}

// Store PDF chunks without embeddings (Groq has no embedding API)
// Chunks are stored as plain text for keyword search / full-text fallback
export async function storePDFChunks(
  pdfId: string,
  userId: string,
  chunks: string[]
): Promise<void> {
  const supabase = await createClient();
  const batchSize = 20;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const rows = batch.map((content, j) => ({
      pdf_id: pdfId,
      user_id: userId,
      chunk_index: i + j,
      content,
      embedding: null,
    }));
    await supabase.from("pdf_chunks").insert(rows);
  }
}

// Keyword search over stored chunks (no vector similarity — plain text match)
export async function searchPDFChunks(
  pdfId: string,
  query: string,
  limit = 5
): Promise<string[]> {
  const supabase = await createClient();
  const keywords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 3);

  const { data } = await supabase
    .from("pdf_chunks")
    .select("content")
    .eq("pdf_id", pdfId)
    .limit(50);

  if (!data || data.length === 0) return [];

  // Score chunks by keyword match count
  const scored = data.map((row) => {
    const lower = row.content.toLowerCase();
    const score = keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
    return { content: row.content as string, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.content);
}

// Get context for PDF chat — uses semantic search when chunks exist,
// falls back to raw extracted text
export async function getPDFContext(
  pdfId: string,
  query: string,
  extractedText: string,
  hasChunks: boolean
): Promise<string> {
  if (hasChunks) {
    const relevantChunks = await searchPDFChunks(pdfId, query);
    if (relevantChunks.length > 0) {
      return relevantChunks.join("\n\n---\n\n");
    }
  }
  // Fall back to first 12k chars of extracted text
  return extractedText.slice(0, 12000);
}
