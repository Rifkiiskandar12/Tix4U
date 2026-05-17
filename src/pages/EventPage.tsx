import React, { useState } from 'react';
import { CampusEvent, Booking } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, updateDoc, arrayUnion, addDoc, collection, getDoc } from 'firebase/firestore';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { SeatSelector } from '../components/SeatSelector';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Ticket, 
  MapPin, 
  Calendar, 
  Info, 
  ShieldCheck, 
  CreditCard,
  CheckCircle2
} from 'lucide-react';
import { useAuthState } from 'react-firebase-hooks/auth';

interface EventPageProps {
  event: CampusEvent;
  onBack: () => void;
  onBookingSuccess: (bookingId: string) => void;
}

export const EventPage: React.FC<EventPageProps> = ({ event, onBack, onBookingSuccess }) => {
  const [user] = useAuthState(auth);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [isBooking, setIsBooking] = useState(false);
  const [step, setStep] = useState<'details' | 'seats' | 'payment'>('details');

  const handleToggleSeat = (seatId: string) => {
    setSelectedSeats(prev => 
      prev.includes(seatId) 
        ? prev.filter(s => s !== seatId) 
        : prev.length < 5 ? [...prev, seatId] : prev
    );
  };

  const handleBooking = async () => {
    if (!user) {
      alert("Silakan login terlebih dahulu untuk memesan tiket.");
      return;
    }

    setIsBooking(true);
    try {
      const bookingData: Partial<Booking> = {
        eventId: event.id,
        userId: user.uid,
        seats: selectedSeats,
        totalPrice: selectedSeats.length * event.price,
        paymentStatus: 'paid', // Instant success for demo
        bookingDate: new Date().toISOString(),
        ticketCode: `TIX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        eventTitle: event.title,
        eventDate: event.date
      };

      // 1. Create booking record
      const bookingRef = await addDoc(collection(db, 'bookings'), bookingData);
      
      // 2. Add to user's private bookings collection for history
      await addDoc(collection(db, `users/${user.uid}/bookings`), {
        ...bookingData,
        id: bookingRef.id
      });

      // 3. Update event's booked seats
      const eventRef = doc(db, 'events', event.id);
      await updateDoc(eventRef, {
        "seatMap.bookedSeats": arrayUnion(...selectedSeats)
      });

      // 4. Send notification (simulated)
      await addDoc(collection(db, 'notifications'), {
        userId: user.uid,
        title: "Pemesanan Berhasil!",
        message: `Tiket untuk ${event.title} telah berhasil dipesan. Silakan cek riwayat tiket Anda.`,
        read: false,
        type: 'booking_success',
        createdAt: new Date().toISOString()
      });

      onBookingSuccess(bookingRef.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'bookings');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="max-w-7xl mx-auto border-x-2 border-slate-900 border-b-2 overflow-hidden">
        <div className="grid grid-cols-12">
          {/* Left Side: Image and info */}
          <div className="col-span-12 lg:col-span-8 border-r-2 border-slate-900">
             <div className="relative aspect-[21/9] border-b-2 border-slate-900 overflow-hidden">
                <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                <button 
                  onClick={onBack}
                  className="absolute top-6 left-6 p-4 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-none transition-all active:translate-x-1 active:translate-y-1"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
             </div>

             <div className="p-10">
                <div className="flex flex-col mb-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 mb-2">Exclusive Entry • {event.category}</span>
                  <h1 className="text-6xl md:text-8xl font-serif italic font-black leading-[0.85] tracking-tighter uppercase text-slate-900 mb-10">
                    {event.title}
                  </h1>
                </div>

                <div className="grid grid-cols-2 gap-10 py-10 border-y-2 border-slate-900 border-dashed mb-10">
                   <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Schedule</span>
                      <p className="text-2xl font-serif italic font-black">{formatDate(event.date)}</p>
                   </div>
                   <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Venue</span>
                      <p className="text-2xl font-serif italic font-black">{event.location}</p>
                   </div>
                </div>

                <div className="prose prose-slate max-w-none mb-12">
                   <h3 className="text-xs font-black uppercase tracking-widest mb-4">The Narrative</h3>
                   <p className="text-lg font-medium leading-relaxed opacity-70 italic font-serif">
                     {event.description}
                   </p>
                </div>

                {/* Step Content */}
                <AnimatePresence mode="wait">
                  {step === 'seats' && (
                    <motion.div
                      key="seats"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="pt-10 border-t-2 border-slate-900"
                    >
                      <h3 className="text-xs font-black uppercase tracking-widest mb-10">Seat Allocation</h3>
                      <div className="bg-slate-50 p-10 border-2 border-slate-900 rounded-none relative">
                        <SeatSelector 
                          rows={event.seatMap.rows} 
                          cols={event.seatMap.cols} 
                          bookedSeats={event.seatMap.bookedSeats}
                          selectedSeats={selectedSeats}
                          onToggleSeat={handleToggleSeat}
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 'payment' && (
                    <motion.div
                      key="payment"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="pt-10 border-t-2 border-slate-900"
                    >
                      <h3 className="text-xs font-black uppercase tracking-widest mb-10">Secure Checkout</h3>
                      <div className="bg-slate-900 text-white p-10 space-y-8">
                         <div className="flex justify-between items-center border-b border-white/20 pb-8">
                            <div>
                               <p className="text-[10px] uppercase tracking-widest opacity-60">Verified Order</p>
                               <p className="text-3xl font-serif italic">Instant Confirmation</p>
                            </div>
                            <CreditCard className="w-10 h-10 opacity-20" />
                         </div>
                         <p className="text-sm font-medium leading-relaxed opacity-60 max-w-md italic">
                            Semua transaksi kartu kredit mahasiswa Universitas dikelola melalui gateway pembayaran terenkripsi Campus Beat. Tiket akan diterbitkan seketika setelah otorisasi.
                         </p>
                         <div className="flex items-center gap-4 py-4 px-6 bg-white/5 border border-white/10">
                            <ShieldCheck className="text-emerald-400 w-5 h-5" />
                            <span className="text-[10px] uppercase font-bold tracking-widest">RSA 2048-Bit Encryption Active</span>
                         </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
             </div>
          </div>

          {/* Right Side: Sticky Checkout */}
          <div className="col-span-12 lg:col-span-4 bg-slate-50 flex flex-col h-full">
             <div className="sticky top-20 p-10 flex flex-col h-full">
                <div className="border-b-2 border-slate-900 pb-6 mb-10">
                  <h3 className="text-xs font-black uppercase tracking-widest mb-6">Reservation Summary</h3>
                  <div className="space-y-4">
                     <div className="flex justify-between items-center">
                        <span className="text-xs uppercase font-bold opacity-40">Single Entry</span>
                        <span className="text-lg font-serif italic">{formatCurrency(event.price)}</span>
                     </div>
                     <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                        <span className="text-xs uppercase font-bold opacity-40">Quantity</span>
                        <span className="text-lg font-serif italic text-indigo-600">x {selectedSeats.length}</span>
                     </div>
                     {selectedSeats.length > 0 && (
                        <div className="flex flex-wrap gap-2 py-4">
                           {selectedSeats.map(s => (
                              <span key={s} className="px-3 py-1 bg-white border border-slate-900 text-[10px] font-black">{s}</span>
                           ))}
                        </div>
                     )}
                     <div className="flex justify-between items-end pt-4">
                        <span className="text-[10px] uppercase font-black opacity-40">Total Amount</span>
                        <span className="text-4xl font-serif italic font-black leading-none">{formatCurrency(selectedSeats.length * event.price)}</span>
                     </div>
                  </div>
                </div>

                <div className="space-y-4 mt-auto lg:mt-0">
                  {step === 'details' && (
                    <button 
                      onClick={() => setStep('seats')}
                      className="w-full py-6 bg-slate-900 text-white font-black uppercase text-xs tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-[6px_6px_0px_0px_rgba(79,70,229,1)] hover:shadow-none active:translate-x-1 active:translate-y-1"
                    >
                      Allocate My Seats
                    </button>
                  )}

                  {step === 'seats' && (
                    <>
                      <button 
                        onClick={() => setStep('payment')}
                        disabled={selectedSeats.length === 0}
                        className={cn(
                          "w-full py-6 font-black uppercase text-xs tracking-[0.2em] transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none active:translate-x-1 active:translate-y-1",
                          selectedSeats.length > 0 
                            ? "bg-slate-900 text-white" 
                            : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                        )}
                      >
                        Proceed to Archive
                      </button>
                      <button 
                        onClick={() => setStep('details')}
                        className="text-[10px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-[0.2em] w-full text-center"
                      >
                        Cancel Reservation
                      </button>
                    </>
                  )}

                  {step === 'payment' && (
                    <>
                      <button 
                        onClick={handleBooking}
                        disabled={isBooking}
                        className="w-full py-6 bg-indigo-600 text-white font-black uppercase text-xs tracking-[0.2em] hover:bg-slate-900 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none active:translate-x-1 active:translate-y-1 disabled:bg-slate-400"
                      >
                        {isBooking ? 'Encoding...' : 'Finalize Purchase'}
                      </button>
                      <button 
                        onClick={() => setStep('seats')}
                        className="text-[10px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-[0.2em] w-full text-center"
                      >
                        Review Seat Data
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-12 p-6 bg-slate-100 border border-slate-200">
                   <div className="flex items-center gap-3 mb-4">
                      <Ticket className="w-5 h-5 opacity-40" />
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Entry Protocols</span>
                   </div>
                   <ul className="space-y-2 text-[10px] font-bold opacity-40 uppercase tracking-tight leading-relaxed">
                      <li>• E-Ticket generated instantly.</li>
                      <li>• Strictly no refunds on gala events.</li>
                      <li>• Maximum 5 entries per student.</li>
                   </ul>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
