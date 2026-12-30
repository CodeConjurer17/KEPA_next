// Ponovno uporabna izbirna škatla za filtre v stranski vrstici.
// Če ni možnosti, se ne prikaže.
export default function FilterSelect({
  title,
  value,
  onChange,
  allLabel,
  options,
}) {
  if (options.length === 0) return null;

  return (
    <div className="sidebarBlock">
      <h3>{title}</h3>
      <select
        className="sidebarSelect"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="Vse">{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}