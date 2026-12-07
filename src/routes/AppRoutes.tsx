import { Navigate, Route, Routes } from "react-router-dom";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { Projects } from "../pages/Projects";
import { ProjectPage } from "../pages/ProjectPage";
import { MyTasks } from "../pages/MyTasks";
import { InvitePage } from "../pages/InvitePage";
import { AppLayout } from "../layouts/AppLayout";
import { ProtectedRoute } from "./ProtectedRoute";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/projetos" element={<Projects />} />
          <Route path="/projetos/:projetoId" element={<ProjectPage />} />
          <Route path="/minhas-tarefas" element={<MyTasks />} />
          <Route path="/convite" element={<InvitePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/projetos" replace />} />
    </Routes>
  );
}
