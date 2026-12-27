import "./styles/CheckboxGroup.css";

export default function CheckboxGroup({ name, options, selected = [] }) {
  return (
    <div className="checkboxGroup">
      {options.map((option) => (
        <label key={option} className="checkboxGroup__item">
          <input
            type="checkbox"
            name={name}
            value={option}
            defaultChecked={selected.includes(option)}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}