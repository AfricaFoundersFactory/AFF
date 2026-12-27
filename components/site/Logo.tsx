/** AFF line mark, same paths as SIGLE in public/sprint/scene.js. Plain <a>: the home page is outside the app router. */
export function Logo({ href }: { href: string }) {
  return (
    <a className="logo" href={href} aria-label="Africa Founders Factory">
      <svg
        viewBox="0 0 105 54"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4,50L26,4L48,50" />
        <path d="M59,4L82,27L59,50" />
        <path d="M78,4L101,27L78,50" stroke="var(--chevron)" />
      </svg>
      <span>
        Africa Founders <br />
        Factory
      </span>
    </a>
  );
}
