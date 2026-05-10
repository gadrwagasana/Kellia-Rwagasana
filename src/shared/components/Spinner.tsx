export function Spinner() {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>Loading listings...</span>
    </div>
  );
}
