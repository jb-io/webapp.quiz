interface Props<T> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** One row of options, exactly one of them active. */
export default function Segments<T extends string | number | boolean>({ label, options, value, onChange }: Props<T>) {
  return (
    <div className="segments-field" role="group" aria-label={label}>
      <span className="segments-label">{label}</span>
      <div className="segments">
        {options.map((o) => (
          <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
