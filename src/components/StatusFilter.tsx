import type { TaskStatus } from "../services/taskService";

const FILTERS: { value: TaskStatus; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "pendentes", label: "Pendentes" },
  { value: "concluidas", label: "Concluídas" },
];

interface StatusFilterProps {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
}

export function StatusFilter({ value, onChange }: StatusFilterProps) {
  return (
    <div role="group" aria-label="Filtrar tarefas" className="flex gap-2">
      {FILTERS.map((filter) => (
        <button
          key={filter.value}
          onClick={() => onChange(filter.value)}
          aria-pressed={value === filter.value}
          className="rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-600 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
