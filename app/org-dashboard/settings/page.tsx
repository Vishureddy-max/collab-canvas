"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { Loader2, Key, Check, Copy, ShieldAlert } from "lucide-react";

export default function OrgSettingsPage() {
  const [org, setOrg] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [orgName, setOrgName] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchOrgDetails = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // STEP 1: Find out which Org ID this user belongs to
      const { data: memberships } = await supabase
        .from("organization_members")
        .select("org_id, role")
        .eq("user_id", user.id);

      if (memberships && memberships.length > 0) {
        const activeMembership = memberships[0];
        setIsAdmin(activeMembership.role === "admin");
        
        // STEP 2: Use that ID to fetch the Org directly (No fragile joins!)
        const { data: orgData } = await supabase
          .from("organizations")
          .select("id, name, invite_code")
          .eq("id", activeMembership.org_id)
          .single();

        if (orgData) {
          setOrg(orgData);
          setOrgName(orgData.name);
        } else {
          setErrorMsg("Could not load organization details.");
        }
      } else {
        setErrorMsg("You are not part of an organization yet.");
      }
      
      setIsLoading(false);
    };

    fetchOrgDetails();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !orgName.trim() || !org) return;
    setIsUpdating(true);

    const { error } = await supabase.from("organizations").update({ name: orgName }).eq("id", org.id);
    if (!error) alert("Workspace name updated!");
    else alert("Failed to update.");
    
    setIsUpdating(false);
  };

  const copyCode = () => {
    if (!org) return;
    navigator.clipboard.writeText(org.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#3B82F6]" /></div>;
  if (errorMsg) return <div className="p-8 text-slate-500 font-medium">{errorMsg}</div>;
  if (!org) return <div className="p-8 text-slate-500 font-medium">No organization found.</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold mb-1">Workspace Settings</h1>
        <p className="text-slate-500">Manage your team's details and invite codes.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <form onSubmit={handleUpdate} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Workspace Name</label>
            <div className="flex gap-4">
              <input type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} disabled={!isAdmin} className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all disabled:opacity-60" />
              {isAdmin && (
                <button type="submit" disabled={isUpdating} className="px-6 py-3 bg-[#3B82F6] text-white font-bold rounded-xl hover:bg-[#2563EB] transition-all flex items-center justify-center min-w-[120px]">
                  {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save"}
                </button>
              )}
            </div>
            {!isAdmin && <p className="text-xs text-slate-500 mt-2 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> Only admins can change the workspace name.</p>}
          </div>

          <div className="pt-6 border-t border-slate-100">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Invite Code</label>
            <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <Key className="w-5 h-5 text-slate-400" />
              <span className="font-mono font-bold text-lg tracking-widest flex-1">{org.invite_code}</span>
              <button type="button" onClick={copyCode} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-100 transition-all flex items-center gap-2">
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />} {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}