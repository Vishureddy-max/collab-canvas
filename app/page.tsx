import Link from "next/link";
import { Pencil, Zap, Users, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] font-sans text-slate-900 overflow-x-hidden">
      <header className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#FF6A3E] rounded-full flex items-center justify-center">
            <Pencil className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-xl tracking-tight">CollabCanvas</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-sm font-medium hover:text-slate-600 transition">
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-[#FF6A3E] text-white px-5 py-2.5 rounded-lg hover:bg-[#ff5522] transition"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-20 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 px-4 py-1.5 bg-white border border-slate-200 rounded-full shadow-sm mb-8">
          <Zap className="w-4 h-4 text-[#FF6A3E]" />
          <span className="text-sm text-slate-500 font-medium">
            Real-time collaborative whiteboard
          </span>
        </div>

        <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
          Think together,{" "}
          <span className="bg-[#1C4ED8] text-white px-2 py-1 leading-[1.1]">
            draw
          </span>
          <br />
          <span className="bg-[#1C4ED8] text-white px-2 py-1 leading-[1.1]">
            together
          </span>
        </h1>

        <p className="text-lg text-slate-500 mb-10 max-w-2xl leading-relaxed">
          CollabCanvas is the real-time whiteboard where teams sketch ideas, map
          flows, and brainstorm — all on one infinite canvas.
        </p>

        <div className="flex items-center gap-4">
          <Link
            href="/signup"
            className="flex items-center gap-2 bg-[#FF6A3E] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#ff5522] transition"
          >
            Start for free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-lg font-medium hover:bg-slate-50 transition"
          >
            Log in
          </Link>
        </div>
      </main>

      <div className="max-w-5xl mx-auto px-6 mt-20 relative">
        <div className="bg-white rounded-xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-slate-200 overflow-hidden">
          <div className="flex items-center px-4 py-3 border-b border-slate-100 bg-white">
            <div className="flex gap-1.5 mr-4">
              <div className="w-3 h-3 rounded-full bg-[#FF5F56]"></div>
              <div className="w-3 h-3 rounded-full bg-[#FFBD2E]"></div>
              <div className="w-3 h-3 rounded-full bg-[#27C93F]"></div>
            </div>
            <span className="text-xs font-medium text-slate-400">
              Team Brainstorm — 4 collaborators
            </span>
          </div>

          <div className="h-[400px] w-full relative overflow-hidden bg-[#FAFAFA]" 
               style={{
                 backgroundImage: 'radial-gradient(#E2E8F0 1px, transparent 1px)',
                 backgroundSize: '40px 40px'
               }}>
            
            <div className="absolute inset-0">
              <svg className="absolute w-full h-full pointer-events-none" viewBox="0 0 800 400">
                <path d="M 200 150 Q 300 80 400 150 T 600 100" fill="none" stroke="#FF6A3E" strokeWidth="3" />
              </svg>
              <div className="absolute top-[125px] left-[320px] flex items-center gap-1 z-10">
                <div className="w-3 h-3 bg-[#FF6A3E] rounded-full border-2 border-white shadow-sm"></div>
                <div className="bg-[#FF6A3E] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm shadow-sm">
                  Alex
                </div>
              </div>
              <svg className="absolute top-[180px] left-[220px] w-32 h-24" viewBox="0 0 100 100">
                <polygon points="50,10 90,50 50,90 10,50" fill="transparent" stroke="#1E293B" strokeWidth="2" />
              </svg>
              <div className="absolute top-[160px] left-[450px] w-20 h-20 rounded-full border-2 border-[#22C55E] bg-[#22C55E]/5"></div>
              <div className="absolute top-[210px] left-[480px] flex items-center gap-1 z-10">
                <div className="w-3 h-3 bg-[#22C55E] rounded-full border-2 border-white shadow-sm"></div>
                <div className="bg-[#22C55E] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm shadow-sm">
                  Sarah
                </div>
              </div>
              <div className="absolute top-[130px] left-[550px] w-24 h-16 rounded border-2 border-[#F59E0B] bg-[#F59E0B]/5"></div>
            </div>
          </div>
        </div>
      </div>

      <section className="max-w-5xl mx-auto px-6 py-32">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 flex flex-col items-start text-left">
            <div className="w-10 h-10 bg-[#FFF0EC] rounded-full flex items-center justify-center mb-6">
              <Pencil className="w-5 h-5 text-[#FF6A3E]" />
            </div>
            <h3 className="font-bold text-lg mb-3">Draw Together</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Sketch, diagram, and brainstorm on a shared infinite canvas in real time.
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 flex flex-col items-start text-left">
            <div className="w-10 h-10 bg-[#FFF0EC] rounded-full flex items-center justify-center mb-6">
              <Users className="w-5 h-5 text-[#FF6A3E]" />
            </div>
            <h3 className="font-bold text-lg mb-3">Team Workspaces</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Create organizations, invite team members, and manage boards collaboratively.
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 flex flex-col items-start text-left">
            <div className="w-10 h-10 bg-[#FFF0EC] rounded-full flex items-center justify-center mb-6">
              <Zap className="w-5 h-5 text-[#FF6A3E]" />
            </div>
            <h3 className="font-bold text-lg mb-3">Instant Sync</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Every stroke syncs instantly across all connected clients via WebSockets.
            </p>
          </div>
        </div>
      </section>

      <footer className="max-w-7xl mx-auto px-6 py-8 border-t border-slate-200 flex items-center justify-between">
        <span className="text-sm text-slate-400">© 2026 CollabCanvas</span>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#FF6A3E] rounded-full flex items-center justify-center">
            <Pencil className="text-white w-3 h-3" />
          </div>
          <span className="font-bold text-sm">CollabCanvas</span>
        </div>
      </footer>
    </div>
  );
}