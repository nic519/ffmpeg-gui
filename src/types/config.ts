// 配置类型定义

export type ParamType = "text" | "select" | "number";

export interface ParamConfig {
  type: ParamType;
  label: string;
  default?: string | number;
  options?: string[]; // 用于select类型
  min?: number; // 用于number类型
  max?: number; // 用于number类型
}

export interface CommandTemplate {
  id: string;
  name: string;
  category: string;
  description?: string;
  command: string;
  params?: Record<string, ParamConfig>;
  icon?: string;
}

export interface Config {
  version: string;
  templates: CommandTemplate[];
}
