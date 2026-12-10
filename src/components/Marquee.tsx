/** A band of type that scrolls sideways forever (CSS); the text is doubled so the loop has no seam. */
export default function Marquee({ text, tone }: { text: string; tone: "accent" | "outline" }) {
  return (
    <div className={`marquee marquee--${tone}`} aria-hidden="true">
      <div><span>{text.repeat(3)}</span><span>{text.repeat(3)}</span></div>
    </div>
  );
}
