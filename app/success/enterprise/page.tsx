import Link from "next/link";
import { Building2, ArrowRight, CheckCircle2, Users } from "lucide-react";

export default function EnterpriseSuccessPage() {
  return (
    <div className="min-h-screen bg-[#EFF6FF] flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white border-4 border-blue-600 rounded-[2.5rem] p-10 shadow-2xl shadow-blue-900/10 text-center animate-in slide-in-from-bottom-8 duration-500">
        
        {/* Animated Icon */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 bg-blue-100 rounded-full animate-pulse"></div>
          <div className="relative bg-blue-600 text-white w-24 h-24 rounded-full flex items-center justify-center shadow-lg shadow-blue-600/30">
            <CheckCircle2 size={48} />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-white text-blue-600 w-10 h-10 rounded-full flex items-center justify-center border-4 border-white shadow-sm">
            <Building2 size={20} />
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Enterprise Active!</h1>
        <p className="text-blue-600 font-bold text-sm uppercase tracking-widest mb-6">Unlimited Team Workspace</p>
        
        <p className="text-slate-500 font-medium mb-10 leading-relaxed">
          Payment successful. Your organization can now invite infinite members and access 200GB of shared cloud storage.
        </p>

        <Link 
          href="/org-dashboard" 
          className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-700 transition-colors shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2 group"
        >
          Enter Workspace 
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest mt-12">
        <Users size={14} /> Team upgraded successfully
      </div>
    </div>
  );
}