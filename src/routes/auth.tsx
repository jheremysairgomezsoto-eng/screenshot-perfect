import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { errorProps, FormField } from "@/components/site/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Ingresar al panel | UCHU BATA" },
      { name: "description", content: "Acceso privado al panel de pedidos de UCHU BATA." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Ingresar al panel | UCHU BATA" },
      { property: "og:description", content: "Acceso privado al panel de pedidos de UCHU BATA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/admin" });
  },
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-[18px]">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const next: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next["email"] = "Escribe un correo válido.";
    if (password.length < 8) next["password"] = "La contraseña debe tener al menos 8 caracteres.";
    setErrors(next);
    setMessage(null);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          setMessage({ kind: "error", text: "Correo o contraseña incorrectos, o falta confirmar el correo." });
          return;
        }
        await navigate({ to: "/admin" });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) {
          setMessage({ kind: "error", text: "No pudimos crear la cuenta. Revisa los datos e inténtalo otra vez." });
          return;
        }
        if (data.session) await navigate({ to: "/admin" });
        else setMessage({ kind: "ok", text: "Te enviamos un correo. Confírmalo y luego ingresa aquí." });
      }
    } finally {
      setPending(false);
    }
  }

  async function handleProvider(provider: "google" | "lovable") {
    setMessage(null);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      setMessage({ kind: "error", text: "No pudimos iniciar sesión. Inténtalo otra vez." });
      return;
    }
    if (result.redirected) return;
    await navigate({ to: "/admin" });
  }

  const inputClass = "h-12 border-input text-base md:text-base";
  const providerClass =
    "h-12 w-full gap-2.5 rounded-full border px-3 text-sm font-medium shadow-none";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <Link to="/" className="text-xl font-extrabold tracking-tight">
            UCHU BATA
          </Link>
          <h1 className="mt-6 text-3xl">
            {mode === "signin" ? "Ingresar al panel" : "Crear cuenta"}
          </h1>
          <p className="mt-2 text-muted-foreground">Acceso privado para ver pedidos y cotizaciones.</p>
        </div>

        <div className="space-y-3">
          <Button
            type="button"
            onClick={() => void handleProvider("google")}
            className={`${providerClass} border-[#8E918F] bg-[#131314] text-[#E3E3E3] hover:bg-[#131314]/90`}
          >
            <GoogleLogo />
            Continuar con Google
          </Button>
          <Button
            type="button"
            onClick={() => void handleProvider("lovable")}
            className={`${providerClass} border-[#8E918F] bg-[#131314] text-[#E3E3E3] hover:bg-[#131314]/90`}
          >
            <LovableMark className="size-[18px]" />
            Continuar con Lovable
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground">o con tu correo</p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField id="auth-correo" label="Correo" error={errors["email"]}>
            <Input
              id="auth-correo"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
              {...errorProps("auth-correo", errors["email"])}
            />
          </FormField>
          <FormField id="auth-clave" label="Contraseña" error={errors["password"]}>
            <Input
              id="auth-clave"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
              {...errorProps("auth-clave", errors["password"])}
            />
          </FormField>
          {message ? (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={message.kind === "error" ? "font-medium text-destructive" : "font-medium"}
            >
              {message.text}
            </p>
          ) : null}
          <Button type="submit" disabled={pending} className="h-12 w-full rounded-full text-base">
            {pending ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
            {mode === "signin" ? "Ingresar" : "Crear cuenta"}
          </Button>
        </form>

        <button
          type="button"
          className="text-sm underline underline-offset-4"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setMessage(null);
          }}
        >
          {mode === "signin" ? "¿Primera vez? Crea tu cuenta" : "Ya tengo cuenta, quiero ingresar"}
        </button>
      </div>
    </main>
  );
}
