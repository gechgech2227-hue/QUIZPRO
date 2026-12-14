export function TrophyIllustration({ size = 'lg' }: { size?: 'md' | 'lg' }) {
  const dim = size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';
  return (
    <div className={`relative inline-flex items-center justify-center ${dim}`}>
      {/* Subtle glow */}
      <div className="absolute inset-2 rounded-full bg-amber-300/25 blur-xl" />
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-full drop-shadow-md"
      >
        {/* Laurel Wreath Left */}
        <path
          d="M32 82C22 72 19 56 26 42C29 48 31 54 30 61C34 55 37 49 38 43"
          stroke="#FCD34D"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="22" cy="58" rx="4" ry="7" transform="rotate(-25 22 58)" fill="#FBBF24" />
        <ellipse cx="24" cy="46" rx="3.5" ry="6" transform="rotate(-10 24 46)" fill="#FDE68A" />
        <ellipse cx="27" cy="70" rx="4" ry="6.5" transform="rotate(-40 27 70)" fill="#FBBF24" />
        {/* Laurel Wreath Right */}
        <path
          d="M88 82C98 72 101 56 94 42C91 48 89 54 90 61C86 55 83 49 82 43"
          stroke="#FCD34D"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="98" cy="58" rx="4" ry="7" transform="rotate(25 98 58)" fill="#FBBF24" />
        <ellipse cx="96" cy="46" rx="3.5" ry="6" transform="rotate(10 96 46)" fill="#FDE68A" />
        <ellipse cx="93" cy="70" rx="4" ry="6.5" transform="rotate(40 93 70)" fill="#FBBF24" />

        {/* Trophy Handles */}
        <path
          d="M42 38H32C29 38 27 41 28 45C30 53 36 58 43 58"
          stroke="#F59E0B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M78 38H88C91 38 93 41 92 45C90 53 84 58 77 58"
          stroke="#F59E0B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Trophy Cup */}
        <defs>
          <linearGradient id="trophyGold" x1="40" y1="30" x2="80" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <path
          d="M40 32H80V52C80 64 71 72 60 72C49 72 40 64 40 52V32Z"
          fill="url(#trophyGold)"
        />
        <rect x="55" y="71" width="10" height="12" rx="2" fill="#D97706" />
        <rect x="44" y="82" width="32" height="8" rx="4" fill="#F59E0B" />
        <rect x="48" y="84" width="24" height="3" rx="1.5" fill="#FDE68A" opacity="0.6" />

        {/* Sparkle Stars */}
        <path d="M60 12L62.2 17.8L68 20L62.2 22.2L60 28L57.8 22.2L52 20L57.8 17.8L60 12Z" fill="#FDE047" />
        <circle cx="35" cy="25" r="2.5" fill="#FEF08A" />
        <circle cx="86" cy="24" r="2" fill="#FEF08A" />
        <circle cx="46" cy="20" r="1.5" fill="#FFFFFF" opacity="0.85" />
        <circle cx="76" cy="18" r="1.5" fill="#FFFFFF" opacity="0.85" />
      </svg>
    </div>
  );
}
