"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OrgSidebar } from "../../components/dashboard/OrgSidebar";
import { supabase } from "../../lib/supabase";
import { Loader2 } from "lucide-react";

export default function OrgDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState({ name: "User", email: "" });
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", session.user.id)
        .single();

      if (data) {
        setProfile({ name: data.full_name || "User", email: data.email || "" });
      }
      setIsAuthChecking(false);
    };

    fetchProfile();
  }, [router]);

  if (isAuthChecking) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B82F6]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#FAFAFA] font-sans text-slate-900 overflow-hidden">
      <OrgSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
          <span className="text-sm font-medium text-slate-500">Team Workspace</span>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center font-bold text-sm border border-[#3B82F6]/20">
              {profile.name.charAt(0).toUpperCase()}
            </div>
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