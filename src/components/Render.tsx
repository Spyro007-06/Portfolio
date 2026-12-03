// A still render of the 3D studio, used in-flow in stacked layouts (phones, portrait tablets), which never load
// WebGL. Other screens get a blank source, so the image is never downloaded there; the fixed stage shows its own
// wide render instead.
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export function Render({ name, className }: { name: 'hero' | 'contact'; className: string }) {
  return (
    <picture className={className} aria-hidden="true">
      <source media="(min-width: 768px) and (min-aspect-ratio: 23/20)" srcSet={BLANK} />
      <img src={`/renders/${name}-square.webp`} width={900} height={900} alt="" loading={name === 'hero' ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}
