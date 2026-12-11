import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="text-4xl">We could not find that page</h1>
      <p className="mt-3 text-ink-soft">Try one of these instead.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-outline">Home</Link><Link href="/services" className="btn-outline">Services</Link>
        <Link href="/pricing" className="btn-outline">Pricing</Link><Link href="/request-a-quote" className="btn-gold">Request a Quote</Link>
      </div>
    </div>
  );
}
