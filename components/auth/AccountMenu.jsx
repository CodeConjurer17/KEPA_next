"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { logout } from "../../app/actions/auth";
import "./styles/AccountMenu.css";

export default function AccountMenu() {
  const [user, setUser] = useState(undefined); // undefined = still loading

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) return null;

  if (!user) {
    return (
      <Link href="/prijava" className="accountMenu__link">
        Prijava
      </Link>
    );
  }

  return (
    <div className="accountMenu">
      {user.role === "admin" && (
        <Link href="/admin" className="accountMenu__link">
          Admin
        </Link>
      )}
      <form action={logout}>
        <button type="submit" className="accountMenu__link accountMenu__button">
          Odjava
        </button>
      </form>
    </div>
  );
}