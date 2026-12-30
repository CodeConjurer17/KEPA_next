import { SITE_CONTACT } from "@/lib/siteConfig";
import "./styles/ContactNote.css";

// Opomba z besedilom in povezavami na kontakt. Prazni podatki se ne prikažejo.
export default function ContactNote({ text }) {
  const { email, phone, instagram, facebook } = SITE_CONTACT;

  const links = [
    email && { href: `mailto:${email}`, label: email },
    phone && { href: `tel:${phone.replace(/\s/g, "")}`, label: phone },
    instagram && { href: instagram, label: "Instagram" },
    facebook && { href: facebook, label: "Facebook" },
  ].filter(Boolean);

  return (
    <div className="contactNote">
      <p className="contactNote__text">{text}</p>
      {links.length > 0 && (
        <ul className="contactNote__links">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                {...(l.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}