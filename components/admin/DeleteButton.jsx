"use client";

import "./styles/DeleteButton.css";

// Vprašanje za potrditev, nato pokliče podano akcijo.
export default function DeleteButton({ id, title, action }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(`Izbrišem »${title}«? Tega ni mogoče razveljaviti.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="deleteButton">
        Izbriši
      </button>
    </form>
  );
}