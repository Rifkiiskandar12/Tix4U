import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, getDocs, orderBy, limit, addDoc, updateDoc, doc, arrayUnion } from 'firebase/firestore';
import { CampusEvent, Booking } from '../types';
import { EventCard } from '../components/EventCard';
import { motion } from 'motion/react';
import { Search, Filter, Sparkles, Navigation } from 'lucide-react';
import { useAuthState } from 'react-firebase-hooks/auth';

interface HomeProps {
  onSelectEvent: (event: CampusEvent) => void;
}

export const Home: React.FC<HomeProps> = ({ onSelectEvent }) => {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [user] = useAuthState(auth);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, 'events'), orderBy('date', 'asc'));
        const querySnapshot = await getDocs(q);
        const eventsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CampusEvent));
        
        if (eventsData.length === 0) {
          // Add some initial mock data if collection is empty
          console.log("Seeding initial events...");
          const mockEvents = [
            {
              title: "Campus Night Concert 2026",
              description: "Konser tahunan terbesar di kampus dengan penampilan spesial dari artis nasional.",
              category: "concert",
              date: "2026-06-20T19:00:00Z",
              location: "Auditorium Lantai 4",
              price: 75000,
              image: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80&w=1074",
              totalSeats: 100,
              seatMap: { rows: 10, cols: 10, bookedSeats: [] },
              status: "upcoming",
              organizer: "BEM Universitas"
            },
            {
              title: "Seminar Teknologi: Masa Depan AI",
              description: "Mengupas tuntas perkembangan kecerdasan buatan di era industri 5.0.",
              category: "seminar",
              date: "2026-05-25T09:00:00Z",
              location: "Ruang Seminar Utama",
              price: 25000,
              image: "https://images.unsplash.com/photo-1591115765373-520b7a61726a?auto=format&fit=crop&q=80&w=1170",
              totalSeats: 50,
              seatMap: { rows: 5, cols: 10, bookedSeats: [] },
              status: "upcoming",
              organizer: "Himpunan Teknik Informatika"
            },
            {
              title: "Workshop Desain UI/UX",
              description: "Belajar membuat antarmuka yang menarik dan fungsional bersama praktisi industri.",
              category: "workshop",
              date: "2026-05-28T13:00:00Z",
              location: "Laboratorium Multimedia",
              price: 50000,
              image: "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?auto=format&fit=crop&q=80&w=1170",
              totalSeats: 30,
              seatMap: { rows: 3, cols: 10, bookedSeats: [] },
              status: "upcoming",
              organizer: "UKM Desain"
            }
          ];

          for (const ev of mockEvents) {
            await addDoc(collection(db, 'events'), ev);
          }
          fetchEvents(); // Retry fetch after seeding
          return;
        }

        setEvents(eventsData);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'events');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter(ev => {
    const matchesSearch = ev.title.toLowerCase().includes(search.toLowerCase()) || 
                          ev.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || ev.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen pb-24">
      {/* Hero Section */}
      <div className="pt-24 pb-12 px-10 border-b-2 border-slate-900">
         <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-end gap-10">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-6"
              >
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 block mb-2">Issue No. 01 • Summer 2026</span>
                <div className="h-1 w-20 bg-slate-900"></div>
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-7xl md:text-9xl font-serif italic font-black leading-[0.85] tracking-tighter uppercase text-slate-900"
              >
                Cultural <br/> Resonance
              </motion.h1>
            </div>
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:text-right max-w-xs"
            >
              <p className="text-sm font-medium leading-relaxed text-slate-600 mb-6 italic">
                Platform kurasi acara kampus untuk mahasiswa yang mendambakan pengalaman berkualitas.
              </p>
              <div className="inline-flex gap-4 items-center">
                 <div className="text-left leading-none">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Total Live</span>
                    <p className="text-2xl font-serif italic font-black">{events.length}</p>
                 </div>
                 <div className="h-8 w-px bg-slate-200"></div>
                 <div className="text-left leading-none">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Categories</span>
                    <p className="text-2xl font-serif italic font-black">4</p>
                 </div>
              </div>
            </motion.div>
         </div>
      </div>

      <div className="max-w-7xl mx-auto px-10">
        <div className="flex flex-col md:flex-row border-x-2 border-slate-900">
          <div className="flex-grow p-6 border-b md:border-b-0 md:border-r border-slate-900 flex items-center gap-4">
            <Search className="text-slate-400 w-5 h-5 flex-shrink-0" />
            <input 
              type="text" 
              placeholder="Search through the archives..." 
              className="w-full bg-transparent border-none focus:ring-0 font-serif italic text-xl placeholder:text-slate-300"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap">
            {['all', 'concert', 'seminar', 'workshop'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "px-8 py-6 text-[10px] font-black uppercase tracking-widest transition-all border-b md:border-b-0 border-slate-900 last:border-r-0 md:border-r border-slate-900",
                  category === cat 
                    ? "bg-slate-900 text-white" 
                    : "bg-white text-slate-400 hover:bg-slate-50"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="border-x-2 border-b-2 border-slate-900">
          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {[1,2,3].map(i => (
                  <div key={i} className="aspect-square bg-slate-50 border-r border-b border-slate-200 animate-pulse" />
                ))}
             </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event) => (
                <div key={event.id} className="border-r border-b border-slate-200 last:border-r-0">
                   <EventCard 
                    event={event} 
                    onClick={onSelectEvent} 
                   />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-40">
               <p className="text-slate-300 font-serif italic text-4xl">No entries found in this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import { cn } from '../lib/utils';
