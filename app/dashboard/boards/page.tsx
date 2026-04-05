"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Loader2, Clock, Pencil, FolderOpen, User } from "lucide-react";
import { supabase } from "../../../lib/supabase";

type Board = {
  id: string;
  name: string;
  canvas_state: string | null;
  created_at: string;
};

export default function IndividualBoardsPage() {
  const router = useRouter();
  
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchMyBoards();
  }, []);

  const fetchMyBoards = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/login");

      // SYNCED: Fetch ONLY personal boards using your exact schema (created_by)
      const { data: boardsData, error: boardsError } = await supabase
        .from("boards")
        .select("*")
        .eq("created_by", user.id) // Synced to your DB column!
        .is("org_id", null)
        .order("created_at", { ascending: false });

      if (boardsError) throw boardsError;
      setBoards(boardsData || []);

    } catch (error) {
      console.error("Error fetching personal boards:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 🔥 FAST CREATION: No profile checks, no limit checks. Just Create & Go.
  const handleCreateBoard = async () => {
    setIsCreating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user logged in");

      // BRUTE FORCE: Explicitly sending ONLY 'name' and 'created_by'
      const payload = {
        name: "Personal Canvas",
        created_by: user.id
      };

      console.log("SENDING PAYLOAD TO DB:", payload); // Look at your console to prove it's sending 'name'

      const { data, error } = await supabase
        .from('boards')
        .insert([payload])
        .select()
        .single();

      if (error) {
        console.error("SUPABASE ERROR DETAILS:", error);
        throw error;
      }
      
      router.push(`/board/${data.id}`);
    } catch (error: any) {
      console.error("Error creating board:", error.message || error);
      alert("Failed to create board. Check console.");
      setIsCreating(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(dateString));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative h-full max-w-6xl">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
            Personal Boards
          </h1>
          <p className="text-slate-500 text-sm">Your private workspace and solo projects.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 border bg-white text-slate-600 border-slate-200 shadow-sm">
            <User size={14} />
            Individual Workspace
          </div>

          <button 
            onClick={handleCreateBoard}
            disabled={isCreating}
            className="flex items-center gap-2 px-4 py-2 text-white rounded-lg font-medium transition-colors text-sm bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-50"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New Board
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#F97316]" />
        </div>
      ) : boards.length === 0 ? (
        
        /* Empty State */
        <div className="bg-white border border-slate-200 rounded-xl p-16 shadow-sm flex flex-col items-center justify-center text-center mt-8">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-6">
            <FolderOpen className="w-8 h-8 text-[#F97316]" />
          </div>
          <h3 className="text-lg font-bold mb-2">No personal boards yet</h3>
          <p className="text-slate-500 mb-6 max-w-sm">
            Create your first whiteboard to start sketching, planning, or brainstorming.
          </p>
          
          <button 
            onClick={handleCreateBoard} 
            disabled={isCreating}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#F97316] text-white rounded-lg font-medium hover:bg-[#EA580C] transition-colors disabled:opacity-50"
          >
            {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            Create first board
          </button>
        </div>

      ) : (

        /* Boards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {boards.map((board) => (
            <Link key={board.id} href={`/board/${board.id}`} className="group block">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group-hover:border-[#F97316]/50 relative">
                
                {/* Personal Badge */}
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur px-2.5 py-1.5 rounded-md text-[10px] font-bold text-slate-700 flex items-center gap-1.5 z-10 shadow-sm border border-slate-100">
                  <User className="w-3 h-3 text-[#F97316]" />
                  Personal
                </div>

                {/* Thumbnail Area - Synced with your Canvas visuals */}
                <div className="aspect-[4/3] bg-slate-50 border-b border-slate-100 relative overflow-hidden" style={{ backgroundImage: 'radial-gradient(#E2E8F0 1px, transparent 1px)', backgroundSize: '10px 10px' }}>
                  {board.canvas_state ? (
                    <img src={board.canvas_state} alt={board.name} className="absolute inset-0 w-full h-full object-cover object-left-top bg-white/50" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center"><Pencil className="w-8 h-8 text-slate-200" /></div>
                  )}
                  <div className="absolute inset-0 bg-[#F97316]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Board Info */}
                <div className="p-4">
                  <h3 className="font-bold text-slate-900 mb-1 truncate group-hover:text-[#F97316] transition-colors">
                    {board.name || "Untitled Board"}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Created {formatDate(board.created_at)}</span>
                  </div>
                </div>

              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}