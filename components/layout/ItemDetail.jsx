"use client";
import { useState } from "react";
import Link from "next/link";
import ProductImage from "../ui/ProductImage";
import StockBadge from "../ui/StockBadge";
import ContactNote from "../ui/ContactNote";
import OptionPicker from "../ui/OptionPicker";
import QuantityInput from "../ui/QuantityInput";
import AddToCartButton from "../cart/AddToCartButton";
import { formatDimensions, formatPrice } from "@/lib/format";
import { MADE_TO_ORDER_TEXT, PERSONALIZATION_TEXT } from "@/lib/siteConfig";
import "./styles/ItemDetail.css";

export default function ItemDetail({ product }) {
  const {
    id,
    title,
    price,
    oldPrice,
    type,
    occasions = [],
    woods = [],
    colors = [],
    candleType,
    sale,
    description,
    madeToOrder,
    personalizable,
    optionLabel,
    variants = [],
    imageList = [],
  } = product;

  const hasVariants = variants.length > 0;

  // Prva možnost, ki jo je mogoče kupiti, je izbrana vnaprej.
  const firstBuyable = variants.find((v) => madeToOrder || v.stock > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(firstBuyable?.id ?? null);
  const [activeId, setActiveId] = useState(
    firstBuyable?.imageId ?? imageList[0]?.id ?? null
  );
  const [qty, setQty] = useState(1);

  const active = imageList.find((i) => i.id === activeId) ?? imageList[0] ?? null;
  const variant = variants.find((v) => v.id === variantId) ?? null;

  // Zaloga izbrane možnosti (ali izdelka, če možnosti ni).
  const stock = hasVariants ? (variant?.stock ?? 0) : product.stock;
  const available = madeToOrder || stock > 0;
  const max = madeToOrder ? 99 : Math.min(stock, 99);

  const selectVariant = (vid) => {
    const v = variants.find((x) => x.id === vid);
    setVariantId(vid);
    setQty(1);
    if (v?.imageId) setActiveId(v.imageId);
  };

  const dimensions = formatDimensions(product);

  const specs = [
    woods.length > 0 && { label: "Les", value: woods.join(", ") },
    colors.length > 0 && { label: "Barva", value: colors.join(", ") },
    dimensions && { label: "Mere", value: dimensions },
    candleType && { label: "Za svečo", value: candleType },
  ].filter(Boolean);

  return (
    <section className="itemDetail">
      <div className="itemDetail-overlay" />

      <div className="container itemDetail__container">
        <Link href="/shop" className="itemDetail__back">
          ← Nazaj na izdelke
        </Link>

        <div className="itemDetail__layout">
          {/* ── Sličice (levo, v stolpcu) + velika slika ── */}
          <div className="itemDetail__media">
            <div className="itemDetail__gallery">
              {imageList.length > 1 && (
                <div className="itemDetail__thumbnails">
                  {imageList.map((img, i) => (
                    <button
                      key={img.id}
                      type="button"
                      className={`itemDetail__thumb ${img.id === active?.id ? "is-active" : ""}`}
                      onClick={() => setActiveId(img.id)}
                      aria-label={`Prikaži sliko ${i + 1}`}
                    >
                      <ProductImage src={img.thumbPath} alt={`${title} - slika ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              <div className="itemDetail__main">
                {sale && <span className="itemDetail__badge">Znižano</span>}
                {/* key: ob zamenjavi slike se stanje komponente ponastavi */}
                <ProductImage
                  key={active?.id ?? "none"}
                  src={active?.path ?? null}
                  alt={title}
                  priority
                />
              </div>
            </div>
          </div>

          {/* ── Podatki ── */}
          <div className="itemDetail__info">
            <p className="itemDetail__category">{type}</p>

            <div className="itemDetail__titleRow">
              <h1 className="itemDetail__title">{title}</h1>
              <StockBadge stock={stock} madeToOrder={madeToOrder} />
            </div>

            <div className="itemDetail__prices">
              <span className="itemDetail__price">{formatPrice(price)}</span>
              {oldPrice ? (
                <span className="itemDetail__oldPrice">{formatPrice(oldPrice)}</span>
              ) : null}
            </div>

            {description && (
              <p className="itemDetail__description" style={{ whiteSpace: "pre-line" }}>
                {description}
              </p>
            )}

            {hasVariants && (
              <div className="itemDetail__option">
                <OptionPicker
                  label={optionLabel ?? "Možnost"}
                  value={variantId}
                  onChange={selectVariant}
                  options={variants.map((v) => ({
                    id: v.id,
                    name: v.name,
                    disabled: !madeToOrder && v.stock <= 0,
                  }))}
                />
              </div>
            )}

            <div className="itemDetail__buy">
              <QuantityInput
                value={qty}
                onChange={setQty}
                max={available ? max : 1}
                disabled={!available}
              />
              <AddToCartButton
                productId={id}
                variantId={variantId}
                quantity={qty}
                available={available}
              />
            </div>

            {madeToOrder && <ContactNote text={MADE_TO_ORDER_TEXT} />}
            {personalizable && <ContactNote text={PERSONALIZATION_TEXT} />}

            {specs.length > 0 && (
              <dl className="itemDetail__specs">
                {specs.map((s) => (
                  <div key={s.label} className="itemDetail__spec">
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {occasions.length > 0 && (
              <div className="itemDetail__occasions">
                <h3>Primerno za</h3>
                <ul className="itemDetail__occasionList">
                  {occasions.map((o) => (
                    <li key={o} className="itemDetail__occasionPill">
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}