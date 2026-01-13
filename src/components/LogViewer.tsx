import { Card, CardBody, Button } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";

interface LogViewerProps {
  className?: string;
}

export function LogViewer({ className }: LogViewerProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unlistenOutput = listen<string>("ffmpeg-output", (event) => {
      setLogs((prev) => [...prev, event.payload]);
    });

    const unlistenError = listen<string>("ffmpeg-error", (event) => {
      setLogs((prev) => [...prev, `[ERROR] ${event.payload}`]);
    });

    const unlistenComplete = listen<string>("ffmpeg-complete", (event) => {
      setLogs((prev) => [...prev, `[COMPLETE] ${event.payload}`]);
    });

    return () => {
      unlistenOutput.then((fn) => fn());
      unlistenError.then((fn) => fn());
      unlistenComplete.then((fn) => fn());
    };
  }, []);

  useEffect(() => {
    if (isExpanded && logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, isExpanded]);

  const clearLogs = () => {
    setLogs([]);
  };

  if (!isExpanded && logs.length === 0) {
    return null;
  }

  return (
    <div className={`${className} glass-dark rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 border-white/10 ${isExpanded ? "scale-100" : "scale-[0.98] opacity-80"}`}>
      <div className="flex items-center justify-between px-6 py-4 bg-white/5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
          </div>
          <h3 className="text-xs font-black text-white/60 uppercase tracking-widest ml-2 flex items-center gap-2">
            Terminal Output
            {logs.length > 0 && <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px]">{logs.length} lines</span>}
          </h3>
        </div>
        
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="flat" 
            className="h-7 min-w-0 px-3 bg-white/5 text-white/40 font-bold text-[10px] uppercase tracking-wider rounded-lg hover:bg-white/10 hover:text-white"
            onClick={clearLogs}
          >
            Clear
          </Button>
          <Button
            size="sm"
            variant="flat"
            className="h-7 min-w-0 px-3 bg-white/10 text-white font-black text-[10px] uppercase tracking-wider rounded-lg hover:bg-white/20"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? "Collapse" : "Expand Console"}
          </Button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-6 h-[400px] overflow-y-auto font-mono text-[12px] leading-relaxed selection:bg-blue-500/30">
          {logs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-20">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>
              </svg>
              <p className="mt-4 font-black uppercase tracking-[0.2em] text-white">No active process</p>
            </div>
          ) : (
            <div className="space-y-1">
              {logs.map((log, index) => {
                const isError = log.includes("[ERROR]");
                const isComplete = log.includes("[COMPLETE]");
                return (
                  <div
                    key={index}
                    className={`flex gap-3 group transition-colors duration-200 ${isError ? "text-red-400/90" : isComplete ? "text-emerald-400/90" : "text-slate-400 hover:text-slate-200"}`}
                  >
                    <span className="text-white/10 select-none w-8 text-right shrink-0">{(index + 1).toString().padStart(3, "0")}</span>
                    <span className="break-all">{log}</span>
                  </div>
                );
              })}
            </div>
          )}
          <div ref={logEndRef} className="h-4" />
        </div>
      )}
    </div>
  );
}
