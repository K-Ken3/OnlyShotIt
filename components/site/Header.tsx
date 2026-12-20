"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Menu, X } from "lucide-react";
import Magnetic from "@/components/motion/Magnetic";
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { cn, whatsappLink } from "@/lib/format";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

type HeaderProps = {
  brand: string;
  instagram: string;
  tiktok: string;
  whatsapp: string;
  email: string;
};

export default function Header({ brand, instagram, tiktok, whatsapp, email }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
        scrolled || open ? "border-b border-white/10 bg-ink/85 backdrop-blur-md" : "border-b border-transparent bg-gradient-to-b from-black/60 to-transparent",
      )}
    >
      <motion.div style={{ scaleX: progress }} className="absolute bottom-0 left-0 h-px w-full origin-left bg-ember" />
      <div className="container-x flex h-[72px] items-center justify-between md:h-20">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${brand} — home`}>
          <span className="text-[1.02rem] font-black uppercase tracking-[0.3em] text-bone transition-colors group-hover:text-ember">{brand}</span>
        </Link>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "link-line text-[0.68rem] font-semibold uppercase tracking-[0.26em] transition-colors",
                  active ? "text-ember" : "text-bone/70 hover:text-bone",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          <Link href="/login" className="text-[0.62rem] font-medium uppercase tracking-[0.22em] text-bone/45 transition-colors hover:text-bone">
            Client login
          </Link>
          <Magnetic>
            <Link href="/book" className="btn-primary btn-sm">
              Book a shoot
            </Link>
          </Magnetic>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-bone lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>

    {/* Rendered outside <header>: backdrop-filter on the header would trap a fixed child and collapse it to zero height. */}
    <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-ink lg:hidden"
          >
            <div className="container-x flex min-h-full flex-col justify-between pb-10 pt-8">
              <nav className="flex flex-col" aria-label="Mobile">
                {NAV.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + index * 0.05, duration: 0.4 }}
                    className="border-b border-white/10"
                  >
                    <Link
                      href={item.href}
                      className="display flex items-baseline justify-between py-5 text-[clamp(2.2rem,9vw,3.4rem)] text-bone"
                    >
                      {item.label}
                      <span className="font-mono text-xs font-normal tracking-widest text-ember">0{index + 1}</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mt-10 space-y-6">
                <Link href="/book" className="btn-primary w-full">
                  Book a shoot
                </Link>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {instagram && (
                      <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-bone/70 hover:text-ember">
                        <InstagramIcon className="h-5 w-5" />
                      </a>
                    )}
                    {tiktok && (
                      <a href={tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="text-bone/70 hover:text-ember">
                        <TikTokIcon className="h-5 w-5" />
                      </a>
                    )}
                    {whatsapp && (
                      <a href={whatsappLink(whatsapp, "Hello O N 1 Y, I have a question about a shoot.")} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="text-bone/70 hover:text-ember">
                        <WhatsAppIcon className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                  <div className="text-right font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist">
                    <Link href="/login" className="hover:text-bone">Client login</Link>
                    <span className="mx-2">/</span>
                    <Link href="/admin" className="hover:text-bone">Admin</Link>
                  </div>
                </div>
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist">{email}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
