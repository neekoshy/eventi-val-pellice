import { useEffect } from "react";

type PosterLightboxProps = {
  src: string | null;
  alt: string;
  onClose: () => void;
};

export function PosterLightbox({ src, alt, onClose }: PosterLightboxProps) {
  useEffect(() => {
    if (!src) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] max-w-4xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi locandina"
          className="absolute -top-3 -right-3 rounded-full bg-white px-2.5 py-1 text-sm font-semibold text-black shadow"
        >
          ✕
        </button>
        <img
          src={src}
          alt={alt}
          className="max-h-[85vh] w-auto rounded object-contain"
        />
      </div>
    </div>
  );
}
      </div>
      <Mountains className="h-20 opacity-60" />
    </div>
  );
}
