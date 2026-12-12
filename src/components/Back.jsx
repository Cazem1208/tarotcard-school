// The back of a card, as it lies face down on the table.
export function Back() {
  return (
    <svg className="back" viewBox="0 0 100 150" aria-hidden="true">
      <rect width="100" height="150" rx="7" fill="#ece0c6" />
      <rect x="6" y="6" width="88" height="138" rx="4" fill="#4d1a2c" />
      <g fill="none" stroke="#c9a24a" strokeWidth="1.6">
        <rect x="11" y="11" width="78" height="128" rx="2" />
        <path d="M50 38 L76 75 L50 112 L24 75Z" /><circle cx="50" cy="75" r="14" /><circle cx="50" cy="75" r="4" fill="#c9a24a" />
        <path d="M50 17v13M50 120v13M17 75h5M78 75h5" />
      </g>
    </svg>
  );
}
