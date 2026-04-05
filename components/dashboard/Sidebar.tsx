"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderOpen, Settings, LogOut, Plus, Sparkles, Library, Pencil } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Boards", href: "/dashboard/boards", icon: Library },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
    { name: "Upgrade Plan", href: "/pricing", icon: Sparkles },
  ];

  return (
    <div className="w-64 bg-[#0F172A] text-slate-300 flex flex-col h-screen shrink-0">
      <div className="p-6 flex items-center gap-3 text-white mb-4">
        <div className="w-8 h-8 bg-[#FF6A3E] rounded-full flex items-center justify-center shrink-0">
          <Pencil className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight">CollabCanvas</span>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                isActive
                  ? "bg-[#1E293B] text-[#FF6A3E]"
                  : "hover:bg-[#1E293B] hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-[#FF6A3E]" : "text-slate-400"}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 space-y-2">
        <Link
          href="/dashboard/boards"
          className="flex items-center gap-2 w-full bg-[#FF6A3E] text-white px-4 py-2.5 rounded-lg font-medium hover:bg-[#ff5522] transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Board
        </Link>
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