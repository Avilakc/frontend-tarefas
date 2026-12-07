interface PaginationProps {
  pagina: number;
  total: number;
  pageSize: number;
  isPlaceholderData: boolean;
  onChange: (pagina: number) => void;
}

export function Pagination({
  pagina,
  total,
  pageSize,
  isPlaceholderData,
  onChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Paginação"
      className="mt-6 flex items-center justify-between text-sm text-slate-600"
    >
      <button
        onClick={() => onChange(pagina - 1)}
        disabled={pagina === 1}
        className="disabled:opacity-40"
      >
        ← Anterior
      </button>
      <span>
        Página {pagina} de {totalPages}
      </span>
      <button
        onClick={() => onChange(pagina + 1)}
        disabled={pagina >= totalPages || isPlaceholderData}
        className="disabled:opacity-40"
      >
        Próxima →
      </button>
    </nav>
  );
}
