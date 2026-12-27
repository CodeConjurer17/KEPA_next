"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "../../app/actions/auth";
import "./styles/AuthForm.css";

const TEXT = {
  login: {
    title: "Prijava",
    button: "Prijava",
    busy: "Prijavljam ...",
    action: login,
    autoComplete: "current-password",
    switchText: "Še nimate računa?",
    switchLabel: "Registracija",
    switchHref: "/registracija",
  },
  register: {
    title: "Registracija",
    button: "Ustvari račun",
    busy: "Ustvarjam ...",
    action: register,
    autoComplete: "new-password",
    switchText: "Že imate račun?",
    switchLabel: "Prijava",
    switchHref: "/prijava",
  },
};

export default function AuthForm({ mode = "login" }) {
  const t = TEXT[mode];
  const [state, formAction, pending] = useActionState(t.action, null);

  return (
    <form action={formAction} className="authForm">
      <h1 className="authForm__title">{t.title}</h1>

      <label className="authForm__label" htmlFor="email">E-pošta</label>
      <input
        id="email"
        name="email"
        type="email"
        className="authForm__input"
        autoComplete="email"
        required
        autoFocus
      />

      <label className="authForm__label" htmlFor="password">Geslo</label>
      <input
        id="password"
        name="password"
        type="password"
        className="authForm__input"
        autoComplete={t.autoComplete}
        minLength={mode === "register" ? 10 : undefined}
        required
      />
      {mode === "register" && (
        <p className="authForm__hint">Vsaj 10 znakov.</p>
      )}

      {state?.error && (
        <p className="authForm__error" role="alert">{state.error}</p>
      )}

      <button type="submit" className="authForm__button" disabled={pending}>
        {pending ? t.busy : t.button}
      </button>

      <p className="authForm__switch">
        {t.switchText} <Link href={t.switchHref}>{t.switchLabel}</Link>
      </p>
    </form>
  );
}