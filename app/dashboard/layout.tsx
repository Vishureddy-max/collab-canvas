"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "../../components/dashboard/Sidebar";
import { supabase } from "../../lib/supabase";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState({ name: "User", email: "" });
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.replace("/login");

      const { data } = await supabase
        .from("profiles")
        .select("full_name, email, account_type") // <-- Fetch the account type
        .eq("id", session.user.id)
        .single();

      // HARD LOCKDOWN: If they are an employee or org, kick them out of the personal dashboard
      if (data?.account_type === "employee" || data?.account_type === "organisation") {
        router.replace("/org-dashboard");
        return;
      }

      if (data) setProfile({ name: data.full_name || "User", email: data.email || "" });
      setIsAuthChecking(false);
    };

    fetchProfile();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) router.replace('/login');
    });
    return () => subscription.unsubscribe();
  }, [router]);

  if (isAuthChecking) return <div className="h-screen w-screen flex items-center justify-center bg-[#FAFAFA]"><Loader2 className="w-8 h-8 animate-spin text-[#FF6A3E]" /></div>;

  return (
    <div className="flex h-screen bg-[#FAFAFA] font-sans text-slate-900 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
          <span className="text-sm font-medium text-slate-500 italic">Personal Workspace</span>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#FFF0EC] text-[#FF6A3E] flex items-center justify-center font-bold text-sm border border-[#FF6A3E]/20">{profile.name.charAt(0).toUpperCase()}</div>
            <div className="flex flex-col items-end">
              <span className="text-sm font-bold leading-none">{profile.name}</span>
              <span className="text-[10px] text-slate-400 mt-1">{profile.email}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-8">{children}</main>
      </div>
    </div>
  );
}