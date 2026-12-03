// Read-only star display, e.g. <Stars value={4.6} />
export default function Stars({ value = 0, size = 16 }) {
  return <span className="stars" style={{ fontSize: size }} aria-label={`${value} out of 5 stars`}>{[1, 2, 3, 4, 5].map(i => {
    const f = Math.max(0, Math.min(1, value - i + 1));
    return <span key={i} className="star"><span className="star-bg">★</span><span className="star-fg" style={{ width: `${f * 100}%` }}>★</span></span>;
  })}</span>;
}
