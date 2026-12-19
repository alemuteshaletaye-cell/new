import { useEffect, useRef, useState } from 'react';

interface RollingTextProps {
  text: string;
  className?: string;
  reducedMotion?: boolean;
}

export function RollingText({ text, className = '', reducedMotion = false }: RollingTextProps) {
  const [displayed, setDisplayed] = useState(text);
  const [exiting, setExiting] = useState<string | null>(null);
  const incomingRef = useRef<HTMLSpanElement | null>(null);
  const exitingRef = useRef<HTMLSpanElement | null>(null);
  const prevTextRef = useRef(text);

  useEffect(() => {
    if (text === prevTextRef.current) return;
    const oldText = prevTextRef.current;
    prevTextRef.current = text;

    if (reducedMotion) {
      setDisplayed(text);
      setExiting(null);
      return;
    }

    setExiting(oldText);
    setDisplayed(text);
  }, [text, reducedMotion]);

  useEffect(() => {
    if (!exiting || reducedMotion) return;

    const ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
    const outAnim = exitingRef.current?.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }],
      { duration: 620, easing: ease, fill: 'forwards' },
    );
    const inAnim = incomingRef.current?.animate(
      [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
      { duration: 620, easing: ease, fill: 'forwards' },
    );

    const timer = window.setTimeout(() => {
      setExiting(null);
    }, 630);

    return () => {
      window.clearTimeout(timer);
      outAnim?.cancel();
      inAnim?.cancel();
    };
  }, [exiting, displayed, reducedMotion]);

  return (
    <div className={`ln ${className}`}>
      {exiting && (
        <span
          ref={exitingRef}
          className="ln-inner absolute inset-x-0 top-0 truncate"
          aria-hidden="true"
        >
          {exiting}
        </span>
      )}
      <span ref={incomingRef} className="ln-inner block truncate">
        {displayed}
      </span>
    </div>
  );
}
