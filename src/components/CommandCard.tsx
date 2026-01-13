import { Card, CardBody, CardHeader, Button } from "@heroui/react";
import { useState, useEffect } from "react";
import type { CommandTemplate } from "@/types/config";
import { FileInput } from "./FileInput";
import { ParamInput } from "./ParamInput";
import { replacePlaceholders, requiresFile, getRequiredParams } from "@/utils/placeholder";

interface CommandCardProps {
  template: CommandTemplate;
  onExecute: (command: string, file?: string, params?: Record<string, string | number>) => void;
}

export function CommandCard({ template, onExecute }: CommandCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [file, setFile] = useState<string>("");
  const [params, setParams] = useState<Record<string, string | number>>({});
  const [preview, setPreview] = useState<string>("");

  const needsFile = requiresFile(template);
  const requiredParams = getRequiredParams(template);

  // 初始化参数默认值
  useEffect(() => {
    const initialParams: Record<string, string | number> = {};
    if (template.params) {
      Object.entries(template.params).forEach(([key, config]) => {
        if (config.default !== undefined) {
          initialParams[key] =
            typeof config.default === "number"
              ? config.default
              : String(config.default);
        }
      });
    }
    setParams(initialParams);
    setFile("");
  }, [template]);

  // 更新预览
  useEffect(() => {
    try {
      const previewCommand = replacePlaceholders(template.command, {
        file: file || undefined,
        params: params,
      });
      setPreview(previewCommand);
    } catch (error) {
      setPreview("命令预览生成失败");
    }
  }, [params, file, template.command]);

  const handleParamChange = (key: string, value: string | number) => {
    const newParams = { ...params, [key]: value };
    setParams(newParams);
  };

  const handleFileChange = (path: string) => {
    setFile(path);
  };

  const handleExecute = () => {
    if (needsFile && !file) {
      alert("请选择文件");
      return;
    }

    // 检查必需参数
    for (const paramKey of requiredParams) {
      if (!(paramKey in params)) {
        alert(`请填写参数: ${template.params?.[paramKey]?.label || paramKey}`);
        return;
      }
    }

    onExecute(template.command, file || undefined, params);
  };

  return (
    <Card className="bg-white border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden group">
      <CardHeader className="flex flex-col items-start p-5 pb-0 gap-3">
        <div className="flex items-center gap-3 w-full">
          <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-xl border border-slate-100 group-hover:scale-110 transition-transform">
            {template.icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-slate-800 truncate">{template.name}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{template.category}</p>
          </div>
        </div>
        
        {template.description && (
          <p className="text-xs text-slate-500 line-clamp-2 min-h-[2rem]">
            {template.description}
          </p>
        )}
      </CardHeader>

      <CardBody className="p-5 flex flex-col gap-4">
        <Button
          size="sm"
          variant="flat"
          className="w-full font-bold text-xs bg-slate-100 text-slate-600 hover:bg-blue-600 hover:text-white transition-all rounded-xl"
          onPress={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "收起参数" : "配置参数"}
        </Button>

        {isExpanded && (
          <div className="flex flex-col gap-5 pt-2 animate-in fade-in slide-in-from-top-1">
            {needsFile && (
              <FileInput
                value={file}
                onChange={handleFileChange}
                label="输入文件"
              />
            )}

            {template.params && Object.keys(template.params).length > 0 && (
              <div className="grid grid-cols-1 gap-4">
                {Object.entries(template.params).map(([key, config]) => (
                  <ParamInput
                    key={key}
                    paramKey={key}
                    config={config}
                    value={params[key]}
                    onChange={(value) => handleParamChange(key, value)}
                  />
                ))}
              </div>
            )}

            {preview && (
              <div className="bg-slate-900 rounded-xl p-3 relative group/preview">
                <code className="text-[10px] break-all text-blue-400 font-mono block leading-relaxed opacity-80">
                  {preview}
                </code>
              </div>
            )}

            <Button
              color="primary"
              size="md"
              className="w-full bg-blue-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/20"
              onPress={handleExecute}
              isDisabled={needsFile && !file}
            >
              运行命令
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
