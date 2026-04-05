"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { Loader2, User, Check, AlertCircle } from "lucide-react";

export default function SettingsPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // Fetch from our new custom profiles table
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .single();

      if (data) {
        setFullName(data.full_name || "");
        setEmail(data.email || "");
      }
    }
    setIsLoading(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setMessage({ type: "", text: "" });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // 1. Update the Profiles Table
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name: fullName, email: email })
      .eq("id", user.id);

    // 2. Update Supabase Auth Email (If changed)
    // Note: If you update email in Auth, Supabase usually sends a confirmation link
    let authError = null;
    if (email !== user.email) {
      const { error } = await supabase.auth.updateUser({ email: email });
      authError = error;
    }

    if (profileError || authError) {
      setMessage({ type: "error", text: "Failed to update profile." });
    } else {
      setMessage({ type: "success", text: "Profile updated successfully!" });
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
    setIsUpdating(false);
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF6A3E]" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold mb-1">Account Settings</h1>
        <p className="text-slate-500">Update your personal information and how others see you.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#FFF0EC] rounded-xl flex items-center justify-center text-[#FF6A3E]">
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold">Personal Information</h2>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          {message.text && (
            <div className={`p-4 rounded-lg flex items-center gap-3 text-sm font-medium animate-in zoom-in-95 ${
              message.type === "success" ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-700 border border-red-100"
            }`}>
              {message.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {message.text}
            </div>
          )}

          <div className="grid gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF6A3E]/20 focus:border-[#FF6A3E] transition-all"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF6A3E]/20 focus:border-[#FF6A3E] transition-all"
                placeholder="email@example.com"
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isUpdating}
              className="flex items-center justify-center gap-2 px-8 py-3 bg-[#FF6A3E] text-white font-bold rounded-xl hover:bg-[#ff5522] transition-all shadow-md shadow-[#FF6A3E]/20 disabled:opacity-70"
            >
              {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}