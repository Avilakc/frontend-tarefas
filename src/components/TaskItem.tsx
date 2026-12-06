import { useState } from "react";
import type { Task } from "../services/taskService";

export const MAX_TITLE_LENGTH = 200;

interface TaskItemProps {
  task: Task;
  isUpdating: boolean;
  isDeleting: boolean;
  onToggle: () => void;
  onRename: (titulo: string) => void;
  onDelete: () => void;
}

export function TaskItem({
  task,
  isUpdating,
  isDeleting,
  onToggle,
  onRename,
  onDelete,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.titulo);
  const busy = isUpdating || isDeleting;

  function startEditing() {
    setDraft(task.titulo);
    setIsEditing(true);
  }

  function save() {
    const titulo = draft.trim();
    setIsEditing(false);
    if (titulo && titulo !== task.titulo && titulo.length <= MAX_TITLE_LENGTH) {
      onRename(titulo);
    }
  }

  return (
    <li className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3">
      {isEditing ? (
        <input
          aria-label="Editar título da tarefa"
          value={draft}
          maxLength={MAX_TITLE_LENGTH}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setIsEditing(false);
          }}
          className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm"
        />
      ) : (
        <label className="flex min-w-0 flex-1 items-center gap-3">
          <input
            type="checkbox"
            checked={task.concluida}
            disabled={busy}
            onChange={onToggle}
          />
          <span
            onDoubleClick={startEditing}
            className={`break-words ${
              task.concluida ? "text-slate-400 line-through" : "text-slate-900"
            }`}
          >
            {task.titulo}
          </span>
        </label>
      )}

      {!isEditing && (
        <div className="flex shrink-0 gap-3">
          <button
            onClick={startEditing}
            disabled={busy}
            aria-label={`Editar tarefa ${task.titulo}`}
            className="text-sm text-slate-500 disabled:opacity-50"
          >
            Editar
          </button>
          <button
            onClick={onDelete}
            disabled={isDeleting}
            aria-label={`Excluir tarefa ${task.titulo}`}
            className="text-sm text-red-500 disabled:opacity-50"
          >
            {isDeleting ? "Excluindo..." : "Excluir"}
          </button>
        </div>
      )}
    </li>
  );
}
