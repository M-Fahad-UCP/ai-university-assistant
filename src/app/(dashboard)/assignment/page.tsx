import { createClient } from "@/lib/supabase/server";
import { getProfile, getAssignments } from "@/lib/supabase/queries";
import { Navbar } from "@/components/layout/navbar";
import { AssignmentView } from "@/components/assignment/assignment-view";

export const metadata = { title: "Assignment Assistant" };

export default async function AssignmentPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, assignments] = await Promise.all([
    getProfile(user.id),
    getAssignments(user.id),
  ]);

  return (
    <div className="flex flex-col h-full">
      <Navbar title="Assignment Assistant" profile={profile} />
      <div className="flex-1 overflow-hidden">
        <AssignmentView initialAssignments={assignments} />
      </div>
    </div>
  );
}
