export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow">
        <span aria-hidden="true" />
        {eyebrow}
        <span aria-hidden="true" />
      </p>
      <h2>{title}</h2>
      <span className="section-ornament" aria-hidden="true">
        <span />
        <svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor">
          <path d="M5.6 0h2.8v5.6H14v2.8H8.4V20H5.6V8.4H0V5.6h5.6z" />
        </svg>
        <span />
      </span>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}
