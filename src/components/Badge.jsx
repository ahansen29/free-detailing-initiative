// Stage badge: a colored pill with a number. stage = 1…5 (journey color).
export default function Badge({ stage, num, children }) {
  return (
    <span className={`badge s${stage}`}>
      <span className="badge-num">{num ?? `0${stage}`}</span>
      {children}
    </span>
  );
}
