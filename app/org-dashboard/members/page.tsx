"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { Loader2, Shield, User, Copy, Check, Building2 } from "lucide-react";

type OrgMember = {
  user_id: string;
  role: string;
  joined_at: string;
  profile: {
    full_name: string;
    email: string;
  };
};

type Organization = {
  id: string;
  name: string;
  invite_code: string;
  members: OrgMember[];
};

export default function MembersPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const fetchMembers = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Find which orgs this user belongs to
      const { data: myOrgs, error: orgError } = await supabase
        .from("organization_members")
        .select("org_id")
        .eq("user_id", user.id);

      if (orgError || !myOrgs || myOrgs.length === 0) {
        setIsLoading(false);
        return;
      }

      const orgIds = myOrgs.map(o => o.org_id);

      // 2. Fetch the Organizations AND all members in those orgs
      const { data: orgData, error: memberError } = await supabase
        .from("organizations")
        .select(`
          id, 
          name, 
          invite_code,
          organization_members ( user_id, role, joined_at )
        `)
        .in("id", orgIds);

      if (!memberError && orgData) {
        // 3. Extract all unique user IDs to fetch their real names
        const allUserIds = orgData.flatMap(org => 
          org.organization_members.map((m: any) => m.user_id)
        );

        // Fetch their profiles
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, full_name, email")
          .in("id", allUserIds);

        // 4. Map the data together beautifully
        const formattedData: Organization[] = orgData.map((org: any) => ({
          id: org.id,
          name: org.name,
          invite_code: org.invite_code,
          members: org.organization_members.map((m: any) => ({
            ...m,
            profile: profilesData?.find(p => p.id === m.user_id) || { full_name: "Unknown User", email: "" }
          })).sort((a: any, b: any) => {
            // Sort so Admins always show up at the top of the list!
            if (a.role === 'admin' && b.role !== 'admin') return -1;
            if (a.role !== 'admin' && b.role === 'admin') return 1;
            return 0;
          })
        }));
        
        setOrganizations(formattedData);
      }
      
      setIsLoading(false);
    };

    fetchMembers();
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    }).format(new Date(dateString));
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B82F6]" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold mb-1">Team Members</h1>
        <p className="text-slate-500">Manage access and view users in your organizations.</p>
      </div>

      {organizations.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 shadow-sm flex flex-col items-center justify-center text-center">
          <Building2 className="w-8 h-8 text-slate-300 mb-4" />
          <h3 className="text-lg font-bold text-slate-700 mb-1">No Active Teams</h3>
          <p className="text-slate-500">You need to create or join a team first.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {organizations.map((org) => (
            <div key={org.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              
              {/* Org Header */}
              <div className="bg-slate-50 border-b border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#EFF6FF] rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-[#3B82F6]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{org.name}</h2>
                    <p className="text-sm text-slate-500">{org.members.length} Active Member{org.members.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>

                {/* Invite Code Block */}
                <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-lg shadow-sm">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Invite Code:</span>
                  <span className="font-mono font-bold text-slate-800">{org.invite_code}</span>
                  <button 
                    onClick={() => handleCopyCode(org.invite_code)}
                    className="ml-2 p-1.5 hover:bg-slate-100 rounded-md transition-colors text-slate-500"
                    title="Copy Invite Code"
                  >
                    {copiedCode === org.invite_code ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Members List */}
             {/* Members List */}
              <div className="divide-y divide-slate-100">
                {org.members.map((member) => (
                  <div key={member.user_id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      {/* Added optional chaining `?.` to profile */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${member.role === 'admin' ? 'bg-[#EFF6FF] text-[#3B82F6]' : 'bg-slate-100 text-slate-600'}`}>
                        {member.profile?.full_name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <div>
                        {/* Added optional chaining `?.` to profile */}
                        <p className="font-bold text-slate-900">{member.profile?.full_name || "Unknown User"}</p>
                        <p className="text-sm text-slate-500">{member.profile?.email || "No email provided"}</p>
                        <p className="text-xs text-slate-400 mt-0.5">Joined {formatDate(member.joined_at)}</p>
                      </div>
                    </div>
                    
                    {/* Role Badge */}
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-white shadow-sm border border-slate-200 rounded-full">
                      {member.role === 'admin' ? (
                        <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span className={`text-xs font-bold uppercase tracking-wider ${member.role === 'admin' ? 'text-emerald-700' : 'text-slate-600'}`}>
                        {member.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}