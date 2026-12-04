export default function NotFound() {
  return (
    <section className="wrap py-24 text-center">
      <h1 className="font-display text-4xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-muted">That page doesn't exist, but the rest of the site is spotless.</p>
      <a href="/" className="btn-brand mt-6">Back to home</a>
    </section>
  );
}
