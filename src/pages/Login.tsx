import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { isAxiosError } from "axios";
import { login } from "../services/authService";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../lib/errors";
import { FormField } from "../components/FormField";
import { destinoAposLogin } from "../lib/redirect";

interface LoginFormData {
  email: string;
  senha: string;
}

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: setAuth } = useAuth();
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<LoginFormData>();

  async function onSubmit(data: LoginFormData) {
    setErrorMessage("");
    try {
      const { token } = await login(data);
      setAuth(token);
      navigate(destinoAposLogin(location.state), { replace: true });
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        setErrorMessage("Email ou senha inválidos");
      } else {
        setErrorMessage(getErrorMessage(error, "Erro ao entrar. Tente novamente."));
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-slate-900">Entrar</h1>
        {errorMessage && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {errorMessage}
          </p>
        )}

        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", { required: "Informe o email" })}
        />

        <FormField
          id="senha"
          label="Senha"
          type="password"
          autoComplete="current-password"
          error={errors.senha?.message}
          {...register("senha", { required: "Informe a senha" })}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>

        <p className="mt-4 text-center text-sm text-slate-500">
          Não tem conta?{" "}
          <Link to="/register" state={location.state} className="text-slate-900 underline">
            Criar conta
          </Link>
        </p>
      </form>
    </div>
  );
}
