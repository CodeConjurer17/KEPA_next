"use client";

import { useTransition } from "react";
import Link from "next/link";
import ProductImage from "../ui/ProductImage";
import QuantityInput from "../ui/QuantityInput";
import { formatPrice } from "@/lib/format";
import { removeFromCart, setQuantity } from "../../app/actions/cart";
import "./styles/CartView.css";

export default function CartView({ lines }) {
  const [pending, startTransition] = useTransition();

  const run = (action) =>
    startTransition(async () => {
      await action();
      window.dispatchEvent(new Event("cart:changed"));
    });

  if (lines.length === 0) {
    return (
      <div className="cartView__message">
        <p>Košarica je prazna.</p>
        <Link href="/shop" className="cartView__shopLink">
          Nazaj v trgovino
        </Link>
      </div>
    );
  }

  const total = lines.reduce(
    (sum, l) => (l.missing || !l.available ? sum : sum + l.price * l.qty),
    0
  );

  return (
    <div className={`cartView${pending ? " is-pending" : ""}`}>
      <ul className="cartView__list">
        {lines.map((l) => (
          <li key={l.key} className="cartView__row">
            {l.missing ? (
              <>
                <p className="cartView__missing">Ta izdelek ni več na voljo.</p>
                <button
                  type="button"
                  className="cartView__remove"
                  onClick={() => run(() => removeFromCart(l.productId, l.variantId))}
                >
                  Odstrani
                </button>
              </>
            ) : (
              <>
                <Link href={`/shop/${l.productId}`} className="cartView__image">
                  <ProductImage src={l.imagePath} alt={l.title} />
                </Link>

                <div className="cartView__info">
                  <Link href={`/shop/${l.productId}`} className="cartView__title">
                    {l.title}
                  </Link>
                  {l.variantLabel && <p className="cartView__variant">{l.variantLabel}</p>}
                  <p className="cartView__price">{formatPrice(l.price)}</p>
                  {!l.available && (
                    <p className="cartView__warning">Trenutno razprodano.</p>
                  )}
                  {l.available && l.maxQty !== null && l.qty > l.maxQty && (
                    <p className="cartView__warning">
                      Na voljo je le še {l.maxQty} kosov.
                    </p>
                  )}
                </div>

                <QuantityInput
                  value={l.maxQty === null ? l.qty : Math.max(1, Math.min(l.qty, l.maxQty))}
                  max={l.maxQty}
                  disabled={!l.available || pending}
                  onChange={(q) => run(() => setQuantity(l.productId, l.variantId, q))}
                />

                <p className="cartView__lineTotal">
                  {l.available ? formatPrice(l.price * l.qty) : "—"}
                </p>

                <button
                  type="button"
                  className="cartView__remove"
                  onClick={() => run(() => removeFromCart(l.productId, l.variantId))}
                  aria-label={`Odstrani ${l.title}`}
                >
                  Odstrani
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      <div className="cartView__summary">
        <p className="cartView__total">
          Skupaj: <strong>{formatPrice(total)}</strong>
        </p>
        <button type="button" className="cartView__checkout" disabled>
          Oddaj naročilo (naslednji korak)
        </button>
      </div>
    </div>
  );
}