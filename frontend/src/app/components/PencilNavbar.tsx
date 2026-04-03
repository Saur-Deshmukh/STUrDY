import { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router';
import { Horizon } from './Horizon';
import { Bell, User } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const navItems = [
  { path: '/app', label: 'Home' },
  { path: '/app/schedule', label: 'Schedule' },
  { path: '/app/roadmaps', label: 'Roadmaps' },
  { path: '/app/IELTS-prep', label: 'IELTS Prep' },
  { path: '/app/other-exams', label: 'Other Exams' },
  { path: '/app/programs', label: 'Programs' },
  { path: '/app/sop', label: 'SOP' },
  { path: '/app/lor', label: 'LOR' },
  { path: '/app/documents', label: 'Docs' },
  { path: '/app/finance', label: 'Finance' },
];

export function PencilNavbar() {
  const location = useLocation();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const navRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [underline, setUnderline] = useState({ left: 0, width: 0 });

  const activeIndex = navItems.findIndex((item) => {
    if (item.path === '/app') {
      return location.pathname === '/app';
    }
    return location.pathname.startsWith(item.path);
  });

  const updateUnderline = useCallback(() => {
    const container = navContainerRef.current;
    const activeEl = navRefs.current[activeIndex];
    if (container && activeEl) {
      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      setUnderline({
        left: activeRect.left - containerRect.left,
        width: activeRect.width,
      });
    }
  }, [activeIndex]);

  useEffect(() => {
    updateUnderline();
    window.addEventListener('resize', updateUnderline);
    return () => window.removeEventListener('resize', updateUnderline);
  }, [updateUnderline]);

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <Link to="/" className="flex items-center gap-3">
            <Horizon size="sm" />
            <span className="font-semibold text-xl text-foreground">Horizon</span>
          </Link>

          {/* Nav Items */}
          <div className="hidden md:flex items-center relative">
            <div className="flex gap-8 relative" ref={navContainerRef}>
              {navItems.map((item, index) => (
                <Link
                  key={item.path}
                  to={item.path}
                  ref={(el) => { navRefs.current[index] = el; }}
                  className="relative py-4 text-sm text-foreground hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              
              {/* Animated Pencil Underline */}
              {activeIndex !== -1 && underline.width > 0 && (
                <motion.div
                  className="absolute bottom-0 flex items-center pointer-events-none"
                  style={{ width: 80, height: 20 }}
                  initial={false}
                  animate={{
                    left: underline.left + underline.width / 2 - 40,
                  }}
                  transition={{
                    duration: 0.3,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                >
                  <svg
                    width="80"
                    height="20"
                    viewBox="0 0 120 20"
                    fill="none"
                  >
                    {/* Pencil body */}
                    <rect x="0" y="8" width="100" height="6" fill="#FFD54A" rx="1" />
                    {/* Pencil tip */}
                    <polygon points="100,8 105,11 100,14" fill="#FF8A00" />
                    {/* Graphite tip */}
                    <circle cx="105" cy="11" r="1.5" fill="#1F2328" />
                    {/* Eraser */}
                    <rect x="-6" y="8" width="6" height="6" fill="#E74C3C" rx="1" />
                    <line x1="-6" y1="10" x2="0" y2="10" stroke="#9AA3AE" strokeWidth="0.5" />
                    <line x1="-6" y1="12" x2="0" y2="12" stroke="#9AA3AE" strokeWidth="0.5" />
                  </svg>
                </motion.div>
              )}
            </div>
          </div>

          {/* Right side - Notifications and Profile */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-error-red rounded-full" />
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                <DropdownMenuItem>Help</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}
