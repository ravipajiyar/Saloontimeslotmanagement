'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, FileStack, LogOut, Scissors } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  // Hide Navbar on Login and Register pages
  if (pathname === '/login' || pathname === '/register' || pathname === '/') return null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <Scissors className="text-blue-600" />
        <span className="text-xl font-black tracking-tight text-gray-900">SALON PRO</span>
      </div>

      <div className="flex items-center gap-8">
        <Link 
          href="/dashboard" 
          className={`flex items-center gap-2 font-medium transition ${pathname === '/dashboard' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
        >
          <LayoutDashboard size={18} /> Appointments
        </Link>
        <Link 
          href="/bulk" 
          className={`flex items-center gap-2 font-medium transition ${pathname === '/bulk' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
        >
          <FileStack size={18} /> Bulk Notifications
        </Link>
      </div>

      <button 
        onClick={handleLogout}
        className="flex items-center gap-2 text-gray-500 hover:text-red-600 font-medium transition"
      >
        <LogOut size={18} /> Logout
      </button>
    </nav>
  );
}