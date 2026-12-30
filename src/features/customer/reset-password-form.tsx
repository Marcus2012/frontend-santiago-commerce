"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm({
  initialToken,
  initialEmail,
}: {
  initialToken: string;
  initialEmail: string;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!initialToken) {
    return (
      <div className="auth-form">
        <p role="alert" className="form-alert form-alert-error">
          El enlace de restablecimiento no incluye un token válido. Solicita un
          nuevo enlace desde la pantalla de recuperación.
        </p>
        <Button asChild size="lg" className="w-full">
          <Link href="/recuperar-contrasena">Solicitar nuevo enlace</Link>
        </Button>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token: initialToken, password }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "No pudimos actualizar tu contraseña.");
        return;
      }
      setSuccess(
        data.message ??
          "Tu contraseña fue actualizada. Ya puedes iniciar sesión.",
      );
      setPassword("");
    } catch {
      setError("Error de conexión al actualizar la contraseña.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="auth-form">
      {error && (
        <p role="alert" className="form-alert form-alert-error">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="form-alert form-alert-success">
          {success}
        </p>
      )}

      <div className="form-field">
        <label htmlFor="reset-email">Correo electrónico</label>
        <Input
          id="reset-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="reset-password">Nueva contraseña</label>
        <span id="reset-password-hint" className="form-hint">
          Mínimo 8 caracteres.
        </span>
        <div className="password-field">
          <Input
            id="reset-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            aria-describedby="reset-password-hint"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="password-toggle"
            aria-pressed={showPassword}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Actualizando…" : "Guardar nueva contraseña"}
      </Button>

      <p className="auth-switch">
        <Link href="/ingresar" className="auth-inline-link">
          Ir a iniciar sesión
        </Link>
      </p>
    </form>
  );
}
