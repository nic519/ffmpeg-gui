import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Config, CommandTemplate } from "@/types/config";

export function useConfig() {
  const [config, setConfig] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await invoke<Config>("read_config");
      setConfig(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
      setConfig(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const addTemplate = async (template: CommandTemplate) => {
    try {
      const updated = await invoke<Config>("add_template", { template });
      setConfig(updated);
      return updated;
    } catch (err) {
      throw new Error(err as string);
    }
  };

  const updateTemplate = async (templateId: string, template: CommandTemplate) => {
    try {
      const updated = await invoke<Config>("update_template", {
        templateId,
        template,
      });
      setConfig(updated);
      return updated;
    } catch (err) {
      throw new Error(err as string);
    }
  };

  const deleteTemplate = async (templateId: string) => {
    try {
      const updated = await invoke<Config>("delete_template", { templateId });
      setConfig(updated);
      return updated;
    } catch (err) {
      throw new Error(err as string);
    }
  };

  const reload = async () => {
    try {
      const updated = await invoke<Config>("reload_config");
      setConfig(updated);
      return updated;
    } catch (err) {
      throw new Error(err as string);
    }
  };

  return {
    config,
    loading,
    error,
    loadConfig,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    reload,
  };
}
