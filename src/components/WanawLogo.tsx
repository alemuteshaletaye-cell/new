interface WanawLogoProps {
  /**
   * - "light": black crown + WANAW rendered transparently over light/cream surfaces
   * - "dark": white crown + WANAW rendered transparently over dark surfaces
   * - "badge": crisp white logo centered inside a dark #0A0B0D rounded tile
   */
  variant?: 'light' | 'dark' | 'badge';
  className?: string;
  alt?: string;
}

export function WanawLogo({
  variant = 'light',
  className = 'h-9 w-auto',
  alt = 'Wanaw Sport',
}: WanawLogoProps) {
  if (variant === 'badge') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-lg bg-[#0A0B0D] p-1.5 overflow-hidden shrink-0 ${className}`}
      >
        <img
          src="./assets/aistudio/logo_2a8966dd.png"
          alt={alt}
          className="h-full w-auto object-contain select-none"
          draggable={false}
        />
      </span>
    );
  }

  return (
    <img
      src="./assets/aistudio/logo_2a8966dd.png"
      alt={alt}
      draggable={false}
      className={`object-contain select-none ${className}`}
      style={
        variant === 'light'
          ? { filter: 'invert(1)', mixBlendMode: 'multiply' }
          : { mixBlendMode: 'screen' }
      }
    />
  );
}
