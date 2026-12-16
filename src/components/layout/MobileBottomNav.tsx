'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, FolderKanban, MessageSquare, User, PlusCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { totalUnreadMessages, currentUser } = useMarketplace();

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Explore', href: '/explore', icon: Compass },
    { label: 'Projects', href: '/projects', icon: FolderKanban },
    {
      label: 'Messages',
      href: '/dashboard/messages',
      icon: MessageSquare,
      badge: totalUnreadMessages > 0 ? (totalUnreadMessages > 99 ? '99+' : totalUnreadMessages) : null,
    },
    { label: 'Profile', href: currentUser ? '/dashboard' : '/login', icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#E8E5F3] px-3 py-2 pb-safe shadow-lg">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center p-1 rounded-xl transition-all ${
                isActive ? 'text-[#6425E8] font-semibold' : 'text-[#74738A] hover:text-[#11112B]'
              }`}
            >
              <div className="relative">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-2 min-w-[18px] h-4.5 px-1 rounded-full bg-[#6425E8] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
