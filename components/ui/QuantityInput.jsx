"use client";

import "./styles/QuantityInput.css";

// − / število / + z mejami. max = null pomeni brez zgornje meje.
export default function QuantityInput({
  value,
  onChange,
  min = 1,
  max = null,
  disabled = false,
  label = "Količina",
}) {
  const clamp = (n) => {
    let v = Number.isFinite(n) ? Math.floor(n) : min;
    v = Math.max(min, v);
    if (max !== null) v = Math.min(max, v);
    return v;
  };

  return (
    <div className={`quantityInput${disabled ? " is-disabled" : ""}`}>
      <button
        type="button"
        className="quantityInput__button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= min}
        aria-label="Zmanjšaj količino"
      >
        −
      </button>

      <input
        className="quantityInput__input"
        inputMode="numeric"
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(clamp(parseInt(e.target.value, 10)))}
      />

      <button
        type="button"
        className="quantityInput__button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || (max !== null && value >= max)}
        aria-label="Povečaj količino"
      >
        +
      </button>
    </div>
  );
}