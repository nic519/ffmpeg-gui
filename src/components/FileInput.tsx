import { open } from "@tauri-apps/plugin-dialog";
import { useState, useEffect, useRef } from "react";
import { listen } from "@tauri-apps/api/event";

interface FileInputProps {
  value?: string;
  onChange: (path: string) => void;
  accept?: string;
  label?: string;
}

export function FileInput({ value, onChange, accept, label }: FileInputProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const handleSelectFile = async () => {
    try {
      const extensions = accept
        ? accept
            .split(",")
            .map((ext) => ext.trim().replace(/^\./, ""))
            .filter((ext) => ext.length > 0)
        : undefined;

      const selected = await open({
        multiple: false,
        filters: extensions
          ? [
              {
                name: accept?.includes(",") ? "支持的文件" : extensions[0].toUpperCase() + " 文件",
                extensions: extensions,
              },
            ]
          : undefined,
      });

      if (selected) {
        const filePath = Array.isArray(selected) ? selected[0] : selected;
        if (filePath && typeof filePath === "string") {
          onChange(filePath);
        }
      }
    } catch (error) {
      console.error("Failed to select file:", error);
    }
  };

  // 监听 Tauri 文件拖拽事件
  useEffect(() => {
    let unlistenDrop: (() => void) | undefined;
    let unlistenHover: (() => void) | undefined;
    let unlistenCancel: (() => void) | undefined;

    const setupListeners = async () => {
      try {
        // Tauri v2: drag-and-drop events
        unlistenDrop = await listen<{ paths?: string[] }>("tauri://drag-drop", (event) => {
          const paths = event.payload?.paths ?? [];
          if (paths.length === 0) return;

          const filePath = paths[0];
          if (accept) {
            const extensions = accept
              .split(",")
              .map((ext) => ext.trim().replace(/^\./, "").toLowerCase());
            const fileExt = filePath.split(".").pop()?.toLowerCase();
            if (fileExt && !extensions.includes(fileExt)) {
              alert(`不支持的文件类型。支持的类型: ${extensions.join(", ")}`);
              setIsDragging(false);
              return;
            }
          }

          onChange(filePath);
          setIsDragging(false);
        });

        unlistenHover = await listen("tauri://drag-enter", () => {
          setIsDragging(true);
        });

        unlistenCancel = await listen("tauri://drag-leave", () => {
          setIsDragging(false);
        });
      } catch (error) {
        console.error("Failed to setup file drop listeners:", error);
      }
    };

    setupListeners();

    return () => {
      unlistenDrop?.();
      unlistenHover?.();
      unlistenCancel?.();
    };
  }, [onChange, accept]);

  return (
    <div className="w-full space-y-2">
      {label && <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</p>}
      <div
        ref={dropZoneRef}
        className={`relative overflow-hidden border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? "border-blue-500 bg-blue-50/30 scale-[0.98]"
            : "border-slate-200 hover:border-blue-400 hover:bg-slate-50/50"
        }`}
        onClick={handleSelectFile}
      >
        <div className="flex flex-col items-center gap-2 relative z-10">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isDragging ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-400"}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          
          {value ? (
            <div className="w-full">
              <p className="text-xs font-bold text-slate-700 truncate">{value.split(/[\\\/]/).pop()}</p>
              <p className="text-[9px] text-slate-400 truncate mt-0.5">{value}</p>
            </div>
          ) : (
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-slate-600">点击或拖拽文件</p>
              <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">
                {accept ? accept.toUpperCase() : "所有文件"}
              </p>
            </div>
          )}
        </div>
      </div>
      
      {value && (
        <div className="flex justify-end">
          <button
            className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
          >
            移除文件
          </button>
        </div>
      )}
    </div>
  );
}
