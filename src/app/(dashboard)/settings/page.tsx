import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/queries";
import { Navbar } from "@/components/layout/navbar";
import { SettingsForm } from "@/components/settings/settings-form";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await getProfile(user.id);

  return (
    <div className="flex flex-col h-full">
      <Navbar title="Settings" profile={profile} />
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          <SettingsForm profile={profile} userEmail={user.email ?? ""} />
        </div>
      </div>
    </div>
  );
}
