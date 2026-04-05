"use client";

import { useRouter } from "next/navigation";
import { User, Briefcase, Building2, ArrowRight } from "lucide-react";
import { supabase } from "../../lib/supabase"; // <-- Added Supabase

export default function RoleSelectPage() {
  const router = useRouter();

  const handleRoleSelection = async (role: "individual" | "employee" | "organisation") => {
    // 1. Get the current logged-in user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/login");

    // 2. Save their permanent account_type to the database
    await supabase
      .from("profiles")
      .update({ account_type: role })
      .eq("id", user.id);

    // 3. Route them based on their permanent choice
    if (role === "individual") {
      router.push("/dashboard");
    } else {
      router.push("/org-dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-4 font-sans text-slate-900">
      <div className="max-w-3xl w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">How are you planning to use CollabCanvas?</h1>
          <p className="text-slate-500">We'll tailor your workspace experience based on your choice.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <button onClick={() => handleRoleSelection("individual")} className="group bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-[#FF6A3E] transition-all text-left flex flex-col h-full">
            <div className="w-12 h-12 bg-[#FFF0EC] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"><User className="w-6 h-6 text-[#FF6A3E]" /></div>
            <h2 className="text-lg font-bold mb-2">Individual</h2>
            <p className="text-sm text-slate-500 flex-1 mb-6">I want a personal workspace for my own brainstorming, sketches, and private notes.</p>
            <div className="flex items-center text-sm font-bold text-[#FF6A3E]">Go to Personal <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" /></div>
          </button>

          <button onClick={() => handleRoleSelection("employee")} className="group bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-[#3B82F6] transition-all text-left flex flex-col h-full">
            <div className="w-12 h-12 bg-[#EFF6FF] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"><Briefcase className="w-6 h-6 text-[#3B82F6]" /></div>
            <h2 className="text-lg font-bold mb-2">Employee</h2>
            <p className="text-sm text-slate-500 flex-1 mb-6">I am joining an existing company. I need to enter an invite code to access team boards.</p>
            <div className="flex items-center text-sm font-bold text-[#3B82F6]">Join a Team <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" /></div>
          </button>

          <button onClick={() => handleRoleSelection("organisation")} className="group bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-[#8B5CF6] transition-all text-left flex flex-col h-full">
            <div className="w-12 h-12 bg-[#F5F3FF] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"><Building2 className="w-6 h-6 text-[#8B5CF6]" /></div>
            <h2 className="text-lg font-bold mb-2">Organisation</h2>
            <p className="text-sm text-slate-500 flex-1 mb-6">I want to create a new workspace for my company and invite my team members.</p>
            <div className="flex items-center text-sm font-bold text-[#8B5CF6]">Create a Workspace <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" /></div>
          </button>
        </div>

      </div>
    </div>
  );
}