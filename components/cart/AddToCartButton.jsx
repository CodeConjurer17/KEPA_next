"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { addToCart } from "../../app/actions/cart";
import "./styles/AddToCartButton.css";

export default function AddToCartButton({
  productId,
  variantId = null,
  quantity,
  available = true,
  disabledLabel = "Razprodano",
}) {
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(timer);
  }, [added]);

  const handleClick = () => {
    setError("");
    setNeedLogin(false);

    startTransition(async () => {
      const result = await addToCart(productId, variantId, quantity);

      if (result.needLogin) {
        setNeedLogin(true);
      } else if (!result.ok) {
        setError(result.error ?? "Dodajanje ni uspelo.");
      } else {
        setAdded(true);
        window.dispatchEvent(new Event("cart:changed"));
      }
    });
  };

  return (
    <div className="addToCart">
      <button
        type="button"
        className="addToCart__button"
        onClick={handleClick}
        disabled={!available || pending}
      >
        {!available
          ? disabledLabel
          : pending
            ? "Dodajam ..."
            : added
              ? "Dodano ✓"
              : "Dodaj v košarico"}
      </button>

      {added && (
        <Link href="/kosarica" className="addToCart__link">
          Poglej košarico
        </Link>
      )}

      {needLogin && (
        <p className="addToCart__message">
          Za nakup se <Link href="/prijava">prijavite</Link> ali{" "}
          <Link href="/registracija">ustvarite račun</Link>.
        </p>
      )}

      {error && <p className="addToCart__message addToCart__message--error">{error}</p>}
    </div>
  );
}