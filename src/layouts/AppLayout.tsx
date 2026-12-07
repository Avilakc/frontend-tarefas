import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm ${
    isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
  }`;

export function AppLayout() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link to="/projetos" className="font-semibold text-slate-900">
              Tarefas
            </Link>
            <nav aria-label="Principal" className="flex gap-1">
              <NavLink to="/projetos" className={linkClass}>
                Projetos
              </NavLink>
              <NavLink to="/minhas-tarefas" className={linkClass}>
                Minhas tarefas
              </NavLink>
            </nav>
          </div>
          {/* O ProtectedRoute redireciona para /login ao sair */}
          <button onClick={logout} className="text-sm text-slate-500 underline">
            Sair
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
