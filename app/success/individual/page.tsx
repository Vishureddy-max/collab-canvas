import Link from "next/link";
import { Zap, ArrowRight, CheckCircle2 } from "lucide-react";

export default function IndividualSuccessPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-2xl text-center animate-in zoom-in-95 duration-500">
        
        {/* Animated Icon */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 bg-orange-100 rounded-full animate-ping opacity-70"></div>
          <div className="relative bg-orange-500 text-white w-24 h-24 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/30">
            <CheckCircle2 size={48} />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white w-10 h-10 rounded-full flex items-center justify-center border-4 border-white">
            <Zap size={20} fill="currentColor" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Pro Activated!</h1>
        <p className="text-slate-500 font-medium mb-10 leading-relaxed">
          Payment successful. Your personal workspace is now supercharged with unlimited boards, 50GB storage, and high-res exports.
        </p>

        <Link 
          href="/dashboard" 
          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-orange-600 transition-colors shadow-lg flex items-center justify-center gap-2 group"
        >
          Go to My Dashboard 
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      
      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-12">
        Receipt sent to your email
      </p>
    </div>
  );
}