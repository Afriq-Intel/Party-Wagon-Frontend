import Image from "next/image";

/**
 * Transparent Party Wagon wordmarks. All share the 927.98×524.87 viewBox, so the
 * intrinsic size below keeps next/image at the true aspect ratio. Do not use the
 * square badge files (logo-lilac/logo-yellow) here: they include a solid
 * background rect, which colour filters flatten into a blank square.
 */
const WORDMARK_SRC = {
  white: "/assets/brand/logo-white.svg",
  dark: "/assets/brand/logo-dark.svg",
  light: "/assets/brand/logo-light.svg",
} as const;

const WORDMARK_WIDTH = 928;
const WORDMARK_HEIGHT = 525;

export type PartyWagonLogoTone = keyof typeof WORDMARK_SRC;

type PartyWagonLogoProps = {
  /** `white` for dark backgrounds, `dark` for light backgrounds. */
  tone: PartyWagonLogoTone;
  /** Height utility (e.g. `h-14`); width follows the aspect ratio. */
  className?: string;
  priority?: boolean;
};

export function PartyWagonLogo({
  tone,
  className = "h-10",
  priority = false,
}: PartyWagonLogoProps) {
  return (
    <Image
      src={WORDMARK_SRC[tone]}
      alt="Party Wagon"
      width={WORDMARK_WIDTH}
      height={WORDMARK_HEIGHT}
      priority={priority}
      className={`w-auto max-w-full object-contain ${className}`}
    />
  );
}
