import { createClient } from "@/lib/supabase/server";
import { getProfile, getUserPDFs } from "@/lib/supabase/queries";
import { Navbar } from "@/components/layout/navbar";
import { PDFChatSection } from "@/components/pdf/pdf-chat-section";

export const metadata = { title: "PDF Notes Chat" };

export default async function PDFPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, pdfs] = await Promise.all([
    getProfile(user.id),
    getUserPDFs(user.id),
  ]);

  return (
    <div className="flex flex-col h-full">
      <Navbar title="PDF Notes Chat" profile={profile} />
      <div className="flex-1 overflow-hidden">
        <PDFChatSection initialPdfs={pdfs} />
      </div>
    </div>
  );
}
