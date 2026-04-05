"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, Copy, Users, MousePointer2, Pencil, 
  Square, Circle, Trash2, Loader2, ShieldAlert,
  Eraser, Type 
} from "lucide-react";
import { supabase } from "../../../lib/supabase";

type CursorData = {
  id: string;
  x: number;
  y: number;
  name: string;
  color: string;
};

export default function CanvasRoom() {
  const params = useParams();
  const router = useRouter();
  const boardId = params.id as string;
  
  // Security & Loading State
  const [isInitializing, setIsInitializing] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  // App State
  const [activeTool, setActiveTool] = useState("pencil");
  const [activeColor, setActiveColor] = useState("#EF4444");
  const [boardName, setBoardName] = useState("Loading...");
  const [myName, setMyName] = useState("Loading...");
  
  // Floating Text Input State
  const [textInput, setTextInput] = useState({ visible: false, x: 0, y: 0, val: "" });
  
  // Real-time State
  const channelRef = useRef<any>(null);
  const myClientId = useRef(Math.random().toString(36).substring(2, 15)).current;
  const [cursors, setCursors] = useState<Record<string, CursorData>>({});
  
  // Drawing State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const snapshotRef = useRef<ImageData | null>(null);
  
  const colors = ["#0F172A", "#EF4444", "#22C55E", "#F97316", "#A855F7"];

  // 1. Initialize Auth, Fetch Data, and Check Permissions
  useEffect(() => {
    const initBoard = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return; 
      }

      // Fetch name from the new profiles table
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", session.user.id)
        .single();

      setMyName(profileData?.full_name || session.user.email?.split("@")[0] || "Guest");

      const { data, error } = await supabase
        .from("boards")
        .select("name, canvas_state")
        .eq("id", boardId)
        .single();

      if (error || !data) {
        setAccessDenied(true);
        setIsInitializing(false);
        return;
      }

      setBoardName(data.name);
      
      setTimeout(() => {
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight - 56;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            
            if (data.canvas_state) {
              const img = new Image();
              img.onload = () => ctx.drawImage(img, 0, 0);
              img.src = data.canvas_state;
            }
          }
        }
      }, 100);

      setIsInitializing(false);
    };

    initBoard();
  }, [boardId, router]);

  // 2. Setup Real-time WebSockets
  useEffect(() => {
    if (isInitializing || accessDenied) return;

    const channel = supabase.channel(`board-${boardId}`, {
      config: { broadcast: { self: false } },
    });

    channel.on("broadcast", { event: "draw" }, ({ payload }) => {
      drawLine(payload.x0, payload.y0, payload.x1, payload.y1, payload.color, payload.tool, false);
    });

    channel.on("broadcast", { event: "shape" }, ({ payload }) => {
      drawShape(payload.tool, payload.x0, payload.y0, payload.x1, payload.y1, payload.color, false);
    });

    channel.on("broadcast", { event: "text" }, ({ payload }) => {
      drawText(payload.text, payload.x, payload.y, payload.color, false);
    });

    channel.on("broadcast", { event: "clear" }, () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    channel.on("broadcast", { event: "cursor" }, ({ payload }) => {
      setCursors((prev) => ({
        ...prev,
        [payload.id]: payload,
      }));
    });

    channel.subscribe();
    channelRef.current = channel;

    return () => { supabase.removeChannel(channel); };
  }, [boardId, isInitializing, accessDenied]);

  const saveToDatabase = async () => {
    const canvas = canvasRef.current;
    if (canvas) {
      await supabase.from("boards").update({ canvas_state: canvas.toDataURL() }).eq("id", boardId);
    }
  };

  // --- Drawing Helpers ---
  const drawLine = (x0: number, y0: number, x1: number, y1: number, color: string, tool: string, emit: boolean) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    
    ctx.beginPath();
    ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
    ctx.lineWidth = tool === "eraser" ? 24 : 4;
    ctx.strokeStyle = color;
    
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.closePath();
    ctx.globalCompositeOperation = "source-over"; 

    if (emit) {
      channelRef.current?.send({
        type: "broadcast", event: "draw",
        payload: { x0, y0, x1, y1, color, tool },
      });
    }
  };

  const drawShape = (tool: string, x0: number, y0: number, x1: number, y1: number, color: string, emit: boolean) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;

    if (tool === "rectangle") {
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    } else if (tool === "circle") {
      const radius = Math.sqrt(Math.pow(x1 - x0, 2) + Math.pow(y1 - y0, 2));
      ctx.arc(x0, y0, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
    
    ctx.closePath();

    if (emit) {
      channelRef.current?.send({
        type: "broadcast", event: "shape",
        payload: { tool, x0, y0, x1, y1, color },
      });
    }
  };

  const drawText = (text: string, x: number, y: number, color: string, emit: boolean) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);

    if (emit) {
      channelRef.current?.send({
        type: "broadcast", event: "text",
        payload: { text, x, y, color },
      });
      saveToDatabase();
    }
  };

  // --- Mouse Events ---
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTool === "text") {
      setTextInput({ visible: true, x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY, val: "" });
      return;
    }

    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !canvasRef.current) return;

    snapshotRef.current = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
    lastPos.current = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
    setIsDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const currentX = e.nativeEvent.offsetX;
    const currentY = e.nativeEvent.offsetY;
    
    if (channelRef.current && myName !== "Loading...") {
      channelRef.current.send({
        type: "broadcast", event: "cursor",
        payload: { id: myClientId, x: currentX, y: currentY, name: myName, color: activeColor },
      });
    }

    if (!isDrawing) return;
    
    if (activeTool === "pencil" || activeTool === "eraser") {
      drawLine(lastPos.current.x, lastPos.current.y, currentX, currentY, activeColor, activeTool, true);
      lastPos.current = { x: currentX, y: currentY };
    } else if (activeTool === "rectangle" || activeTool === "circle") {
      const ctx = canvasRef.current?.getContext("2d");
      if (ctx && snapshotRef.current) {
        ctx.putImageData(snapshotRef.current, 0, 0);
        drawShape(activeTool, lastPos.current.x, lastPos.current.y, currentX, currentY, activeColor, false);
      }
    }
  };

  const stopDrawing = async (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDrawing) {
      setIsDrawing(false);
      const currentX = e.nativeEvent.offsetX;
      const currentY = e.nativeEvent.offsetY;

      if (activeTool === "rectangle" || activeTool === "circle") {
        drawShape(activeTool, lastPos.current.x, lastPos.current.y, currentX, currentY, activeColor, true);
      }
      
      saveToDatabase();
    }
  };

  const handleTextSubmit = () => {
    if (textInput.val.trim()) {
      drawText(textInput.val, textInput.x, textInput.y + 16, activeColor, true);
    }
    setTextInput({ ...textInput, visible: false, val: "" });
  };

  const clearCanvas = async () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      channelRef.current?.send({ type: "broadcast", event: "clear" });
      await supabase.from("boards").update({ canvas_state: null }).eq("id", boardId);
    }
  };

  if (isInitializing) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF6A3E]" />
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#FAFAFA] px-4 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
        <p className="text-slate-500 mb-8 max-w-md text-sm">
          You don't have permission to view this board. It might belong to another workspace, or the link may be incorrect.
        </p>
        <Link 
          href="/dashboard"
          className="px-6 py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#FAFAFA] overflow-hidden font-sans text-slate-900 relative">
      
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 z-30 relative">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="text-slate-500 hover:text-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{boardName}</span>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-xs font-mono truncate max-w-[120px]">
              {boardId}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => { navigator.clipboard.writeText(boardId); alert("ID Copied!"); }} className="flex items-center gap-2 text-sm text-slate-600 font-medium hover:text-slate-900 transition-colors">
            <Copy className="w-4 h-4" />
            Copy ID
          </button>
          <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
            <div className="flex items-center gap-1 text-slate-500 text-sm">
              <Users className={`w-4 h-4 ${Object.keys(cursors).length > 0 ? "text-[#FF6A3E]" : ""}`} />
              <span className={Object.keys(cursors).length > 0 ? "font-bold text-slate-900" : ""}>
                {Object.keys(cursors).length + 1}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 relative w-full h-full bg-[#FAFAFA]"
           style={{ backgroundImage: 'radial-gradient(#E2E8F0 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        
        {/* Toolbar */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-white rounded-xl shadow-lg border border-slate-100 p-2 flex flex-col gap-2 z-30">
          <div className="flex flex-col gap-1 border-b border-slate-100 pb-2">
            <button onClick={() => setActiveTool("pencil")} className={`p-2 rounded-lg transition-colors ${activeTool === "pencil" ? "bg-[#FF6A3E] text-white shadow-sm" : "text-slate-500 hover:bg-slate-100"}`}>
              <Pencil className="w-5 h-5" />
            </button>
            <button onClick={() => setActiveTool("text")} className={`p-2 rounded-lg transition-colors ${activeTool === "text" ? "bg-[#FFF0EC] text-[#FF6A3E]" : "text-slate-500 hover:bg-slate-100"}`}>
              <Type className="w-5 h-5" />
            </button>
            <button onClick={() => setActiveTool("rectangle")} className={`p-2 rounded-lg transition-colors ${activeTool === "rectangle" ? "bg-[#FFF0EC] text-[#FF6A3E]" : "text-slate-500 hover:bg-slate-100"}`}>
              <Square className="w-5 h-5" />
            </button>
            <button onClick={() => setActiveTool("circle")} className={`p-2 rounded-lg transition-colors ${activeTool === "circle" ? "bg-[#FFF0EC] text-[#FF6A3E]" : "text-slate-500 hover:bg-slate-100"}`}>
              <Circle className="w-5 h-5" />
            </button>
            <button onClick={() => setActiveTool("eraser")} className={`p-2 rounded-lg transition-colors ${activeTool === "eraser" ? "bg-slate-800 text-white" : "text-slate-500 hover:bg-slate-100"}`}>
              <Eraser className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-col gap-2 py-2 border-b border-slate-100 items-center">
            {colors.map((color) => (
              <button key={color} onClick={() => setActiveColor(color)} className={`w-6 h-6 rounded-full transition-transform ${activeColor === color ? "scale-125 ring-2 ring-offset-2 ring-slate-300" : "hover:scale-110"}`} style={{ backgroundColor: color }} />
            ))}
          </div>
          <div className="flex flex-col gap-1 pt-2">
            <button onClick={clearCanvas} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-2" title="Clear Canvas">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Floating Text Input */}
        {textInput.visible && (
          <input
            type="text"
            autoFocus
            value={textInput.val}
            onChange={(e) => setTextInput({ ...textInput, val: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") handleTextSubmit(); }}
            onBlur={handleTextSubmit}
            className="absolute z-40 bg-transparent outline-none border-b-2 border-dashed border-[#FF6A3E] font-sans font-bold"
            style={{ 
              left: textInput.x, 
              top: textInput.y - 10, 
              color: activeColor, 
              fontSize: "20px" 
            }}
            placeholder="Type here..."
          />
        )}

        {/* Multiplayer Cursors Overlay */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          {Object.values(cursors).map((cursor) => {
            const showNameTag = Object.keys(cursors).length > 0;
            return (
              <div 
                key={cursor.id} 
                className="absolute flex flex-col transition-all duration-75 ease-linear pointer-events-none" 
                style={{ left: cursor.x, top: cursor.y }}
              >
                <MousePointer2 className="w-5 h-5" style={{ color: cursor.color, fill: cursor.color }} />
                {showNameTag && (
                  <div 
                    className="text-white text-[10px] font-bold px-2 py-0.5 rounded-sm shadow-sm whitespace-nowrap mt-1 ml-3 w-max animate-in fade-in duration-300" 
                    style={{ backgroundColor: cursor.color }}
                  >
                    {cursor.name}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Canvas */}
        <canvas 
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
          className="absolute inset-0 cursor-crosshair touch-none z-10" 
        />
      </div>
    </div>
  );
}