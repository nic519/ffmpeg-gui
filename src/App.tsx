import { HeroUIProvider, Button, Tabs, Tab } from "@heroui/react";
import { useState } from "react";
import { useConfig } from "./hooks/useConfig";
import { useFFmpeg } from "./hooks/useFFmpeg";
import { CommandCard } from "./components/CommandCard";
import { ConfigManager } from "./components/ConfigManager";
import { LogViewer } from "./components/LogViewer";
import { FFmpegStatus } from "./components/FFmpegStatus";
import { invoke } from "@tauri-apps/api/core";
import type { CommandTemplate } from "./types/config";

function App() {
  const { config, loading, error, addTemplate, updateTemplate, deleteTemplate, reload } = useConfig();
  const { hasFFmpeg } = useFFmpeg();
  const [activeTab, setActiveTab] = useState("commands");

  const handleExecute = async (
    command: string,
    file?: string,
    params?: Record<string, string | number>
  ) => {
    if (!hasFFmpeg) {
      alert("FFmpeg 未找到。请先下载或安装 FFmpeg。");
      return;
    }

    try {
      const paramsMap = new Map<string, string>();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          paramsMap.set(key, String(value));
        });
      }

      await invoke("execute_ffmpeg", {
        commandTemplate: command,
        file: file || null,
        params: Object.fromEntries(paramsMap),
      });
    } catch (error) {
      console.error("Failed to execute command:", error);
      alert(`执行失败: ${error}`);
    }
  };

  const handleAddTemplate = async (template: CommandTemplate) => {
    await addTemplate(template);
    await reload();
  };

  const handleUpdateTemplate = async (id: string, template: CommandTemplate) => {
    await updateTemplate(id, template);
    await reload();
  };

  const handleDeleteTemplate = async (id: string) => {
    await deleteTemplate(id);
    await reload();
  };

  // 按分类分组模板
  const templatesByCategory = config?.templates.reduce((acc, template) => {
    if (!acc[template.category]) {
      acc[template.category] = [];
    }
    acc[template.category].push(template);
    return acc;
  }, {} as Record<string, CommandTemplate[]>) || {};

  return (
    <HeroUIProvider>
      <div className="w-full h-screen flex flex-col bg-slate-50 relative overflow-hidden">
        {/* 背景装饰 - 保持简单 */}
        <div className="bg-mesh opacity-50" />

        {/* 顶部标题栏 - 增加高度和阴影隔离 */}
        <header className="w-full h-16 shrink-0 glass border-b border-slate-200/50 px-6 flex items-center z-50">
          <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 rotate-3">
                <span className="text-white font-black text-lg">F</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight text-slate-800">
                FFmpeg <span className="text-blue-600">GUI</span>
              </h1>
            </div>
            
            <Tabs
              variant="underlined"
              selectedKey={activeTab}
              onSelectionChange={(key) => setActiveTab(String(key))}
              classNames={{
                tabList: "gap-4",
                cursor: "w-full bg-blue-600",
                tab: "h-16 text-sm font-semibold",
                tabContent: "group-data-[selected=true]:text-blue-600 text-slate-500"
              }}
            >
              <Tab key="commands" title="命令中心" />
              <Tab key="config" title="模板配置" />
            </Tabs>
          </div>
        </header>

        {/* 主内容区 - 确保有足够的底部间距给日志面板 */}
        <main className="flex-1 overflow-y-auto p-6 pb-32">
          <div className="max-w-7xl mx-auto space-y-6">
            <FFmpegStatus />
            
            {activeTab === "commands" ? (
              <div className="animate-in fade-in duration-300">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-10 h-10 border-3 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                  </div>
                ) : error ? (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center text-red-600">
                    加载配置失败: {String(error)}
                  </div>
                ) : config && config.templates.length === 0 ? (
                  <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-2xl">
                    <p className="text-slate-400">暂无命令模板，请在配置管理中添加</p>
                  </div>
                ) : (
                  <div className="space-y-10">
                    {Object.entries(templatesByCategory).map(([category, templates]) => (
                      <div key={category} className="space-y-4">
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                          {category}
                          <div className="flex-1 h-[1px] bg-slate-200" />
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {templates.map((template) => (
                            <CommandCard
                              key={template.id}
                              template={template}
                              onExecute={handleExecute}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="animate-in fade-in duration-300">
                {config && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <ConfigManager
                      templates={config.templates}
                      onAdd={handleAddTemplate}
                      onUpdate={handleUpdateTemplate}
                      onDelete={handleDeleteTemplate}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        {/* 底部日志面板 - 移除固定定位改为相对定位或调整遮挡 */}
        <div className="fixed bottom-0 left-0 w-full p-4 pointer-events-none z-40">
          <div className="max-w-7xl mx-auto pointer-events-auto">
            <LogViewer />
          </div>
        </div>
      </div>
    </HeroUIProvider>
  );
}

export default App;
