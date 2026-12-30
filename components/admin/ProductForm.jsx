"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import Field from "../ui/Field";
import CheckboxGroup from "../ui/CheckboxGroup";
import VariantsEditor, { newUid } from "./VariantsEditor";
import {
  CANDLE_TYPES,
  COLORS,
  OCCASIONS,
  PRODUCT_TYPES,
  WOODS,
} from "@/lib/taxonomy";
import "./styles/ProductForm.css";

// Notranji del se ob napaki znova izriše z vpisanimi vrednostmi (key = stamp).
function FormBody({ values, productId, maxNew, images, error, pending }) {
  const [type, setType] = useState(values.type);
  const [madeToOrder, setMadeToOrder] = useState(values.madeToOrder);
  const [optionLabel, setOptionLabel] = useState(values.optionLabel);
  const [variants, setVariants] = useState(() =>
    (values.variants ?? []).map((v) => ({ ...v, uid: v.id || newUid() }))
  );

  const hasVariants = variants.length > 0;

  return (
    <>
      {productId && <input type="hidden" name="id" value={productId} />}

      <section className="productForm__section">
        <h2>Osnovno</h2>

        <Field label="Naziv" htmlFor="title">
          <input
            id="title"
            name="title"
            className="field__input"
            defaultValue={values.title}
            maxLength={120}
            required
          />
        </Field>

        <Field label="Opis" htmlFor="description" hint="Nova vrstica ostane nova vrstica.">
          <textarea
            id="description"
            name="description"
            className="field__input"
            defaultValue={values.description}
          />
        </Field>

        <div className="productForm__row">
          <Field label="Cena (€)" htmlFor="price">
            <input
              id="price"
              name="price"
              className="field__input"
              inputMode="decimal"
              defaultValue={values.price}
              required
            />
          </Field>
          <Field
            label="Stara cena (€)"
            htmlFor="oldPrice"
            hint="Če je višja od cene, je izdelek znižan."
          >
            <input
              id="oldPrice"
              name="oldPrice"
              className="field__input"
              inputMode="decimal"
              defaultValue={values.oldPrice}
            />
          </Field>
        </div>
      </section>

      <section className="productForm__section">
        <h2>Slike</h2>

        {maxNew > 0 ? (
          <Field
            label="Dodaj slike"
            htmlFor="images"
            hint={`Do ${maxNew} novih slik, vsaka največ 10 MB (JPG, PNG ali WebP). Prva slika izdelka je naslovna.`}
          >
            <input
              id="images"
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              multiple
              className="field__input"
            />
          </Field>
        ) : (
          <p className="productForm__note">
            Izdelek ima že največje število slik. Za novo izbriši katero od obstoječih.
          </p>
        )}
      </section>

      <section className="productForm__section">
        <h2>Vrsta in uporaba</h2>

        <Field label="Vrsta" htmlFor="type">
          <select
            id="type"
            name="type"
            className="field__input"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {PRODUCT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>

        {type === "Svečniki" && (
          <Field label="Za katero svečo" htmlFor="candleType">
            <select
              id="candleType"
              name="candleType"
              className="field__input"
              defaultValue={values.candleType}
            >
              <option value="">Ni določeno</option>
              {CANDLE_TYPES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Primerno za">
          <CheckboxGroup name="occasions" options={OCCASIONS} selected={values.occasions} />
        </Field>
      </section>

      <section className="productForm__section">
        <h2>Material in barva</h2>

        <Field label="Les" hint="Vsi lesovi, ki se pojavijo pri izdelku.">
          <CheckboxGroup name="woods" options={WOODS} selected={values.woods} />
        </Field>

        <Field label="Barve" hint="»Naravna« pomeni neobarvan les.">
          <CheckboxGroup name="colors" options={COLORS} selected={values.colors} />
        </Field>
      </section>

      <section className="productForm__section">
        <h2>Mere (v cm)</h2>
        <p className="productForm__note">
          Izpolni, kar velja. Pri okroglih izdelkih vpiši premer in višino.
        </p>

        <div className="productForm__row productForm__row--four">
          <Field label="Višina" htmlFor="heightCm">
            <input id="heightCm" name="heightCm" className="field__input" inputMode="decimal" defaultValue={values.heightCm} />
          </Field>
          <Field label="Širina" htmlFor="widthCm">
            <input id="widthCm" name="widthCm" className="field__input" inputMode="decimal" defaultValue={values.widthCm} />
          </Field>
          <Field label="Globina" htmlFor="depthCm">
            <input id="depthCm" name="depthCm" className="field__input" inputMode="decimal" defaultValue={values.depthCm} />
          </Field>
          <Field label="Premer" htmlFor="diameterCm">
            <input id="diameterCm" name="diameterCm" className="field__input" inputMode="decimal" defaultValue={values.diameterCm} />
          </Field>
        </div>
      </section>

      <section className="productForm__section">
        <h2>Možnosti izdelka</h2>
        <p className="productForm__note">
          Isti izdelek v različnih barvah, lesovih ali oblikah. Vsaka možnost ima svojo zalogo.
        </p>

        <VariantsEditor
          optionLabel={optionLabel}
          onLabelChange={setOptionLabel}
          variants={variants}
          onChange={setVariants}
          images={images}
          madeToOrder={madeToOrder}
        />
      </section>

      <section className="productForm__section">
        <h2>Zaloga in naročanje</h2>

        <label className="productForm__check">
          <input
            type="checkbox"
            name="madeToOrder"
            checked={madeToOrder}
            onChange={(e) => setMadeToOrder(e.target.checked)}
          />
          <span>Izdelano po naročilu</span>
        </label>

        {!madeToOrder && !hasVariants && (
          <Field label="Število kosov na zalogi" htmlFor="stock">
            <input
              id="stock"
              name="stock"
              className="field__input productForm__stock"
              inputMode="numeric"
              defaultValue={values.stock}
            />
          </Field>
        )}

        {!madeToOrder && hasVariants && (
          <p className="productForm__note">
            Zaloga se šteje pri vsaki možnosti posebej.
          </p>
        )}

        <label className="productForm__check">
          <input
            type="checkbox"
            name="personalizable"
            defaultChecked={values.personalizable}
          />
          <span>Možna personalizacija z imenom</span>
        </label>
      </section>

      {error && (
        <p className="productForm__error" role="alert">
          {error}
        </p>
      )}

      <div className="productForm__buttons">
        <button type="submit" className="productForm__save" disabled={pending}>
          {pending ? "Shranjujem ..." : "Shrani"}
        </button>
        <Link href="/admin" className="productForm__cancel">
          Prekliči
        </Link>
      </div>
    </>
  );
}

export default function ProductForm({
  action,
  initialValues,
  productId,
  maxNew = 6,
  images = [],
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const values = state?.values ?? initialValues;

  return (
    <form action={formAction} className="productForm">
      <FormBody
        key={state?.stamp ?? "initial"}
        values={values}
        productId={productId}
        maxNew={maxNew}
        images={images}
        error={state?.error}
        pending={pending}
      />
    </form>
  );
}