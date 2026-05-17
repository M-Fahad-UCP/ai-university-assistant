"use client";

import { useState } from "react";
import { FileText, Upload, MessageSquare, Trash2 } from "lucide-react";
import { FileUpload } from "./file-upload";
import { ChatWindow } from "@/components/chat/chat-window";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatFileSize, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { UploadedPDF, PDFUploadResponse } from "@/types";
import { cn } from "@/lib/utils";

interface PDFChatSectionProps {
  initialPdfs: UploadedPDF[];
}

export function PDFChatSection({ initialPdfs }: PDFChatSectionProps) {
  const [pdfs, setPdfs] = useState<UploadedPDF[]>(initialPdfs);
  const [selectedPdf, setSelectedPdf] = useState<UploadedPDF | null>(null);
  const [view, setView] = useState<"list" | "upload">("list");

  const handleUploadSuccess = (result: PDFUploadResponse) => {
    const newPdf: UploadedPDF = {
      id: result.pdfId,
      user_id: "",
      file_name: result.fileName,
      file_path: "",
      file_size: null,
      extracted_text: null,
      chunk_count: result.chunkCount,
      processing_status: "done",
      created_at: new Date().toISOString(),
    };
    setPdfs((prev) => [newPdf, ...prev]);
    setView("list");
    setSelectedPdf(newPdf);
  };

  const handleDelete = async (pdfId: string) => {
    if (!confirm("Delete this PDF?")) return;
    try {
      const res = await fetch(`/api/pdf?id=${pdfId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setPdfs((prev) => prev.filter((p) => p.id !== pdfId));
      if (selectedPdf?.id === pdfId) setSelectedPdf(null);
      toast.success("PDF deleted");
    } catch {
      toast.error("Failed to delete PDF");
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full">
      {/* PDF list panel */}
      <div className="md:w-72 md:flex-shrink-0 border-b md:border-b-0 md:border-r flex flex-col max-h-[40vh] md:max-h-none">
        <div className="p-3 border-b flex gap-2">
          <Button
            size="sm"
            variant={view === "upload" ? "default" : "outline"}
            className="flex-1 gap-1"
            onClick={() => setView("upload")}
          >
            <Upload className="w-4 h-4" />
            Upload PDF
          </Button>
        </div>

        {view === "upload" ? (
          <div className="p-4">
            <FileUpload onUploadSuccess={handleUploadSuccess} />
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-2"
              onClick={() => setView("list")}
            >
              ← Back to list
            </Button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {pdfs.length === 0 ? (
              <div className="text-center py-10">
                <FileText className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">No PDFs uploaded yet</p>
                <Button variant="link" size="sm" onClick={() => setView("upload")}>
                  Upload your first PDF
                </Button>
              </div>
            ) : (
              pdfs.map((pdf) => (
                <div
                  key={pdf.id}
                  className={cn(
                    "flex items-start gap-2 p-3 rounded-lg cursor-pointer group transition-colors",
                    selectedPdf?.id === pdf.id
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted"
                  )}
                  onClick={() => setSelectedPdf(pdf)}
                >
                  <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{pdf.file_name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge
                        variant={pdf.processing_status === "done" ? "success" : "warning"}
                        className="text-xs"
                      >
                        {pdf.processing_status}
                      </Badge>
                      {pdf.file_size && (
                        <span className="text-xs text-muted-foreground">
                          {formatFileSize(pdf.file_size)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(pdf.id); }}
                    className="md:opacity-0 md:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive mt-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Chat panel */}
      <div className="flex-1 overflow-hidden min-h-0">
        {selectedPdf ? (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b bg-muted/20 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm font-medium">{selectedPdf.file_name}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedPdf.chunk_count} chunks processed
                </p>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <ChatWindow
                chatType="pdf"
                pdfId={selectedPdf.id}
                key={selectedPdf.id}
                placeholder={`Ask questions about "${selectedPdf.file_name}"...`}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-medium">Select a PDF to start chatting</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Upload your lecture notes and ask questions
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
