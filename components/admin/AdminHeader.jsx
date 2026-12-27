import Link from "next/link";
import { logout } from "../../app/actions/auth";
import "./styles/AdminHeader.css";

export default function AdminHeader() {
  return (
    <header className="adminHeader">
      <Link href="/admin" className="adminHeader__brand">
        KEPA admin
      </Link>

      <nav className="adminHeader__nav">
        <Link href="/shop">Poglej trgovino</Link>
        <form action={logout}>
          <button type="submit" className="adminHeader__logout">
            Odjava
          </button>
        </form>
      </nav>
    </header>
  );
}