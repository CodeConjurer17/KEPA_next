import Link from "next/link";
import "./styles/PageTitle.css";

export default function PageTitle({ title, actionHref, actionLabel }) {
  return (
    <div className="pageTitle">
      <h1 className="pageTitle__text">{title}</h1>
      {actionHref && (
        <Link href={actionHref} className="pageTitle__action">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}