/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Home } from './pages/Home';
import { EventPage } from './pages/EventPage';
import { MyTicketsPage } from './pages/MyTicketsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { Navbar } from './components/Navbar';
import { CampusEvent } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Ticket } from 'lucide-react';

export default function App() {
  const [currentPath, setCurrentPath] = useState('home');
  const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);

  const handleNavigate = (path: string) => {
    setCurrentPath(path);
    setSelectedEvent(null); // Clear event selection when navigating away from Home/Event detail
  };

  const handleSelectEvent = (event: CampusEvent) => {
    setSelectedEvent(event);
    setCurrentPath('event-detail');
  };

  const handleBookingSuccess = (bookingId: string) => {
    setCurrentPath('my-tickets');
    setSelectedEvent(null);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-600">
      <Navbar currentPath={currentPath} onNavigate={handleNavigate} />
      
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath === 'event-detail' ? `event-${selectedEvent?.id}` : currentPath}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {currentPath === 'home' && (
              <Home onSelectEvent={handleSelectEvent} />
            )}
            
            {currentPath === 'event-detail' && selectedEvent && (
              <EventPage 
                event={selectedEvent} 
                onBack={() => setCurrentPath('home')} 
                onBookingSuccess={handleBookingSuccess}
              />
            )}
            
            {currentPath === 'my-tickets' && (
              <MyTicketsPage />
            )}
            
            {currentPath === 'profile' && (
              <ProfilePage />
            )}

            {currentPath === 'admin' && (
              <AdminDashboard />
            )}

            {currentPath === 'notifications' && (
               <div className="min-h-screen flex items-center justify-center p-8 bg-white">
                  <div className="text-center">
                     <h2 className="text-4xl font-serif italic font-black uppercase text-slate-900 leading-none">Notifications</h2>
                     <p className="text-slate-300 font-black uppercase tracking-[0.4em] mt-4 text-[10px]">The Feed is currently archived</p>
                  </div>
               </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="bg-slate-900 text-white py-20 px-10 border-t-8 border-indigo-600">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-xs">
            <span className="text-3xl font-serif font-black italic tracking-tighter leading-none uppercase mb-4 block">Campus Beat</span>
            <p className="text-xs font-medium text-slate-400 leading-relaxed font-serif italic mb-6">
              Jurnal digital dan platform reservasi untuk kegiatan kampus paling berpengaruh. Didukung oleh Universitas.
            </p>
            <div className="flex gap-4">
               {['TW', 'IG', 'LI'].map(social => (
                 <span key={social} className="text-[10px] font-black uppercase tracking-widest text-white hover:text-indigo-400 cursor-pointer transition-colors border-b border-white pb-0.5">{social}</span>
               ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-20">
             <div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 font-sans">Archives</h4>
                <ul className="space-y-3 text-sm font-serif italic font-bold">
                   <li className="hover:text-indigo-400 cursor-pointer">Live Events</li>
                   <li className="hover:text-indigo-400 cursor-pointer">Seminar Hall</li>
                   <li className="hover:text-indigo-400 cursor-pointer">Concert Stage</li>
                </ul>
             </div>
             <div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 font-sans">Resources</h4>
                <ul className="space-y-3 text-sm font-serif italic font-bold">
                   <li className="hover:text-indigo-400 cursor-pointer">Help Center</li>
                   <li className="hover:text-indigo-400 cursor-pointer">Legal Metadata</li>
                   <li className="hover:text-indigo-400 cursor-pointer">Privacy Protocol</li>
                </ul>
             </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-white/10 flex justify-between items-center">
           <p className="text-[8px] font-black uppercase tracking-[0.5em] text-slate-500">© 2026 Campus Beat Press. All Rights Reserved.</p>
           <span className="text-[8px] font-black uppercase tracking-[0.5em] text-slate-500">ESTD 2026</span>
        </div>
      </footer>
    </div>
  );
}

