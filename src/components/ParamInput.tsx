import { Input, Select, SelectItem } from "@heroui/react";
import type { ParamConfig } from "@/types/config";

interface ParamInputProps {
  paramKey: string;
  config: ParamConfig;
  value: string | number | undefined;
  onChange: (value: string | number) => void;
}

export function ParamInput({ paramKey, config, value, onChange }: ParamInputProps) {
  const displayValue = value ?? config.default ?? "";

  const inputClassNames = {
    label: "text-[10px] font-black uppercase tracking-widest text-slate-400 group-data-[filled=true]:-translate-y-[calc(50%_+_12px)]",
    inputWrapper: "h-12 bg-white/50 border-slate-200 group-hover:border-blue-400 group-data-[focus=true]:border-blue-500 group-data-[focus=true]:ring-4 group-data-[focus=true]:ring-blue-500/10 transition-all duration-300 rounded-xl border",
    input: "text-sm font-bold text-slate-700",
    trigger: "h-12 bg-white/50 border-slate-200 group-hover:border-blue-400 group-data-[focus=true]:border-blue-500 rounded-xl border shadow-none",
    value: "text-sm font-bold text-slate-700",
  };

  switch (config.type) {
    case "select":
      return (
        <Select
          label={config.label}
          variant="flat"
          labelPlacement="inside"
          classNames={inputClassNames}
          selectedKeys={displayValue ? [String(displayValue)] : []}
          onSelectionChange={(keys) => {
            const selected = Array.from(keys)[0];
            if (selected) {
              onChange(String(selected));
            }
          }}
        >
          {config.options?.map((option) => (
            <SelectItem 
              key={option} 
              value={option}
              classNames={{
                base: "rounded-lg data-[hover=true]:bg-blue-50 data-[hover=true]:text-blue-600 transition-colors",
                title: "text-sm font-semibold",
              }}
            >
              {option}
            </SelectItem>
          ))}
        </Select>
      );

    case "number":
      return (
        <Input
          type="number"
          label={config.label}
          variant="flat"
          labelPlacement="inside"
          classNames={inputClassNames}
          value={String(displayValue)}
          onChange={(e) => {
            const num = parseFloat(e.target.value);
            if (!isNaN(num)) {
              onChange(num);
            }
          }}
          min={config.min}
          max={config.max}
        />
      );

    case "text":
    default:
      return (
        <Input
          type="text"
          label={config.label}
          variant="flat"
          labelPlacement="inside"
          classNames={inputClassNames}
          value={String(displayValue)}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}
