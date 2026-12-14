"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { FormAlert } from "@/components/ui/form-alert";
import { useApiFormErrors } from "@/hooks/use-api-form-errors";
import { trackSignUpStart } from "@/lib/analytics";
import { authApi } from "../api";
import { registerSchema, type RegisterInput } from "../schemas";
import { CheckInbox } from "./check-inbox";
import { GoogleSignIn } from "./google-sign-in";

const FIELDS = ["name", "email", "password"] as const;

export function RegisterForm() {
  const router = useRouter();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema), mode: "onTouched" });
  const { formError, setFormError, handle } = useApiFormErrors(setError, FIELDS);

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);
    try {
      await authApi.register(values);
    } catch (err) {
      return handle(err);
    }
    // Se o backend não exigir confirmação de e-mail, entra direto. Qualquer falha aqui
    // (confirmação exigida, e-mail já cadastrado com outra senha) cai na mesma tela neutra.
    try {
      await authApi.login({ email: values.email, password: values.password });
      router.replace("/onboarding");
    } catch {
      setSentTo(values.email.trim().toLowerCase());
    }
  };

  if (sentTo) return <CheckInbox email={sentTo} kind="verify" />;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      // Só campos contam: o foco no botão do Google (link) vira sign_up_start com method google.
      onFocusCapture={(e) => e.target instanceof HTMLInputElement && trackSignUpStart("password")}
      noValidate
      className="space-y-5"
    >
      {formError && <FormAlert>{formError.message}</FormAlert>}
      <GoogleSignIn label="Criar conta com Google" intent="signup" />
      <Field label="Nome" error={errors.name?.message}>
        <Input autoComplete="name" {...register("name")} />
      </Field>
      <Field label="E-mail" error={errors.email?.message}>
        <Input type="email" autoComplete="email" inputMode="email" {...register("email")} />
      </Field>
      <Field label="Senha" hint="Mínimo de 10 caracteres, com letras e números." error={errors.password?.message}>
        <PasswordInput autoComplete="new-password" {...register("password")} />
      </Field>
      <div className="space-y-1.5">
        <label className="text-ink-2 flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 rounded-xs accent-(--accent)"
            aria-invalid={errors.acceptTerms ? true : undefined}
            {...register("acceptTerms")}
          />
          <span>
            Li e aceito os{" "}
            <Link href="/termos" className="text-accent font-medium hover:underline">
              Termos de uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" className="text-accent font-medium hover:underline">
              Política de privacidade
            </Link>
            .
          </span>
        </label>
        {errors.acceptTerms && (
          <p role="alert" className="text-negative text-xs">
            {errors.acceptTerms.message}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        Criar conta
      </Button>
      <p className="text-ink-2 text-center text-sm">
        Já tem conta?{" "}
        <Link href="/entrar" className="text-accent font-medium hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
