const TONES = {
  white: 'bg-white',
  warm: 'bg-warm',
  mist: 'bg-navy-50',
  gold: 'bg-gradient-to-b from-gold-100/60 to-warm',
  navy: 'bg-navy text-white',
} as const;

/** A full-width section band with its own background. The first child's top margin is removed so spacing stays even. */
export default function Band({ tone = 'white', children, id }: { tone?: keyof typeof TONES; children: React.ReactNode; id?: string }) {
  return (
    <div id={id} className={`${TONES[tone]} py-10 md:py-14`}>
      <div className="container-x [&>*:first-child]:!mt-0">{children}</div>
    </div>
  );
}
