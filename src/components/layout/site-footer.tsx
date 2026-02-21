export function SiteFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 text-sm text-neutral-600 sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} Royal Wear</p>
        <p>ملابس أطفال ومواليد</p>
      </div>
    </footer>
  );
}
