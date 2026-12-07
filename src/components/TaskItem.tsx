import { useState } from "react";
import type { Membro, Task } from "../services/types";

export const MAX_TITLE_LENGTH = 200;

interface TaskItemProps {
  task: Task;
  /** EDITOR ou DONO; sem isso a tarefa é só leitura */
  canEdit: boolean;
  /** Membros que podem ser responsáveis (omitido: não mostra o seletor) */
  members?: Membro[];
  /** Mostra o projeto da tarefa (usado em "Minhas tarefas") */
  projectName?: React.ReactNode;
  /** Mostra o nome do responsável (falso em "Minhas tarefas", onde é sempre você) */
  showAssignee?: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  onToggle: () => void;
  onRename: (titulo: string) => void;
  onAssign?: (responsavelId: number | null) => void;
  onDelete?: () => void;
}

export function TaskItem({
  task,
  canEdit,
  members,
  projectName,
  showAssignee = true,
  isUpdating,
  isDeleting,
  onToggle,
  onRename,
  onAssign,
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
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3">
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
        <label className="flex min-w-0 flex-1 basis-48 items-center gap-3">
          <input
            type="checkbox"
            checked={task.concluida}
            disabled={busy || !canEdit}
            onChange={onToggle}
          />
          <span className="min-w-0">
            <span
              onDoubleClick={canEdit ? startEditing : undefined}
              className={`block break-words ${
                task.concluida ? "text-slate-400 line-through" : "text-slate-900"
              }`}
            >
              {task.titulo}
            </span>
            {projectName && (
              <span className="block text-xs text-slate-500">{projectName}</span>
            )}
          </span>
        </label>
      )}

      {!isEditing && (
        <div className="flex shrink-0 items-center gap-3">
          {canEdit && members && onAssign ? (
            <select
              aria-label={`Responsável pela tarefa ${task.titulo}`}
              value={task.responsavelId ?? ""}
              disabled={busy}
              onChange={(e) =>
                onAssign(e.target.value ? Number(e.target.value) : null)
              }
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
            >
              <option value="">Sem responsável</option>
              {members.map((m) => (
                <option key={m.usuarioId} value={m.usuarioId}>
                  {m.nome}
                </option>
              ))}
            </select>
          ) : (
            showAssignee &&
            task.responsavel && (
              <span className="text-xs text-slate-500">
                {task.responsavel.nome}
              </span>
            )
          )}

          {canEdit && (
            <button
              onClick={startEditing}
              disabled={busy}
              aria-label={`Editar tarefa ${task.titulo}`}
              className="text-sm text-slate-500 disabled:opacity-50"
            >
              Editar
            </button>
          )}
          {canEdit && onDelete && (
            <button
              onClick={onDelete}
              disabled={isDeleting}
              aria-label={`Excluir tarefa ${task.titulo}`}
              className="text-sm text-red-500 disabled:opacity-50"
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </button>
          )}
        </div>
      )}
    </li>
  );
}
