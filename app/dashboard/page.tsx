"use client";

import { useState, useEffect } from "react";
import { FolderOpen, Plus, Loader2, Star, Lock, LayoutDashboard } from "lucide-react";
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function IndividualBoardsPage() {
  const router = useRouter();
  const [boards, setBoards] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [accountType, setAccountType] = useState<string>("individual");
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetchMyBoards();
  }, []);

  const fetchMyBoards = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUser(user);

      // 1. Get their personal plan status
      const { data: profile } = await supabase
        .from("profiles")
        .select("account_type")
        .eq("id", user.id)
        .limit(1);

      const currentPlan = profile?.[0]?.account_type || "individual";
      setAccountType(currentPlan);

      // 2. Fetch ONLY their personal boards (The magical org_id filter!)
      const { data: myBoards } = await supabase
        .from("boards")
        .select("*")
        .eq("user_id", user.id)
        .is("org_id", null); // <--- THIS ENSURES NO TEAM BOARDS SHOW UP HERE

      if (myBoards) setBoards(myBoards);

    } catch (error) {
      console.error("Error fetching boards:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const createNewBoard = async () => {
    // ENFORCE LIMITS FOR FREE USERS
    if (accountType === "individual" && boards.length >= 3) {
      alert("Free plan limit reached! Please upgrade to Pro to create unlimited boards.");
      router.push("/pricing");
      return;
    }

    try {
      // Create a new personal board
      const { data, error } = await supabase
        .from("boards")
        .insert([{ 
          title: "Untitled Board", 
          user_id: user.id 
          // Note: org_id is automatically left null here, making it a personal board
        }])
        .select()
        .single();

      if (error) throw error;
      
      // Redirect to the canvas
      if (data) router.push(`/canvas/${data.id}`);
    } catch (e: any) {
      alert("Error creating board: " + e.message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
      </div>
    );
  }

  const isAtLimit = accountType === "individual" && boards.length >= 3;

  return (
    <div className="max-w-6xl mx-auto p-8 font-sans animate-in fade-in duration-500">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <FolderOpen className="text-orange-500" size={32} />
            My Personal Boards
          </h1>
          <p className="text-slate-500 font-medium mt-1">Manage your solo projects and canvases.</p>
        </div>

        {/* PLAN BADGE */}
        <div className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 border shadow-sm ${accountType === "pro" ? "bg-orange-50 text-orange-600 border-orange-200" : "bg-white text-slate-600 border-slate-200"}`}>
          {accountType === "pro" ? <Star size={18} fill="currentColor" /> : <LayoutDashboard size={18} />}
          {accountType === "pro" ? "Pro Plan Active" : `Free Plan (${boards.length}/3 Boards)`}
        </div>
      </div>

      {/* BOARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        
        {/* NEW BOARD BUTTON */}
        <button
          onClick={createNewBoard}
          className={`flex flex-col items-center justify-center h-48 rounded-2xl border-2 border-dashed transition-all group ${
            isAtLimit 
              ? "bg-slate-50 border-slate-200 cursor-not-allowed" 
              : "bg-orange-50/50 border-orange-200 hover:border-orange-500 hover:bg-orange-50"
          }`}
        >
          {isAtLimit ? (
            <>
              <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-3">
                <Lock size={24} />
              </div>
              <span className="font-bold text-slate-500">Limit Reached</span>
              <Link href="/pricing" className="text-xs font-bold text-orange-600 mt-2 hover:underline">Upgrade to Pro</Link>
            </>
          ) : (
            <>
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
                <Plus size={24} />
              </div>
              <span className="font-bold text-orange-700">Create New Board</span>
            </>
          )}
        </button>

        {/* RENDER EXISTING BOARDS */}
        {boards.map((board) => (
          <Link
            href={`/canvas/${board.id}`}
            key={board.id}
            className="flex flex-col h-48 bg-white border border-slate-200 rounded-2xl p-5 hover:border-orange-400 hover:shadow-xl hover:shadow-orange-100/50 transition-all group relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="w-10 h-10 bg-slate-50 border border-slate-100 text-slate-500 rounded-xl flex items-center justify-center mb-auto group-hover:bg-orange-100 group-hover:text-orange-600 group-hover:border-orange-200 transition-colors shadow-sm">
              <LayoutDashboard size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 truncate text-lg">{board.title || "Untitled Board"}</h3>
              <p className="text-xs font-medium text-slate-400 mt-1">
                Created {new Date(board.created_at).toLocaleDateString()}
              </p>
            </div>
          </Link>
        ))}

      </div>
    </div>
  );
}