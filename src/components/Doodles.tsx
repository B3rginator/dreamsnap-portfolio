const SPARKLE = 'M12 2c.55 5.4 2.6 8.2 10 10-7.4 1.9-9.45 4.7-10 10-.55-5.3-2.6-8.1-10-10 7.4-1.8 9.45-4.6 10-10Z';

/** Hand-drawn four-point sparkle at a given centre and size (decorative). */
function Sparkle({ x, y, size }: { x: number; y: number; size: number }) {
  const scale = size / 24;
  return <path d={SPARKLE} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${scale})`} />;
}

/** Wavy pencil underline that stretches to the width of its parent. */
export function Squiggle({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`doodle squiggle ${className}`.trim()}
      focusable="false"
      preserveAspectRatio="none"
      viewBox="0 0 120 10"
    >
      <path
        d="M2 5C8 0.5 14 0.5 20 5S32 9.5 38 5 50 0.5 56 5 68 9.5 74 5 86 0.5 92 5s12 4.5 18 0 6-2 8-0.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Cluster of sparkles used next to headings. */
export function SparkleCluster({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`doodle ${className}`.trim()}
      focusable="false"
      viewBox="0 0 64 64"
    >
      <Sparkle size={30} x={24} y={38} />
      <Sparkle size={16} x={49} y={16} />
      <Sparkle size={10} x={53} y={46} />
      <path d="M10 14v6M7 17h6" />
    </svg>
  );
}

/** Loopy pencil arrow that curls from a handwritten note up to a photo. */
export function CurlyArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`doodle ${className}`.trim()}
      focusable="false"
      viewBox="0 0 100 72"
    >
      <path d="M94 60C66 66 28 58 22 28" />
      <path d="M9 40 22 25l15 11" />
    </svg>
  );
}

/** Pencil sketches that stand in for a missing photo; three variants keep a wall of them lively. */
export function PhotoDoodle({ variant }: { variant: number }) {
  return (
    <svg
      aria-hidden="true"
      className="doodle photo-doodle"
      focusable="false"
      viewBox="0 0 160 90"
    >
      {variant === 0 && (
        <>
          <path d="M50 64C36 64 32 48 45 45c0-14 19-18 27-8 7-9 27-5 28 9 13 0 14 18-1 18H50Z" />
          <path d="M58 70h44" opacity="0.55" />
          <Sparkle size={14} x={122} y={26} />
          <Sparkle size={9} x={34} y={26} />
          <Sparkle size={7} x={128} y={58} />
        </>
      )}
      {variant === 1 && (
        <>
          <path d="M86 22a25 25 0 1 0 14 40 20 20 0 0 1-14-40Z" />
          <path d="M92 34l1.4 4.6 4.6 1.4-4.6 1.4L92 46l-1.4-4.6L86 40l4.6-1.4L92 34Z" opacity="0.7" />
          <Sparkle size={14} x={122} y={28} />
          <Sparkle size={9} x={46} y={62} />
          <path d="M120 58v6M117 61h6" />
        </>
      )}
      {variant === 2 && (
        <>
          <circle cx="80" cy="34" r="6" />
          <circle cx="80" cy="20" r="7" />
          <circle cx="93" cy="30" r="7" />
          <circle cx="88" cy="45" r="7" />
          <circle cx="72" cy="45" r="7" />
          <circle cx="67" cy="30" r="7" />
          <path d="M80 52c0 12-2 18 0 28" />
          <path d="M80 66c9-10 20-6 20-6s-3 12-20 6Z" />
          <Sparkle size={10} x={124} y={24} />
          <Sparkle size={8} x={36} y={58} />
        </>
      )}
    </svg>
  );
}

/** Friendly illustration for "nothing here yet". */
export function EmptyDoodle() {
  return (
    <svg
      aria-hidden="true"
      className="doodle empty-doodle"
      focusable="false"
      viewBox="0 0 200 150"
    >
      <rect height="74" rx="4" transform="rotate(-6 70 70)" width="96" x="30" y="30" />
      <path d="M44 84l22-22 18 18 14-12 18 16" transform="rotate(-6 70 70)" />
      <circle cx="62" cy="52" r="6" transform="rotate(-6 70 70)" />
      <circle cx="128" cy="86" r="26" />
      <path d="M147 105l24 24" strokeWidth="5" />
      <path d="M120 80c0-8 16-8 16 0 0 7-8 6-8 14" />
      <path d="M128 102v.1" strokeWidth="4" />
      <Sparkle size={16} x={30} y={24} />
      <Sparkle size={11} x={172} y={46} />
      <Sparkle size={9} x={22} y={120} />
    </svg>
  );
}

/** Small symmetric ornament above the closing line. */
export function Flourish() {
  return (
    <svg aria-hidden="true" className="doodle flourish" focusable="false" viewBox="0 0 160 28">
      <path d="M6 14c8-10 14 10 22 0s14-8 22 0 10 5 16 0" />
      <path d="M154 14c-8-10-14 10-22 0s-14-8-22 0-10 5-16 0" />
      <Sparkle size={18} x={80} y={14} />
    </svg>
  );
}
