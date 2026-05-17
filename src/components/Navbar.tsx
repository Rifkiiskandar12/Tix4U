import React from 'react';
import { Ticket, User, History, LogOut, Bell, LogIn, Menu, X, ShieldAlert } from 'lucide-react';
import { auth, signInWithGoogle, signOut, checkIfAdmin } from '../lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const [user] = useAuthState(auth);
  const [isOpen, setIsOpen] = React.useState(false);
  const isAdmin = checkIfAdmin(user);

  const navItems = [
    { name: 'Beranda', path: 'home', icon: Menu },
    { name: 'Tiket Saya', path: 'my-tickets', icon: History, protected: true },
    { name: 'Profil', path: 'profile', icon: User, protected: true },
    { name: 'Admin', path: 'admin', icon: ShieldAlert, protected: true, adminOnly: true },
  ];

  const filteredItems = navItems.filter(item => {
    if (item.adminOnly) return isAdmin;
    if (item.protected) return !!user;
    return true;
  });

  return (
    <nav className="sticky top-0 z-50 bg-white border-b-2 border-slate-900">
      <div className="max-w-7xl mx-auto px-10">
        <div className="flex justify-between h-20 items-center">
          <div 
            className="flex flex-col cursor-pointer group"
            onClick={() => onNavigate('home')}
          >
            <span className="text-3xl font-serif font-black italic tracking-tighter leading-none uppercase group-hover:text-indigo-600 transition-colors">
              Tix4U
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-60">Event Hub</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-10">
            {filteredItems.map((item) => (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={cn(
                  "text-xs font-bold uppercase tracking-widest transition-all relative py-1",
                  currentPath === item.path ? "border-b-2 border-slate-900" : "opacity-40 hover:opacity-100"
                )}
              >
                {item.name}
              </button>
            ))}
            
            {user ? (
              <div className="flex items-center gap-6">
                <button 
                   onClick={() => onNavigate('notifications')}
                   className="relative opacity-40 hover:opacity-100 transition-opacity"
                >
                  <span className="text-xs font-bold uppercase tracking-widest">Notifications</span>
                  <span className="absolute -top-2 -right-3 bg-indigo-600 text-white text-[8px] px-1 rounded-full font-bold">3</span>
                </button>
                <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
                  <div 
                    className="w-10 h-10 rounded-full bg-slate-200 border border-slate-900 flex items-center justify-center overflow-hidden cursor-pointer"
                    onClick={() => onNavigate('profile')}
                  >
                    <img 
                      src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button 
                    onClick={() => signOut()}
                    className="p-2 opacity-40 hover:opacity-100 hover:text-rose-600 transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="bg-slate-900 text-white px-6 py-2.5 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-800 transition-all active:scale-95"
              >
                Masuk / Join
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-500 hover:text-indigo-600"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {filteredItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    onNavigate(item.path);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "block w-full text-left px-4 py-3 rounded-xl text-base font-bold transition-colors",
                    currentPath === item.path ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {item.name}
                </button>
              ))}
              {!user ? (
                <button
                  onClick={() => {
                    signInWithGoogle();
                    setIsOpen(false);
                  }}
                  className="w-full mt-4 flex justify-center items-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl text-base font-bold shadow-lg shadow-indigo-100"
                >
                  <LogIn className="w-5 h-5" /> Masuk dengan Google
                </button>
              ) : (
                <button
                  onClick={() => {
                    signOut();
                    setIsOpen(false);
                  }}
                  className="w-full mt-2 flex justify-center items-center gap-2 px-4 py-3 bg-rose-50 text-rose-600 rounded-xl text-base font-bold"
                >
                  <LogOut className="w-5 h-5" /> Keluar
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
