import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../services/authService";
import { useAuth } from "../context/AuthContext";

interface LoginFormData {
  email: string;
  senha: string;
}

export function Login() {
  const navigate = useNavigate();
  const { login: setAuth } = useAuth();
  const { register, handleSubmit } = useForm<LoginFormData>();

  async function onSubmit(dados: LoginFormData) {
    try {
      const { token } = await login(dados);
      setAuth(token);
      navigate("/");
    } catch (error) {
      console.error(error);
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-slate-900">Entrar</h1>

        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            {...register("email")}
            type="email"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700">
            Senha
          </label>
          <input
            {...register("senha")}
            type="password"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Entrar
        </button>

        <p className="mt-4 text-center text-sm text-slate-500">
          Não tem conta?{" "}
          <Link to="/register" className="text-slate-900 underline">
            Criar conta
          </Link>
        </p>
      </form>
    </div>
  );
}
