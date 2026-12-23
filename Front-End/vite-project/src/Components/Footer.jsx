const Footer = () => {
  return (
    <footer className="bg-[var(--color-surface)] text-[var(--color-primary-text)] border-t border-[var(--color-border)] mt-12">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-5">
            <h2 className="text-2xl font-bold text-[var(--color-primary-text)]">
              Smart Student Manager
            </h2>
            <p className="mt-3 text-sm text-[var(--color-secondary-text)]">
              Simplify student management, track performance, and make better
              academic decisions.
            </p>
          </div>

          <div className="p-5">
            <h2 className="text-2xl font-bold text-[var(--color-primary-text)]">Useful Links</h2>
            <ul className="mt-4 space-y-2">
              <li>
                <a
                  href="#home"
                  className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] hover:underline transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] hover:underline transition-colors"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#howitworks"
                  className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] hover:underline transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] hover:underline transition-colors"
                >
                  About
                </a>
              </li>
            </ul>
          </div>

          <div className="p-5">
            <h2 className="text-2xl font-bold text-[var(--color-primary-text)]">Contact Us</h2>
            <ul className="mt-4 space-y-2 text-[var(--color-secondary-text)]">
              <li>Address : 123 Main Street, City, Country</li>
              <li>Phone and Email : +1 (123) 456-7890, example@email.com</li>
            </ul>
          </div>
        </div>
        <div className="w-full border-t border-[var(--color-border)] mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-[var(--color-secondary-text)]">
            &copy; {new Date().getFullYear()} Smart Student Manager. All rights
            reserved.
          </p>
          <a
            href="#home"
            aria-label="Back to top"
            title="Back to top"
            className="p-2 rounded-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white transition-colors duration-300"
          >
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
