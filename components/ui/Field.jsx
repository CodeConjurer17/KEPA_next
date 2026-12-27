import "./styles/Field.css";

// Oznaka + vnosno polje + pomoč. Brez htmlFor se uporabi za skupine (npr. potrditvena polja).
export default function Field({ label, htmlFor, hint, children }) {
  return (
    <div className="field">
      {htmlFor ? (
        <label className="field__label" htmlFor={htmlFor}>
          {label}
        </label>
      ) : (
        <span className="field__label">{label}</span>
      )}
      {children}
      {hint && <p className="field__hint">{hint}</p>}
    </div>
  );
}