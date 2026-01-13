import { Card, CardBody, Button, Spinner } from "@heroui/react";
import { useFFmpeg } from "../hooks/useFFmpeg";

export function FFmpegStatus() {
  const {
    ffmpegPath,
    isChecking,
    isDownloading,
    downloadProgress,
    hasFFmpeg,
    checkFFmpeg,
    downloadFFmpeg,
  } = useFFmpeg();

  if (isChecking) {
    return (
      <div className="glass rounded-2xl p-4 flex items-center justify-center gap-3 animate-pulse border-white/40">
        <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <span className="text-sm font-bold text-slate-500 tracking-tight">正在初始化引擎...</span>
      </div>
    );
  }

  if (hasFFmpeg) {
    return (
      <div className="glass bg-linear-to-r from-emerald-500/5 to-teal-500/5 border-emerald-100 rounded-2xl p-4 flex items-center justify-between group">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:rotate-6 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-black text-slate-800 tracking-tight">FFmpeg 核心已连接</h4>
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">Engine Status: Ready</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden md:block px-3 py-1 bg-white/50 rounded-lg border border-white/50">
             <p className="text-[10px] font-mono text-slate-400 truncate max-w-[200px]">{ffmpegPath}</p>
          </div>
          <Button 
            size="sm" 
            variant="flat" 
            className="h-8 min-w-0 px-3 bg-white text-slate-600 font-bold text-[10px] uppercase tracking-wider rounded-lg border border-slate-100 shadow-sm hover:bg-slate-50"
            onPress={checkFFmpeg}
          >
            刷新
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass bg-linear-to-r from-amber-500/5 to-orange-500/5 border-amber-100 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          </svg>
        </div>
        <div>
          <h4 className="text-base font-black text-slate-800 tracking-tight">核心引擎缺失</h4>
          <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mt-0.5">Required for all operations</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {downloadProgress && (
          <div className="px-3 py-1.5 bg-amber-100/50 rounded-xl border border-amber-200">
            <span className="text-[10px] font-black text-amber-700 uppercase tracking-tight animate-pulse">{downloadProgress}</span>
          </div>
        )}
        <div className="flex gap-2">
          <Button
            color="primary"
            size="md"
            className="bg-linear-to-r from-blue-600 to-indigo-600 text-white font-black text-xs uppercase tracking-widest px-6 rounded-xl shadow-lg shadow-blue-500/20"
            onPress={downloadFFmpeg}
            isLoading={isDownloading}
            isDisabled={isDownloading}
          >
            {isDownloading ? "正在获取引擎..." : "一键部署 FFmpeg"}
          </Button>
          <Button 
            size="md" 
            variant="flat" 
            className="bg-white text-slate-600 font-bold text-xs uppercase tracking-widest px-4 rounded-xl border border-slate-100"
            onPress={checkFFmpeg}
          >
            手动检测
          </Button>
        </div>
      </div>
    </div>
  );
}
