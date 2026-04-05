"use client";

import { useState, useEffect } from "react";
import { Check, ShieldCheck, Loader2, ArrowLeft, Zap, Building2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function PricingPage() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // States to manage the exact view
  const [accountType, setAccountType] = useState<string>("individual");
  const [orgId, setOrgId] = useState<string | null>(null);

  useEffect(() => {
    // 1. Load Razorpay Script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    document.body.appendChild(script);

    // 2. Fetch User Context
    const fetchContext = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUser(user);

      // 3. Find out exactly who they are (Individual or Org)
      const { data: profile } = await supabase
        .from("profiles")
        .select("account_type")
        .eq("id", user.id)
        .single();

      const type = profile?.account_type || "individual";
      setAccountType(type);

      // 4. If they are in a team, get their org details
      if (type !== "individual") {
        const { data: mem } = await supabase
          .from("organization_members")
          .select("org_id")
          .eq("user_id", user.id);

        if (mem && mem.length > 0) {
          setOrgId(mem[0].org_id);
        }
      }
      
      setIsLoading(false);
    };

    fetchContext();
  }, [router]);

  const handlePay = async (plan: "pro" | "enterprise", price: number) => {
    setIsProcessing(true);
    try {
      const targetId = plan === "pro" ? user.id : orgId;
      
      if (plan === "enterprise" && !targetId) {
        alert("Please create an organization workspace first!");
        setIsProcessing(false);
        return;
      }

      // CRITICAL FIX: Ensure receipt is NEVER more than 40 characters for Razorpay
      const safeReceipt = `rcpt_${targetId}`.substring(0, 40);

      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        body: JSON.stringify({ amount: price, receipt: safeReceipt }),
        headers: { "Content-Type": "application/json" },
      });
      
      const order = await res.json();
      if (!order.id) throw new Error("Order creation failed");

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: "INR",
        name: plan === "pro" ? "CollabCanvas Pro" : "CollabCanvas Enterprise",
        order_id: order.id,
        handler: async (response: any) => {
          const v = await fetch("/api/razorpay/verify", {
            method: "POST",
            body: JSON.stringify({ 
              ...response, 
              planType: plan, 
              targetId, 
              accountType 
            }),
            headers: { "Content-Type": "application/json" },
          });
          const result = await v.json();
          if (result.success) {
            // REDIRECT TO THE NEW SUCCESS PAGES
            router.push(plan === "pro" ? "/success/individual" : "/success/enterprise");
          } else {
            alert("Payment verification failed. Check backend console.");
          }
        },
        prefill: { email: user.email },
        theme: { color: plan === "pro" ? "#F97316" : "#2563EB" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (e) {
      alert("Razorpay Error: Please check your internet connection.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-blue-600" size={32}/></div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-500">
        <button onClick={() => router.back()} className="flex items-center gap-2 mb-8 text-slate-500 hover:text-slate-900 transition-all font-bold">
          <ArrowLeft size={20}/> Back
        </button>

        {/* --- VIEW 1: INDIVIDUAL PRO --- */}
        {accountType === "individual" && (
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden text-white">
            <div className="absolute top-0 right-0 bg-orange-600 text-white px-5 py-1.5 rounded-bl-2xl font-black text-xs uppercase tracking-widest">Personal</div>
            <Zap className="text-orange-500 mb-6" size={40} fill="currentColor" />
            <h2 className="text-3xl font-black mb-2">Pro Plan</h2>
            <div className="mb-10 flex items-baseline gap-2">
              <span className="text-6xl font-black">₹999</span><span className="text-slate-400 font-bold text-xl">/mo</span>
            </div>
            <ul className="space-y-5 mb-10 border-t border-slate-800 pt-8">
              <li className="flex gap-3 font-bold text-slate-200"><Check className="text-orange-500" size={24} /> Unlimited Boards</li>
              <li className="flex gap-3 font-bold text-slate-200"><Check className="text-orange-500" size={24} /> 50GB Cloud Storage</li>
              <li className="flex gap-3 font-bold text-slate-200"><Check className="text-orange-500" size={24} /> High-Res Exports</li>
            </ul>
            <button 
              onClick={() => handlePay("pro", 999)} disabled={isProcessing} 
              className="w-full py-5 bg-orange-600 rounded-2xl font-black text-xl hover:bg-orange-700 active:scale-[0.98] transition-all flex justify-center shadow-lg shadow-orange-900/40"
            >
              {isProcessing ? <Loader2 className="animate-spin"/> : "Upgrade Personal"}
            </button>
          </div>
        )}

        {/* --- VIEW 2: ORGANISATION ENTERPRISE --- */}
        {accountType !== "individual" && (
          <div className="bg-white border-4 border-blue-600 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-blue-600 text-white px-5 py-1.5 rounded-bl-2xl font-black text-xs uppercase tracking-widest">Workspace</div>
            <Building2 className="text-blue-600 mb-6" size={40} />
            <h2 className="text-3xl font-black mb-2 text-slate-900">Enterprise</h2>
            <div className="mb-10 flex items-baseline gap-2">
              <span className="text-6xl font-black text-slate-900">₹4,999</span><span className="text-slate-400 font-bold text-xl">/mo</span>
            </div>
            <ul className="space-y-5 mb-10 border-t border-slate-100 pt-8">
              <li className="flex gap-3 font-bold text-slate-700"><ShieldCheck className="text-blue-600" size={24} /> Infinite Team Members</li>
              <li className="flex gap-3 font-bold text-slate-700"><ShieldCheck className="text-blue-600" size={24} /> 200GB Shared Storage</li>
              <li className="flex gap-3 font-bold text-slate-700"><ShieldCheck className="text-blue-600" size={24} /> Full Board History</li>
            </ul>
            
            {/* THE LOCK IS GONE - BUTTON IS ALWAYS HERE */}
            <button 
              onClick={() => handlePay("enterprise", 4999)} disabled={isProcessing} 
              className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-xl hover:bg-blue-700 active:scale-[0.98] transition-all flex justify-center shadow-lg shadow-blue-600/20"
            >
              {isProcessing ? <Loader2 className="animate-spin"/> : "Upgrade Workspace"}
            </button>
          </div>
        )}
        
        <p className="text-center text-slate-400 mt-8 text-xs font-bold uppercase tracking-widest">Secure Payment via Razorpay</p>
      </div>
    </div>
  );
}