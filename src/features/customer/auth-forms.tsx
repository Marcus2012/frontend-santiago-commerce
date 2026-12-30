"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useStorefront } from "@/features/cart/cart-context";
import type { CustomerProfile } from "@/types/commerce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function safeNextPath(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/mi-cuenta";
  }
  return next;
}

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const { setCustomerState, refreshCart } = useStorefront();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        customer?: CustomerProfile | null;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "No pudimos iniciar sesión.");
        return;
      }
      setCustomerState(data.customer ?? null);
      await refreshCart();
      router.push(safeNextPath(nextPath));
      router.refresh();
    } catch {
      setError("Error de conexión al iniciar sesión. Intenta nuevamente.");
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

      <div className="form-field">
        <label htmlFor="login-email">Correo electrónico</label>
        <Input
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="login-password">Contraseña</label>
        <div className="password-field">
          <Input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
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

      <div className="auth-links-row">
        <Link href="/recuperar-contrasena" className="auth-inline-link">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Ingresando…" : "Iniciar sesión"}
      </Button>

      <p className="auth-switch">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registrarse" className="auth-inline-link">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const { setCustomerState, refreshCart } = useStorefront();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, phone, password }),
      });
      const data = (await res.json()) as {
        customer?: CustomerProfile | null;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "No pudimos crear tu cuenta.");
        return;
      }
      setCustomerState(data.customer ?? null);
      await refreshCart();
      router.push("/mi-cuenta");
      router.refresh();
    } catch {
      setError("Error de conexión al registrarte. Intenta nuevamente.");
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

      <div className="form-row-2">
        <div className="form-field">
          <label htmlFor="reg-first-name">Nombre</label>
          <Input
            id="reg-first-name"
            name="firstName"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="reg-last-name">Apellidos</label>
          <Input
            id="reg-last-name"
            name="lastName"
            autoComplete="family-name"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="reg-email">Correo electrónico</label>
        <Input
          id="reg-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="reg-phone">Teléfono / celular (opcional)</label>
        <Input
          id="reg-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="reg-password">Contraseña</label>
        <span id="reg-password-hint" className="form-hint">
          Mínimo 8 caracteres.
        </span>
        <div className="password-field">
          <Input
            id="reg-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            aria-describedby="reg-password-hint"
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
        {submitting ? "Creando cuenta…" : "Crear cuenta"}
      </Button>

      <p className="auth-switch">
        ¿Ya tienes cuenta?{" "}
        <Link href="/ingresar" className="auth-inline-link">
          Iniciar sesión
        </Link>
      </p>
    </form>
  );
}

export function RecoverForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "No pudimos procesar tu solicitud.");
        return;
      }
      setMessage(
        data.message ??
          "Si existe una cuenta con ese correo, enviaremos las instrucciones.",
      );
      setEmail("");
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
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
      {message && (
        <p role="status" className="form-alert form-alert-success">
          {message}
        </p>
      )}

      <div className="form-field">
        <label htmlFor="recover-email">Correo electrónico</label>
        <Input
          id="recover-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Enviando…" : "Enviar instrucciones"}
      </Button>

      <p className="auth-switch">
        <Link href="/ingresar" className="auth-inline-link">
          Volver a iniciar sesión
        </Link>
      </p>
    </form>
  );
}
