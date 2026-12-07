"use client";

import type { MouseEvent } from "react";
import { Heart } from "lucide-react";
import { useProductWishlist } from "@/lib/account/use-wishlist";

type WishlistHeartButtonProps = {
  productId: string;
  productName: string;
};

/**
 * Heart toggle pinned to the top-right of a product image. The parent must be
 * `relative`. Filled = saved, outline = not saved. Click handling stops the
 * event so it never follows the card's product link. The toggle's
 * `aria-pressed` and label announce the change; the pill is visual only
 * (a live region here would leak into the surrounding link's name).
 */
export function WishlistHeartButton({
  productId,
  productName,
}: WishlistHeartButtonProps) {
  const { saved, toggle, feedback } = useProductWishlist(productId, productName);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={
          saved
            ? `Remove ${productName} from your wishlist`
            : `Save ${productName} to your wishlist`
        }
        title={saved ? "Saved to wishlist" : "Save to wishlist"}
        className={`absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 shadow-sm transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster active:scale-90 motion-reduce:transition-none ${
          saved
            ? "bg-radiant-rose text-white"
            : "bg-white/95 text-midnight-party/60 hover:bg-white hover:text-radiant-rose"
        }`}
      >
        <Heart
          size={16}
          aria-hidden="true"
          strokeWidth={2.25}
          fill={saved ? "currentColor" : "none"}
        />
      </button>

      {feedback ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-14 z-10 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-midnight-party/90 px-2.5 py-1 font-outfit text-[11px] font-medium text-white shadow-sm"
        >
          {feedback.tone === "added"
            ? "Saved"
            : feedback.tone === "removed"
              ? "Removed"
              : feedback.message}
        </span>
      ) : null}
    </>
  );
}
