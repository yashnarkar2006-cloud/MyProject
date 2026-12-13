export default function Field({ label, name, error, children, ...inputProps }) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      {children || (
        <input
          id={name}
          name={name}
          className={`input ${error ? '!border-red-400 !ring-red-400/20' : ''}`}
          aria-invalid={!!error}
          {...inputProps}
        />
      )}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
