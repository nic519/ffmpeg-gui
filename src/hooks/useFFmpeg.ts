import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

export function useFFmpeg() {
  const [ffmpegPath, setFfmpegPath] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<string>("");

  const checkFFmpeg = async () => {
    try {
      setIsChecking(true);
      const path = await invoke<string | null>("check_ffmpeg");
      setFfmpegPath(path);
    } catch (error) {
      console.error("Failed to check FFmpeg:", error);
      setFfmpegPath(null);
    } finally {
      setIsChecking(false);
    }
  };

  const downloadFFmpeg = async () => {
    try {
      setIsDownloading(true);
      setDownloadProgress("正在下载 FFmpeg...");
      const result = await invoke<string>("download_ffmpeg");
      setDownloadProgress(result);
      // 下载完成后重新检查
      await checkFFmpeg();
    } catch (error) {
      setDownloadProgress(`下载失败: ${error}`);
      throw error;
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    checkFFmpeg();
  }, []);

  return {
    ffmpegPath,
    isChecking,
    isDownloading,
    downloadProgress,
    checkFFmpeg,
    downloadFFmpeg,
    hasFFmpeg: ffmpegPath !== null,
  };
}
