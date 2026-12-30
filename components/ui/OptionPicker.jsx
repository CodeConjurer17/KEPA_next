import "./styles/OptionPicker.css";

// Gumbi za izbiro ene možnosti (barva, les, oblika ...).
export default function OptionPicker({ label, options, value, onChange }) {
  return (
    <div className="optionPicker" role="radiogroup" aria-label={label}>
      <p className="optionPicker__label">{label}</p>
      <div className="optionPicker__options">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={o.id === value}
            className={`optionPicker__option${o.id === value ? " is-active" : ""}${
              o.disabled ? " is-disabled" : ""
            }`}
            onClick={() => onChange(o.id)}
          >
            {o.name}
          </button>
        ))}
      </div>
    </div>
  );
}