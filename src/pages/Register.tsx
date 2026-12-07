import { useForm } from "react-hook-form";
import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { registerUser } from "../services/authService";
import { getErrorMessage } from "../lib/errors";
import { FormField } from "../components/FormField";

interface RegisterFormData {
  nome: string;
  email: string;
  senha: string;
}

export function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<RegisterFormData>();

  async function onSubmit(data: RegisterFormData) {
    setErrorMessage("");
    try {
      await registerUser(data);
      navigate("/login", { state: location.state });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Erro ao criar conta. Tente novamente."));
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-slate-900">Criar conta</h1>
        {errorMessage && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {errorMessage}
          </p>
        )}

        {/* Regras espelham a validação da API (usuario.schema.js) */}
        <FormField
          id="nome"
          label="Nome"
          autoComplete="name"
          error={errors.nome?.message}
          {...register("nome", {
            validate: (v) =>
              v.trim().length >= 2 || "Nome deve ter no mínimo 2 caracteres",
          })}
        />

        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", {
            required: "Informe o email",
            pattern: { value: /^\S+@\S+\.\S+$/, message: "Email inválido" },
          })}
        />

        <FormField
          id="senha"
          label="Senha"
          type="password"
          autoComplete="new-password"
          error={errors.senha?.message}
          {...register("senha", {
            minLength: { value: 6, message: "Senha deve ter no mínimo 6 caracteres" },
            maxLength: { value: 72, message: "Senha deve ter no máximo 72 caracteres" },
          })}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {isSubmitting ? "Criando conta..." : "Criar conta"}
        </button>

        <p className="mt-4 text-center text-sm text-slate-500">
          Já tem conta?{" "}
          <Link to="/login" state={location.state} className="text-slate-900 underline">
            Entrar
          </Link>
        </p>
      </form>
    </div>
  );
}
