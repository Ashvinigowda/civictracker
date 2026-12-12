import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/report", label: "Report Issue" },
  { to: "/track", label: "Track Complaint" },
  { to: "/map", label: "Issues Map" },
];

export function Navbar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-6 z-50 mx-4 lg:mx-auto w-[96%] max-w-[70rem] true-glass rounded-full mb-6">
      <div className="flex items-center justify-between h-14 px-6">
        <Link to="/" className="flex items-center gap-2.5 font-heading font-semibold text-lg text-primary hover:opacity-80 transition-opacity duration-300">
          <img src="/favicon.png" alt="CivicTrack AI logo" className="h-7 w-7 object-contain dark:brightness-125" />
          <span>CivicTrack AI</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => {
            const isActive = location.pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute inset-0 bg-primary/10 rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10">{l.label}</span>
              </Link>
            );
          })}
          <Link to="/admin">
            <Button size="sm" variant="outline" className="ml-2 rounded-full hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
              Admin
            </Button>
          </Link>
          <ThemeToggle className="ml-1 rounded-full" />
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2 text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden border-t border-border/50 px-4 py-4 space-y-2 rounded-b-2xl"
        >
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                location.pathname === l.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/60"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link to="/admin" onClick={() => setOpen(false)}>
            <Button size="sm" variant="outline" className="w-full mt-2 rounded-xl">
              Admin
            </Button>
          </Link>
          <ThemeToggle showLabel variant="outline" className="w-full justify-start rounded-xl" />
        </motion.div>
      )}
    </nav>
  );
}
