const office = {
  label: "Main office",
  phone: "(754) 335-7652",
  href: "tel:+17543357652",
};

const people = [
  {
    label: "Referral partners and deal inquiries",
    detail: "Submit a deal or check on a file.",
    name: "Gabe Grubin",
    phone: "(754) 331-7905",
    href: "tel:+17543317905",
    email: "gabriel@gysmortgage.com",
  },
  {
    label: "Wire confirmations and title requests",
    detail: "Closing, title and lender questions.",
    name: "Simon Naiman",
    phone: "(954) 787-2279",
    href: "tel:+19547872279",
    email: "simon@gysmortgage.com",
  },
];

export const WIRE_WARNING =
  "Wire instructions never change by email. Always confirm by phone with Simon before sending funds.";

export const CONTACT_LABELS = {
  office: office.label,
  gabe: people[0].label,
  gabeDetail: people[0].detail,
  simon: people[1].label,
  simonDetail: people[1].detail,
};

export function ContactDirectory({ light = false }) {
  const muted = light ? "text-white/80" : "text-gys-label/75";
  const link = light
    ? "font-bold text-white underline decoration-white/40 underline-offset-4 hover:text-gys-gold"
    : "font-bold text-gys-navy underline decoration-gys-navy/30 underline-offset-4 hover:text-gys-label";

  return (
    <div className={`space-y-6 text-lg leading-relaxed ${light ? "text-white" : "text-gys-label"}`}>
      <div>
        <p className={`text-base ${muted}`}>{office.label}</p>
        <p className="mt-1">
          <a href={office.href} className={`${link} text-xl`}>
            {office.phone}
          </a>
        </p>
      </div>
      {people.map((person) => (
        <div key={person.email}>
          <p className={`text-base ${muted}`}>{person.label}</p>
          <p className="mt-1">{person.detail}</p>
          <p className="mt-1 font-bold">{person.name}</p>
          <p className="mt-1">
            <a href={person.href} className={`${link} text-xl`}>
              {person.phone}
            </a>
          </p>
          <p className="mt-1">
            <a href={`mailto:${person.email}`} className={link}>
              {person.email}
            </a>
          </p>
        </div>
      ))}
      <p className="max-w-xl text-base font-bold leading-relaxed">{WIRE_WARNING}</p>
    </div>
  );
}
