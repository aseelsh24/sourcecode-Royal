type PagePlaceholderProps = {
  title: string;
  description: string;
};

export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <section className="rounded-2xl border bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-neutral-900">{title}</h1>
      <p className="mt-3 text-neutral-600">{description}</p>
    </section>
  );
}
