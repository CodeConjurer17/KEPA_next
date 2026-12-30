"use client";

import { COLORS, WOODS } from "@/lib/taxonomy";
import { MAX_VARIANTS, OPTION_LABELS } from "@/lib/variants";
import Field from "../ui/Field";
import "./styles/VariantsEditor.css";

let counter = 0;
export function newUid() {
  counter += 1;
  return `new-${counter}`;
}

// Polja so vzporedni seznami (variantId, variantName, variantStock, variantImage):
// vsaka vrstica mora poslati vse štiri, zato so skrita polja vedno prisotna.
export default function VariantsEditor({
  optionLabel,
  onLabelChange,
  variants,
  onChange,
  images = [],
  madeToOrder,
}) {
  const update = (uid, patch) =>
    onChange(variants.map((v) => (v.uid === uid ? { ...v, ...patch } : v)));

  const remove = (uid) => onChange(variants.filter((v) => v.uid !== uid));

  const add = () =>
    onChange([
      ...variants,
      { uid: newUid(), id: "", name: "", stock: "1", imageId: "" },
    ]);

  const suggestions = Array.from(new Set([...COLORS, ...WOODS]));

  return (
    <div className="variantsEditor">
      <datalist id="variantNames">
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <Field
        label="Možnosti se razlikujejo po"
        htmlFor="optionLabel"
        hint="Obiskovalec izbere eno možnost, preden doda izdelek v košarico."
      >
        <select
          id="optionLabel"
          name="optionLabel"
          className="field__input variantsEditor__label"
          value={optionLabel}
          onChange={(e) => onLabelChange(e.target.value)}
        >
          {OPTION_LABELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </Field>

      {variants.length === 0 && (
        <p className="variantsEditor__empty">
          Izdelek nima možnosti. Dodaj jih, če obstaja v več barvah, lesovih ali oblikah.
        </p>
      )}

      <ul className="variantsEditor__list">
        {variants.map((v) => (
          <li key={v.uid} className="variantsEditor__row">
            <input type="hidden" name="variantId" value={v.id} />

            <Field label="Ime">
              <input
                name="variantName"
                list="variantNames"
                className="field__input"
                value={v.name}
                maxLength={40}
                onChange={(e) => update(v.uid, { name: e.target.value })}
              />
            </Field>

            {madeToOrder ? (
              <input type="hidden" name="variantStock" value="0" />
            ) : (
              <Field label="Zaloga">
                <input
                  name="variantStock"
                  className="field__input"
                  inputMode="numeric"
                  value={v.stock}
                  onChange={(e) => update(v.uid, { stock: e.target.value })}
                />
              </Field>
            )}

            {images.length > 0 ? (
              <Field label="Slika">
                <select
                  name="variantImage"
                  className="field__input"
                  value={v.imageId}
                  onChange={(e) => update(v.uid, { imageId: e.target.value })}
                >
                  <option value="">Brez</option>
                  {images.map((img, i) => (
                    <option key={img.id} value={img.id}>
                      Slika {i + 1}
                      {i === 0 ? " (naslovna)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <input type="hidden" name="variantImage" value="" />
            )}

            <button
              type="button"
              className="variantsEditor__remove"
              onClick={() => remove(v.uid)}
              aria-label={`Odstrani možnost ${v.name}`}
            >
              Odstrani
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="variantsEditor__add"
        onClick={add}
        disabled={variants.length >= MAX_VARIANTS}
      >
        + Dodaj možnost
      </button>

      {images.length === 0 && variants.length > 0 && (
        <p className="variantsEditor__note">
          Možnost lahko povežeš s sliko, ko je izdelek shranjen in ima slike.
        </p>
      )}
    </div>
  );
}