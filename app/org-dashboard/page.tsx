"use client";

import { useState, useEffect } from "react";
import { Building2, Users, Library, Key, Loader2, Plus, ArrowRight, Shield, User } from "lucide-react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function OrgOverview() {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userIntent, setUserIntent] = useState<string | null>(null);
  const [newOrgName, setNewOrgName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    fetchEverything();
  }, []);

  async function fetchEverything() {
    try {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Get Account Type safely
      const { data: profile } = await supabase.from("profiles").select("account_type").eq("id", user.id).limit(1);
      if (profile && profile.length > 0) setUserIntent(profile[0].account_type);

      // 2. Get Organizations safely (No fragile joins)
      const { data: memberships } = await supabase.from("organization_members").select("org_id").eq("user_id", user.id);

      if (memberships && memberships.length > 0) {
        const orgIds = memberships.map(m => m.org_id);
        const { data: orgData } = await supabase.from("organizations").select("*").in("id", orgIds);
        
        if (orgData) {
          setOrgs(orgData);
          
          // 3. Get Members of the first org
          const { data: members } = await supabase.from("organization_members").select("user_id, role").eq("org_id", orgData[0].id);
          if (members) {
            const uIds = members.map(m => m.user_id);
            const { data: profiles } = await supabase.from("profiles").select("id, full_name, email").in("id", uIds);
            
            const combined = members.map(m => ({
              ...m,
              profile: profiles?.find(p => p.id === m.user_id) || { full_name: "User", email: "" }
            }));
            setTeamMembers(combined);
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  const handleCreate = async (e: any) => {
    e.preventDefault();
    setIsActionLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: org, error } = await supabase.from("organizations").insert([{ name: newOrgName, created_by: user?.id }]).select().single();
      if (error) throw error;
      await supabase.from("organization_members").insert([{ org_id: org.id, user_id: user?.id, role: "admin" }]);
      fetchEverything();
    } catch (e: any) { alert(e.message); } finally { setIsActionLoading(false); }
  };

  const handleJoin = async (e: any) => {
    e.preventDefault();
    setIsActionLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: org } = await supabase.from("organizations").select("id").eq("invite_code", inviteCode.trim()).single();
      if (!org) throw new Error("Invalid Code");
      await supabase.from("organization_members").insert([{ org_id: org.id, user_id: user?.id, role: "member" }]);
      fetchEverything();
    } catch (e: any) { alert(e.message); } finally { setIsActionLoading(false); }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  // --- UI: NO ORG ---
  if (orgs.length === 0) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-white border rounded-2xl shadow-sm text-center">
        {userIntent === "organisation" ? (
          <form onSubmit={handleCreate} className="space-y-4">
            <Building2 className="mx-auto text-blue-600 mb-2" size={40}/>
            <h2 className="text-xl font-bold">New Workspace</h2>
            <input value={newOrgName} onChange={e => setNewOrgName(e.target.value)} placeholder="Company Name" className="w-full p-3 border rounded-xl" required/>
            <button className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold">{isActionLoading ? "Creating..." : "Create"}</button>
          </form>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <Key className="mx-auto text-slate-400 mb-2" size={40}/>
            <h2 className="text-xl font-bold">Join Team</h2>
            <input value={inviteCode} onChange={e => setInviteCode(e.target.value)} placeholder="Invite Code" className="w-full p-3 border rounded-xl text-center font-mono" required/>
            <button className="w-full bg-slate-900 text-white p-3 rounded-xl font-bold">{isActionLoading ? "Joining..." : "Join Workspace"}</button>
          </form>
        )}
      </div>
    );
  }

  // --- UI: DASHBOARD ---
  const activeOrg = orgs[0];
  return (
    <div className="max-w-5xl mx-auto space-y-10 py-10">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-6 bg-white border rounded-2xl shadow-sm">
          <Building2 className="text-blue-600 mb-2"/>
          <p className="text-2xl font-bold">{activeOrg.name}</p>
          <p className="text-sm text-slate-500 font-medium">Active Workspace</p>
        </div>
        <Link href="/org-dashboard/boards" className="p-6 bg-white border rounded-2xl hover:border-blue-400 transition-all shadow-sm">
          <Library className="text-slate-400 mb-2"/>
          <p className="text-2xl font-bold">Boards</p>
          <p className="text-sm text-slate-500 font-medium">Team Whiteboards</p>
        </Link>
        {userIntent === "organisation" && (
          <div className="p-6 bg-slate-50 border border-dashed rounded-2xl text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Invite Code</p>
            <p className="text-2xl font-mono font-bold text-blue-600 mt-1">{activeOrg.invite_code}</p>
          </div>
        )}
      </div>

      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-slate-50 font-bold flex items-center gap-2"><Users size={18}/> Members ({teamMembers.length})</div>
        <div className="divide-y">
          {teamMembers.map(m => (
            <div key={m.user_id} className="p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500">{m.profile.full_name[0]}</div>
                <div>
                  <p className="font-bold text-slate-900">{m.profile.full_name}</p>
                  <p className="text-xs text-slate-500">{m.profile.email}</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${m.role === 'admin' ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-500'}`}>{m.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}