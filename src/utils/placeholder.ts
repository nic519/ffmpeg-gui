import type { CommandTemplate, ParamConfig } from "@/types/config";

export interface PlaceholderContext {
  file?: string;
  params: Record<string, string | number>;
}

/**
 * 提取命令模板中的所有占位符
 */
export function extractPlaceholders(command: string): string[] {
  const placeholderRegex = /\{([^}]+)\}/g;
  const placeholders: string[] = [];
  let match;

  while ((match = placeholderRegex.exec(command)) !== null) {
    placeholders.push(match[1]);
  }

  return [...new Set(placeholders)]; // 去重
}

/**
 * 解析文件路径信息
 */
function parseFilePath(filePath: string) {
  // 使用字符串操作而不是Node.js path模块（浏览器环境）
  const lastSlash = Math.max(filePath.lastIndexOf("/"), filePath.lastIndexOf("\\"));
  const dir = lastSlash >= 0 ? filePath.substring(0, lastSlash) : "";
  const fileName = lastSlash >= 0 ? filePath.substring(lastSlash + 1) : filePath;
  
  const lastDot = fileName.lastIndexOf(".");
  const ext = lastDot >= 0 ? fileName.substring(lastDot + 1) : "";
  const name = lastDot >= 0 ? fileName.substring(0, lastDot) : fileName;

  return {
    path: filePath,
    dir,
    name,
    ext,
  };
}

/**
 * 替换占位符
 */
export function replacePlaceholders(
  command: string,
  context: PlaceholderContext
): string {
  let result = command;

  if (context.file) {
    const fileInfo = parseFilePath(context.file);

    // 替换文件相关占位符
    result = result.replace(/\{file\}/g, context.file);
    result = result.replace(/\{file\.path\}/g, fileInfo.path);
    result = result.replace(/\{file\.name\}/g, fileInfo.name);
    result = result.replace(/\{file\.ext\}/g, fileInfo.ext);
    result = result.replace(/\{file\.dir\}/g, fileInfo.dir);
  }

  // 替换参数占位符
  Object.entries(context.params).forEach(([key, value]) => {
    const regex = new RegExp(`\\{param:${key}\\}`, "g");
    result = result.replace(regex, String(value));
  });

  return result;
}

/**
 * 检查命令模板是否需要文件输入
 */
export function requiresFile(template: CommandTemplate): boolean {
  const placeholders = extractPlaceholders(template.command);
  return placeholders.some((p) => p === "file" || p.startsWith("file."));
}

/**
 * 获取命令模板需要的参数列表
 */
export function getRequiredParams(template: CommandTemplate): string[] {
  const placeholders = extractPlaceholders(template.command);
  return placeholders
    .filter((p) => p.startsWith("param:"))
    .map((p) => p.replace("param:", ""));
}
