import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Textarea,
  useDisclosure,
} from "@heroui/react";
import { useState } from "react";
import type { CommandTemplate, ParamConfig } from "@/types/config";

interface ConfigManagerProps {
  templates: CommandTemplate[];
  onAdd: (template: CommandTemplate) => Promise<void>;
  onUpdate: (id: string, template: CommandTemplate) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ConfigManager({
  templates,
  onAdd,
  onUpdate,
  onDelete,
}: ConfigManagerProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editingTemplate, setEditingTemplate] = useState<CommandTemplate | null>(null);
  const [formData, setFormData] = useState<Partial<CommandTemplate>>({
    id: "",
    name: "",
    category: "",
    description: "",
    command: "",
    params: {},
    icon: "",
  });

  const handleOpenAdd = () => {
    setEditingTemplate(null);
    setFormData({
      id: "",
      name: "",
      category: "",
      description: "",
      command: "",
      params: {},
      icon: "",
    });
    onOpen();
  };

  const handleOpenEdit = (template: CommandTemplate) => {
    setEditingTemplate(template);
    setFormData(template);
    onOpen();
  };

  const handleSave = async () => {
    if (!formData.id || !formData.name || !formData.category || !formData.command) {
      alert("请填写必填字段");
      return;
    }

    const template: CommandTemplate = {
      id: formData.id,
      name: formData.name,
      category: formData.category,
      description: formData.description,
      command: formData.command,
      params: formData.params,
      icon: formData.icon,
    };

    try {
      if (editingTemplate) {
        await onUpdate(editingTemplate.id, template);
      } else {
        await onAdd(template);
      }
      onClose();
    } catch (error) {
      alert(`保存失败: ${error}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("确定要删除这个命令模板吗？")) {
      try {
        await onDelete(id);
      } catch (error) {
        alert(`删除失败: ${error}`);
      }
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">命令管理</h2>
        <Button color="primary" onPress={handleOpenAdd}>
          添加命令
        </Button>
      </div>

      <div className="space-y-3">
        {templates.map((template) => (
          <div
            key={template.id}
            className="flex items-center justify-between p-4 border border-default-200 rounded-lg bg-white/80 hover:bg-white shadow-sm hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center text-xl shadow-sm">
                {template.icon || "⚙️"}
              </div>
              <div>
                <p className="font-semibold text-slate-800">
                  {template.name}
                </p>
                <p className="text-sm text-slate-500">{template.category}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="light" 
                className="bg-blue-50 hover:bg-blue-100 text-blue-700"
                onPress={() => handleOpenEdit(template)}
              >
                编辑
              </Button>
              <Button
                size="sm"
                color="danger"
                variant="light"
                className="bg-red-50 hover:bg-red-100"
                onPress={() => handleDelete(template.id)}
              >
                删除
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isOpen} onClose={onClose} size="2xl" scrollBehavior="inside">
        <ModalContent>
          <ModalHeader>
            {editingTemplate ? "编辑命令" : "添加命令"}
          </ModalHeader>
          <ModalBody>
            <Input
              label="ID"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              isRequired
            />
            <Input
              label="名称"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              isRequired
            />
            <Input
              label="分类"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              isRequired
            />
            <Input
              label="图标 (emoji)"
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
            />
            <Textarea
              label="描述"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Textarea
              label="命令模板"
              value={formData.command}
              onChange={(e) => setFormData({ ...formData, command: e.target.value })}
              isRequired
              minRows={3}
              placeholder='例如: ffmpeg -i {file} -b:a {param:bitrate}k {file.path}.mp3'
            />
            <div className="text-sm text-default-500">
              <p>支持的占位符:</p>
              <ul className="list-disc list-inside">
                <li>{`{file}`} - 完整文件路径</li>
                <li>{`{file.path}`} - 文件路径（含扩展名）</li>
                <li>{`{file.name}`} - 文件名（不含扩展名）</li>
                <li>{`{file.ext}`} - 文件扩展名</li>
                <li>{`{file.dir}`} - 文件所在目录</li>
                <li>{`{param:xxx}`} - 自定义参数</li>
              </ul>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={onClose}>
              取消
            </Button>
            <Button color="primary" onPress={handleSave}>
              保存
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
