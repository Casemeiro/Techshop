// The single icon source is ../../icons.js at the repo root; importing it
// mounts the shared <symbol> sprite in this page too.
// @ts-ignore -- shared plain-script icon set at the repo root.
import '../../icons.js';

export function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      className={className || undefined}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#icon-${name}`} />
    </svg>
  );
}
