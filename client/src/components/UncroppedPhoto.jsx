/**
 * Renders any landscape, square, or portrait laboratory photograph completely
 * uncropped inside a balanced stage with a subtle ambient blurred backdrop.
 */
export function UncroppedPhoto({
  src,
  alt,
  heightClass = 'h-60 sm:h-64',
  darkStage = false,
  hoverZoom = false,
  loading = 'lazy',
}) {
  if (!src) return null;

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden flex items-center justify-center ${
        darkStage ? 'bg-[#09173b]' : 'bg-[var(--smile-surface)]'
      }`}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading={loading}
        className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-30 pointer-events-none select-none"
      />
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={`relative z-10 max-w-full max-h-full w-auto h-auto object-contain ${
          hoverZoom ? 'transition-transform duration-500 group-hover:scale-[1.02]' : ''
        }`}
      />
    </div>
  );
}
