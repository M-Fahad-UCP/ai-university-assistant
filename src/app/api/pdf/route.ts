import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { extractTextFromPDF, processPDFText, storePDFChunks } from "@/lib/ai/pdf-service";
import { getUserPDFs } from "@/lib/supabase/queries";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large (max 10 MB)" }, { status: 400 });
    }

    // Upload file to Supabase Storage
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const storagePath = `${user.id}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from("pdfs")
      .upload(storagePath, fileBuffer, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      console.error("[PDF Upload] Storage error:", uploadError);
      return NextResponse.json({ error: "Failed to store file" }, { status: 500 });
    }

    // Create DB record with pending status
    const { data: pdfRecord, error: dbError } = await supabase
      .from("uploaded_pdfs")
      .insert({
        user_id: user.id,
        file_name: file.name,
        file_path: storagePath,
        file_size: file.size,
        processing_status: "processing",
      })
      .select()
      .single();

    if (dbError || !pdfRecord) {
      return NextResponse.json({ error: "Failed to create PDF record" }, { status: 500 });
    }

    // Extract text and process in background
    try {
      const extractedText = await extractTextFromPDF(fileBuffer);
      const { chunks, chunkCount } = await processPDFText(extractedText);

      // Update the record with extracted text
      await supabase
        .from("uploaded_pdfs")
        .update({
          extracted_text: extractedText,
          chunk_count: chunkCount,
          processing_status: "done",
        })
        .eq("id", pdfRecord.id);

      // Store embeddings (non-blocking — continues even if this fails)
      storePDFChunks(pdfRecord.id, user.id, chunks).catch((err) => {
        console.error("[PDF Chunks] Embedding storage failed:", err);
      });

      return NextResponse.json({
        pdfId: pdfRecord.id,
        fileName: file.name,
        chunkCount,
        extractedLength: extractedText.length,
      });
    } catch (parseError) {
      // Mark as error in DB
      await supabase
        .from("uploaded_pdfs")
        .update({ processing_status: "error" })
        .eq("id", pdfRecord.id);

      console.error("[PDF Parse] Error:", parseError);
      return NextResponse.json({ error: "Failed to extract PDF text" }, { status: 422 });
    }
  } catch (error) {
    console.error("[POST /api/pdf]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pdfs = await getUserPDFs(user.id);
    return NextResponse.json({ pdfs });
  } catch (error) {
    console.error("[GET /api/pdf]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const pdfId = searchParams.get("id");
    if (!pdfId) return NextResponse.json({ error: "PDF ID required" }, { status: 400 });

    // Get the storage path first
    const { data: pdf } = await supabase
      .from("uploaded_pdfs")
      .select("file_path")
      .eq("id", pdfId)
      .eq("user_id", user.id)
      .single();

    if (pdf?.file_path) {
      await supabase.storage.from("pdfs").remove([pdf.file_path]);
    }

    await supabase.from("uploaded_pdfs").delete().eq("id", pdfId).eq("user_id", user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/pdf]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
