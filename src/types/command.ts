// 命令相关类型定义

export interface CommandContext {
  file?: string;
  params: Record<string, string | number>;
}

export interface CommandResult {
  success: boolean;
  message?: string;
  output?: string;
}
