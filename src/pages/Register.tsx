import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../services/authService";

interface RegisterFormData {
  nome: string;
  email: string;
  senha: string;
}

export function Register() {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterFormData>();

  async function onSubmit(data: RegisterFormData) {
    setErrorMessage("");
    try {
      await registerUser(data);
      navigate("/login");
    } catch (error) {
      if (isAxiosError(error) && error.response?.data?.erro) {
        const message = error.response.data.erro;
        setErrorMessage(Array.isArray(message) ? message.join(", ") : message);
      } else {
        setErrorMessage("Erro ao criar conta. Tente novamente.");
      }
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-slate-900">Criar conta</h1>
        {errorMessage && <p className="mt-2 text-sm text-red-600">{errorMessage}</p>}

        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700">
            Nome
          </label>
          <input
            {...register("nome")}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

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
          disabled={isSubmitting}
          className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {isSubmitting ? "Criando conta..." : "Criar conta"}
        </button>

        <p className="mt-4 text-center text-sm text-slate-500">
          Já tem conta?{" "}
          <Link to="/login" className="text-slate-900 underline">
            Entrar
          </Link>
        </p>
      </form>
    </div>
  );
}
