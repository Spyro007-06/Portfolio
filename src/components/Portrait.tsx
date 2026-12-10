/** Tharun's photos for the poster slots (public/media/portrait-*.webp). */
const SIZE = { main: [960, 1280], hills: [960, 1280], palace: [688, 860] } as const;
const PHOTOS = {
  main: "/media/portrait-main.webp", // maroon shirt, face to camera: the room and the proof poster
  hills: "/media/portrait-hills.webp", // hoodie in the hills, looking left: the launch card
  palace: "/media/portrait-palace.webp", // at Mysore Palace, cropped to him (688×860): the matchup and contact cards
};

/** dots: start as the glyph-field dots and resolve to the photo when seen (src/dots.ts). */
export default function Portrait({ photo, className = "", lazy = true, alt = "", dots = true }: { photo: keyof typeof PHOTOS; className?: string; lazy?: boolean; alt?: string; dots?: boolean }) {
  return <img data-dots={dots ? "" : undefined} className={`portrait portrait--photo ${className}`} src={PHOTOS[photo]} alt={alt} width={SIZE[photo][0]} height={SIZE[photo][1]} decoding="async" loading={lazy ? "lazy" : undefined} />;
}
