import { Logo } from '@/components/logo'
import { Link } from '@tanstack/react-router'

export default function FooterSection() {
  return (
    <footer className="bg-neutral-950 border-t border-neutral-800 py-16 text-white">
      <div className="mx-auto max-w-5xl px-6">
        {/* Top Section */}
        <div className="flex flex-col items-center md:flex-row md:justify-between gap-10">

          {/* Logo */}
          <Link href="#home" className="w-40 block">
            <img src="../../public/assets/svg/fuwerly-logo-white.svg" alt="fuwerly-logo" />
          </Link>

          {/* Navigation */}
          <nav className="flex gap-8 text-sm">
            <Link
              href="#home"
              className="text-neutral-400 hover:text-white duration-150"
            >
              Home
            </Link>
            <Link
              href="#about"
              className="text-neutral-400 hover:text-white duration-150"
            >
              About
            </Link>
            <Link
              href="#product"
              className="text-neutral-400 hover:text-white duration-150"
            >
              Product
            </Link>
            <Link
              href="#contact"
              className="text-neutral-400 hover:text-white duration-150"
            >
              Contact
            </Link>
          </nav>
        </div>

        {/* Bottom */}
        <div className="mt-12 border-t border-neutral-800 pt-6 flex flex-col items-center gap-4">
          <p className="text-neutral-500 text-sm text-center">
            Fresh Identity, Real Vibes.
          </p>

          <span className="text-neutral-500 text-sm">
            © {new Date().getFullYear()} Fuwerly — All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  )
}
