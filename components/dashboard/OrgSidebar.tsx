"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Library, Users, Settings, Plus, LogOut, Building2, Sparkles } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export function OrgSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  
  // Track if they are an employee
  const [accountType, setAccountType] = useState<string | null>(null);

  useEffect(() => {
    const fetchRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from("profiles").select("account_type").eq("id", user.id).single();
        if (data) setAccountType(data.account_type);
      }
    };
    fetchRole();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

const navItems = [
    { name: "Overview", href: "/org-dashboard", icon: LayoutDashboard },
    { name: "Boards", href: "/org-dashboard/boards", icon: Library },
    { name: "Members", href: "/org-dashboard/members", icon: Users },
    { name: "Settings", href: "/org-dashboard/settings", icon: Settings }, // FORCED
    { name: "Upgrade Plan", href: "/pricing", icon: Sparkles }, // FORCED
  ];

  return (
    <div className="w-64 bg-[#0F172A] text-slate-300 flex flex-col h-screen shrink-0">
      <div className="p-6 flex items-center gap-3 text-white mb-4 border-b border-slate-800">
        <div className="w-8 h-8 bg-[#3B82F6] rounded-lg flex items-center justify-center shrink-0">
          <Building2 className="w-4 h-4 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sm tracking-tight text-white leading-tight">CollabCanvas</span>
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Team Workspace</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          // Optional: Hide Settings for employees completely
          if (item.name === "Org Settings" && accountType === "employee") return null;

          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                isActive
                  ? "bg-[#1E293B] text-[#3B82F6]"
                  : "hover:bg-[#1E293B] hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-[#3B82F6]" : "text-slate-400"}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 space-y-2">
        {/* CONDITIONAL RENDER: Only show this button if NOT an employee */}
        {accountType !== "employee" && (
          <Link
            href="/org-dashboard/boards"
            className="flex items-center gap-2 w-full bg-[#3B82F6] text-white px-4 py-2.5 rounded-lg font-medium hover:bg-[#2563EB] transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Team Board
          </Link>
        )}

        {/* Note: I removed the "Back to Personal" button for employees 
            since we locked them out of the personal dashboard earlier! */}
        {accountType !== "employee" && (
          <Link
            href="/dashboard"
            className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium hover:text-white hover:bg-[#1E293B] rounded-lg transition-colors text-slate-400"
          >
            <LayoutDashboard className="w-4 h-4" />
            Back to Personal
          </Link>
        )}

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium hover:text-white hover:bg-[#1E293B] rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4 text-slate-400" />
          Log out
        </button>
      </div>
    </div>
  );
}