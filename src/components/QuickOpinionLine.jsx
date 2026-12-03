export function QuickOpinionLine({ className = "" }) {
  return (
    <p className={`text-base leading-relaxed ${className}`}>
      Just want a quick opinion? Email your deal details to{" "}
      <a
        href="mailto:gabriel@gysmortgage.com"
        className="font-bold underline underline-offset-4"
      >
        gabriel@gysmortgage.com
      </a>
      .
    </p>
  );
}
