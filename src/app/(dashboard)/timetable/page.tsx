import { createClient } from "@/lib/supabase/server";
import { getProfile, getTimetableEntries } from "@/lib/supabase/queries";
import { Navbar } from "@/components/layout/navbar";
import { TimetableView } from "@/components/timetable/timetable-view";

export const metadata = { title: "Timetable" };

export default async function TimetablePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, entries] = await Promise.all([
    getProfile(user.id),
    getTimetableEntries(user.id),
  ]);

  return (
    <div className="flex flex-col h-full">
      <Navbar title="Class Timetable" profile={profile} />
      <div className="flex-1 overflow-hidden">
        <TimetableView initialEntries={entries} />
      </div>
    </div>
  );
}
