import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { Booking } from '../types';
import { useAuthState } from 'react-firebase-hooks/auth';
import { formatDate, formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Ticket, 
  Calendar, 
  MapPin, 
  Download, 
  QrCode, 
  History, 
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';

export const MyTicketsPage: React.FC = () => {
  const [user] = useAuthState(auth);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, `users/${user.uid}/bookings`), 
          orderBy('bookingDate', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const bookingsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
        setBookings(bookingsData);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'user_bookings');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  const handleDownloadTicket = (booking: Booking) => {
    // Simulated ticket download
    const content = `
      CAMPUS TIX - E-TICKET
      ---------------------
      Acara: ${booking.eventTitle}
      Tanggal: ${formatDate(booking.eventDate || '')}
      Kode Tiket: ${booking.ticketCode}
      Kursi: ${booking.seats.join(', ')}
      Pemesan: ${user?.displayName}
      Status: ${booking.paymentStatus.toUpperCase()}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Ticket-${booking.ticketCode}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="text-center p-12 bg-white rounded-[3rem] shadow-xl border border-gray-100 max-w-md w-full">
         <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Ticket className="w-10 h-10" />
         </div>
         <h2 className="text-2xl font-black text-gray-900 mb-4 uppercase tracking-tight">Silakan Masuk</h2>
         <p className="text-gray-500 mb-8 font-medium">Anda harus masuk terlebih dahulu untuk melihat riwayat tiket Anda.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="max-w-7xl mx-auto px-10 pt-24">
         <div className="flex flex-col md:flex-row justify-between items-end gap-10 border-b-2 border-slate-900 pb-12 mb-12">
            <div className="max-w-xl">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 block mb-2">Personal Archives • Volume 01</span>
              <h1 className="text-6xl md:text-8xl font-serif italic font-black leading-none tracking-tighter uppercase text-slate-900">
                Purchased <br/> Entries
              </h1>
            </div>
            <p className="text-sm font-medium italic opacity-60 max-w-xs text-right leading-relaxed font-serif">
              A historical record of your attendance at various campus cultural and educational gatherings.
            </p>
         </div>

         {loading ? (
            <div className="space-y-10">
               {[1,2].map(i => (
                  <div key={i} className="h-40 bg-slate-50 animate-pulse border border-slate-200" />
               ))}
            </div>
         ) : bookings.length > 0 ? (
           <div className="space-y-0 border-x-2 border-slate-900">
             {bookings.map((booking) => (
               <motion.div
                 key={booking.id}
                 initial={{ opacity: 0, x: -20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="group relative p-10 border-b-2 border-slate-900 flex flex-col md:flex-row gap-10 hover:bg-slate-50 transition-colors"
               >
                 <div className="flex-grow">
                    <div className="flex justify-between items-start mb-6">
                       <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Entry ID: {booking.id.slice(0, 8)}</span>
                          <h3 className="text-3xl font-serif italic font-black uppercase tracking-tighter text-slate-900 leading-none mt-2">
                             {booking.eventTitle}
                          </h3>
                       </div>
                       <div className="text-right">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Archived On</span>
                          <p className="text-sm font-serif italic font-bold">{formatDate(booking.bookingDate)}</p>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-8 border-y border-slate-200 py-6">
                       <div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Date</span>
                          <p className="text-xs font-bold uppercase">{formatDate(booking.eventDate || '')}</p>
                       </div>
                       <div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Position</span>
                          <p className="text-xs font-bold uppercase">{booking.seats.join(', ')}</p>
                       </div>
                       <div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Status</span>
                          <span className="inline-flex items-center gap-1.5 text-[8px] font-black uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 mt-1">
                             <QrCode className="w-2.5 h-2.5" /> {booking.paymentStatus.toUpperCase()}
                          </span>
                       </div>
                       <div className="text-right">
                          <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Transaction</span>
                          <p className="text-xs font-bold">{formatCurrency(booking.totalPrice)}</p>
                       </div>
                    </div>

                    <div className="flex items-center gap-6">
                       <button 
                         onClick={() => handleDownloadTicket(booking)}
                         className="flex items-center gap-3 px-6 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-[4px_4px_0px_0px_rgba(79,70,229,1)] hover:shadow-none active:translate-x-1 active:translate-y-1"
                       >
                         <Download className="w-4 h-4" /> Download Token
                       </button>
                       <button 
                         onClick={() => setSelectedBooking(booking)}
                         className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity"
                       >
                         View Details
                       </button>
                    </div>
                 </div>
               </motion.div>
             ))}
           </div>
         ) : (
           <div className="text-center py-40 border-2 border-dashed border-slate-200 rounded-none bg-slate-50">
              <Ticket className="w-16 h-16 text-slate-200 mx-auto mb-6" />
              <p className="text-3xl font-serif italic text-slate-300">Your archive is currently empty.</p>
           </div>
         )}
      </div>

      {/* Booking Detail Modal */}
      <AnimatePresence>
         {selectedBooking && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
               <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedBooking(null)}
                  className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
               />
               <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative bg-white w-full max-w-lg border-2 border-slate-900 rounded-none shadow-[20px_20px_0px_0px_rgba(15,23,42,1)]"
               >
                  <div className="bg-slate-900 p-8 text-white">
                     <h2 className="text-3xl font-serif italic font-black uppercase tracking-tight mb-2">Order Archive</h2>
                     <p className="text-indigo-300/60 font-bold uppercase tracking-widest text-[10px] break-all">TOKEN ID: {selectedBooking.ticketCode}</p>
                  </div>
                  <div className="p-8 space-y-8">
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Event Title</p>
                        <p className="text-3xl font-serif italic font-black text-slate-900 uppercase tracking-tight leading-none">{selectedBooking.eventTitle}</p>
                     </div>
                     <div className="grid grid-cols-2 gap-8 border-y-2 border-slate-900 border-dashed py-6">
                        <div>
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Schedule</p>
                           <p className="text-sm font-bold text-slate-800">{formatDate(selectedBooking.eventDate || '')}</p>
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                           <p className="text-sm font-black text-emerald-600 uppercase">Verifired</p>
                        </div>
                     </div>
                     <div className="p-6 bg-slate-50 border border-slate-200 flex items-center justify-between">
                        <div>
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Allocated Seats</p>
                           <div className="flex flex-wrap gap-2">
                              {selectedBooking.seats.map(s => (
                                 <span key={s} className="px-2 py-0.5 bg-slate-900 text-white text-[10px] font-bold tracking-widest">{s}</span>
                              ))}
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Fee</p>
                           <p className="text-2xl font-serif italic font-black text-slate-900">{formatCurrency(selectedBooking.totalPrice)}</p>
                        </div>
                     </div>
                     <div className="pt-4">
                        <button 
                           onClick={() => setSelectedBooking(null)}
                           className="w-full py-4 bg-slate-900 text-white font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all"
                        >
                           Exit Archive
                        </button>
                     </div>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  );
};
