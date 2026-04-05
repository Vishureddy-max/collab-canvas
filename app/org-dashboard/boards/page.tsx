"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Loader2, Clock, Pencil, Building2, X } from "lucide-react";
import { supabase } from "../../../lib/supabase";

type Board = {
  id: string;
  name: string;
  canvas_state: string | null;
  created_at: string;
  org_id: string;
  organizations: {
    name: string;
  };
};

type Organization = {
  id: string;
  name: string;
};

export default function TeamBoardsPage() {
  const router = useRouter();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [boardName, setBoardName] = useState("");
  const [selectedOrg, setSelectedOrg] = useState("");
  
  const [boards, setBoards] = useState<Board[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchTeamData();
  }, []);

  const fetchTeamData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Fetch which organizations the user is a part of
      const { data: myOrgsData } = await supabase
        .from("organization_members")
        .select(`org_id, organizations ( id, name )`)
        .eq("user_id", user.id);

      if (!myOrgsData || myOrgsData.length === 0) {
        setIsLoading(false);
        return; // User has no teams
      }

      const myOrgs = myOrgsData.map((membership: any) => membership.organizations);
      setOrgs(myOrgs);
      
      // Default the dropdown to their first organization
      if (myOrgs.length > 0) {
        setSelectedOrg(myOrgs[0].id);
      }

      const orgIds = myOrgs.map((org: any) => org.id);

      // 2. Fetch boards that belong to ANY of those organizations
      const { data: boardsData, error: boardsError } = await supabase
        .from("boards")
        .select("*, organizations(name)") // Fetch the org name too!
        .in("org_id", orgIds)
        .order("created_at", { ascending: false });

      if (boardsError) throw boardsError;
      setBoards(boardsData || []);

    } catch (error) {
      console.error("Error fetching team data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardName.trim() || !selectedOrg) return;
    setIsCreating(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user logged in");

      // Insert board directly into the selected organization
      const { data, error } = await supabase
        .from('boards')
        .insert([{ 
          name: boardName, 
          created_by: user.id,
          org_id: selectedOrg
        }])
        .select()
        .single();

      if (error) throw error;
      
      // Route them into the newly created canvas
      router.push(`/board/${data.id}`);
    } catch (error) {
      console.error("Error creating board:", error);
      alert("Failed to create team board.");
      setIsCreating(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    }).format(new Date(dateString));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative h-full max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-1">Team Boards</h1>
          <p className="text-slate-500 text-sm">Collaborative whiteboards shared with your organizations</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          disabled={orgs.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-[#3B82F6] text-white rounded-lg font-medium hover:bg-[#2563EB] transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
          New Team Board
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#3B82F6]" />
        </div>
      ) : orgs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 shadow-sm flex flex-col items-center justify-center text-center mt-8">
          <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center mb-6">
            <Building2 className="w-8 h-8 text-[#3B82F6]" />
          </div>
          <h3 className="text-lg font-bold mb-2">No active teams</h3>
          <p className="text-slate-500 mb-6 max-w-sm">You need to join or create an Organization before you can create team boards.</p>
          <Link href="/dashboard/team" className="text-[#3B82F6] hover:underline font-medium">
            Go to Workspaces setup →
          </Link>
        </div>
      ) : boards.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 shadow-sm flex flex-col items-center justify-center text-center mt-8">
          <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center mb-6">
            <Pencil className="w-8 h-8 text-[#3B82F6]" />
          </div>
          <h3 className="text-lg font-bold mb-2">No team boards yet</h3>
          <p className="text-slate-500 mb-6 max-w-sm">Create a whiteboard to start brainstorming with your team.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#3B82F6] text-white rounded-lg font-medium hover:bg-[#2563EB] transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create team board
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {boards.map((board) => (
            <Link key={board.id} href={`/board/${board.id}`} className="group block">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group-hover:border-[#3B82F6]/50 relative">
                
                {/* Organization Label Badge */}
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur px-2.5 py-1.5 rounded-md text-[10px] font-bold text-slate-700 flex items-center gap-1.5 z-10 shadow-sm border border-slate-100">
                  <Building2 className="w-3 h-3 text-[#3B82F6]" />
                  {board.organizations?.name || "Team"}
                </div>

                <div className="aspect-[4/3] bg-slate-50 border-b border-slate-100 relative overflow-hidden"
                     style={{ backgroundImage: 'radial-gradient(#E2E8F0 1px, transparent 1px)', backgroundSize: '10px 10px' }}>
                  {board.canvas_state ? (
                    <img 
                      src={board.canvas_state} 
                      alt={board.name} 
                      className="absolute inset-0 w-full h-full object-cover object-left-top bg-white/50"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Pencil className="w-8 h-8 text-slate-200" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-[#3B82F6]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                <div className="p-4">
                  <h3 className="font-bold text-slate-900 mb-1 truncate group-hover:text-[#3B82F6] transition-colors">{board.name}</h3>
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

      {/* CREATE TEAM BOARD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">New Team Board</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateBoard}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Board Name
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  placeholder="e.g. Q4 Marketing Strategy"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-colors text-sm"
                />
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Assign to Organization
                </label>
                <select
                  required
                  value={selectedOrg}
                  onChange={(e) => setSelectedOrg(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-colors text-sm text-slate-700"
                >
                  {orgs.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full flex items-center justify-center gap-2 bg-[#3B82F6] text-white font-medium py-2.5 rounded-lg hover:bg-[#2563EB] transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Team Board"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}