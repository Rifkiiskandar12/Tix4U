import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { CampusEvent } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  Users, 
  Calendar as CalendarIcon,
  X,
  Save,
  Clock,
  MapPin,
  Tag,
  DollarSign,
  LayoutDashboard
} from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { useAuthState } from 'react-firebase-hooks/auth';

export const AdminDashboard: React.FC = () => {
  const [user] = useAuthState(auth);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [formData, setFormData] = useState<Partial<CampusEvent>>({
    title: '',
    description: '',
    date: '',
    location: '',
    price: 0,
    category: 'concert',
    image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?w=1200&q=80',
    seatMap: {
      rows: 10,
      cols: 10,
      bookedSeats: []
    }
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'events'), orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      const eventList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CampusEvent[];
      setEvents(eventList);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        const eventRef = doc(db, 'events', editingEvent.id);
        await updateDoc(eventRef, formData);
      } else {
        await addDoc(collection(db, 'events'), {
          ...formData,
          status: 'upcoming'
        });
      }
      setShowModal(false);
      setEditingEvent(null);
      resetForm();
      fetchEvents();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'events');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this event? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'events', id));
      fetchEvents();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      date: '',
      location: '',
      price: 0,
      category: 'concert',
      image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?w=1200&q=80',
      seatMap: {
        rows: 10,
        cols: 10,
        bookedSeats: []
      }
    });
  };

  const openEdit = (event: CampusEvent) => {
    setEditingEvent(event);
    setFormData(event);
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-white pb-24 px-10 pt-24 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-10 border-b-2 border-slate-900 pb-12 mb-12">
            <div className="max-w-xl">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 block mb-2">Editor-In-Chief Portal • Command Center</span>
              <h1 className="text-6xl md:text-8xl font-serif italic font-black leading-none tracking-tighter uppercase text-slate-900">
                Dashboard <br/> Intelligence
              </h1>
            </div>
            <button 
              onClick={() => {
                resetForm();
                setEditingEvent(null);
                setShowModal(true);
              }}
              className="bg-slate-900 text-white px-8 py-4 font-black uppercase text-xs tracking-widest flex items-center gap-3 hover:bg-indigo-600 transition-all shadow-[6px_6px_0px_0px_rgba(79,70,229,1)] hover:shadow-none active:translate-x-1 active:translate-y-1"
            >
              <Plus className="w-5 h-5" /> Curate New Event
            </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-x-2 border-slate-900 mb-12">
           <div className="p-10 border-r-2 border-slate-900 border-b-2 md:border-b-0 space-y-4">
              <div className="flex items-center gap-3 opacity-40">
                <LayoutDashboard className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Live Archives</span>
              </div>
              <p className="text-6xl font-serif italic font-black">{events.length}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-tight">Total events currently listed in the directory</p>
           </div>
           <div className="p-10 border-r-2 border-slate-900 border-b-2 md:border-b-0 space-y-4">
              <div className="flex items-center gap-3 opacity-40">
                <Users className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Active Audience</span>
              </div>
              <p className="text-6xl font-serif italic font-black">1.2k</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-tight">Unique visitors in the last 24-hour cycle</p>
           </div>
           <div className="p-10 space-y-4 border-b-2 md:border-b-0">
              <div className="flex items-center gap-3 opacity-40">
                <TrendingUp className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Revenue Alpha</span>
              </div>
              <p className="text-6xl font-serif italic font-black">42M</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-tight">Gross algorithmic value generated this term</p>
           </div>
        </div>

        {/* Events Table/List */}
        <div className="border-x-2 border-b-2 border-slate-900">
           {loading ? (
             <div className="p-20 text-center animate-pulse">
                <p className="text-slate-300 font-serif italic text-3xl">Synchronizing Archives...</p>
             </div>
           ) : (
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50 border-b-2 border-slate-900">
                      <tr>
                         <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Entry Detail</th>
                         <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Schedule</th>
                         <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Venue</th>
                         <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Admission</th>
                         <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody>
                      {events.map((event) => (
                        <tr key={event.id} className="border-b border-slate-200 hover:bg-slate-50 transition-colors group">
                           <td className="p-6">
                              <div className="flex items-center gap-4">
                                 <div className="w-16 h-16 border border-slate-900 overflow-hidden flex-shrink-0">
                                    <img src={event.image} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                                 </div>
                                 <div>
                                    <p className="text-lg font-serif italic font-black uppercase tracking-tight text-slate-900 line-clamp-1">{event.title}</p>
                                    <span className="text-[8px] font-black uppercase tracking-widest text-indigo-600">{event.category}</span>
                                 </div>
                              </div>
                           </td>
                           <td className="p-6">
                              <div className="flex items-center gap-2 text-xs font-bold uppercase opacity-60">
                                 <Clock className="w-3 h-3" />
                                 <span>{formatDate(event.date)}</span>
                              </div>
                           </td>
                           <td className="p-6">
                              <div className="flex items-center gap-2 text-xs font-bold uppercase opacity-60">
                                 <MapPin className="w-3 h-3" />
                                 <span className="line-clamp-1">{event.location}</span>
                              </div>
                           </td>
                           <td className="p-6">
                              <p className="text-lg font-serif italic font-black">
                                 {event.price === 0 ? 'Comp' : formatCurrency(event.price)}
                              </p>
                           </td>
                           <td className="p-6 text-right">
                              <div className="flex items-center justify-end gap-4">
                                 <button 
                                    onClick={() => openEdit(event)}
                                    className="p-2 hover:bg-indigo-600 hover:text-white transition-all border border-slate-200"
                                    title="Edit Entry"
                                 >
                                    <Edit3 className="w-4 h-4" />
                                 </button>
                                 <button 
                                    onClick={() => handleDelete(event.id)}
                                    className="p-2 hover:bg-rose-600 hover:text-white transition-all border border-slate-200"
                                    title="Purge Entry"
                                 >
                                    <Trash2 className="w-4 h-4" />
                                 </button>
                              </div>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
           )}
        </div>
      </div>

      {/* Modal Form */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowModal(false)}
               className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="relative bg-white w-full max-w-4xl border-2 border-slate-900 shadow-[20px_20px_0px_0px_rgba(15,23,42,1)] max-h-[90vh] overflow-y-auto"
            >
               <div className="bg-slate-900 p-8 text-white flex justify-between items-center sticky top-0 z-10">
                  <div>
                    <h2 className="text-3xl font-serif italic font-black uppercase tracking-tight">Archival Editor</h2>
                    <p className="text-indigo-300 font-bold uppercase tracking-widest text-[10px]">
                      {editingEvent ? `Modifying Entry: ${editingEvent.id}` : 'Drafting New Entry'}
                    </p>
                  </div>
                  <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <X className="w-6 h-6" />
                  </button>
               </div>

               <form onSubmit={handleSubmit} className="p-10 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                     <div className="space-y-6">
                        <div>
                           <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Editorial Title</label>
                           <input 
                              required
                              type="text" 
                              className="w-full bg-slate-50 border-2 border-slate-900 p-4 font-serif italic text-xl focus:ring-0 focus:border-indigo-600 transition-colors"
                              placeholder="e.g. SUMMER SYMPHONY"
                              value={formData.title}
                              onChange={e => setFormData({...formData, title: e.target.value})}
                           />
                        </div>
                        <div>
                           <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Narrative Description</label>
                           <textarea 
                              required
                              className="w-full bg-slate-50 border-2 border-slate-900 p-4 font-serif italic text-lg focus:ring-0 focus:border-indigo-600 transition-colors h-32"
                              placeholder="The core story of the event..."
                              value={formData.description}
                              onChange={e => setFormData({...formData, description: e.target.value})}
                           />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Archive Date</label>
                              <input 
                                 required
                                 type="datetime-local" 
                                 className="w-full bg-slate-50 border-2 border-slate-900 p-4 text-xs font-bold focus:ring-0 focus:border-indigo-600 transition-colors"
                                 value={formData.date?.replace(' ', 'T')}
                                 onChange={e => setFormData({...formData, date: e.target.value.replace('T', ' ')})}
                              />
                           </div>
                           <div>
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Venue Location</label>
                              <input 
                                 required
                                 type="text" 
                                 className="w-full bg-slate-50 border-2 border-slate-900 p-4 text-xs font-bold focus:ring-0 focus:border-indigo-600 transition-colors"
                                 placeholder="Auditorium Main Hall"
                                 value={formData.location}
                                 onChange={e => setFormData({...formData, location: e.target.value})}
                              />
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6">
                        <div>
                           <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Visual Asset URL</label>
                           <input 
                              required
                              type="url" 
                              className="w-full bg-slate-50 border-2 border-slate-900 p-4 text-xs font-bold focus:ring-0 focus:border-indigo-600 transition-colors"
                              placeholder="https://images.unsplash.com/..."
                              value={formData.image}
                              onChange={e => setFormData({...formData, image: e.target.value})}
                           />
                           <div className="mt-4 aspect-video border-2 border-slate-900 overflow-hidden bg-slate-100">
                              <img src={formData.image} alt="Preview" className="w-full h-full object-cover grayscale" />
                           </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Classification</label>
                              <select 
                                 className="w-full bg-slate-50 border-2 border-slate-900 p-4 text-xs font-black uppercase tracking-widest focus:ring-0 focus:border-indigo-600 transition-colors"
                                 value={formData.category}
                                 onChange={e => setFormData({...formData, category: e.target.value as any})}
                              >
                                 <option value="concert">Concert</option>
                                 <option value="seminar">Seminar</option>
                                 <option value="workshop">Workshop</option>
                                 <option value="other">Other</option>
                              </select>
                           </div>
                           <div>
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Entry Fee (IDR)</label>
                              <input 
                                 required
                                 type="number" 
                                 className="w-full bg-slate-50 border-2 border-slate-900 p-4 font-serif italic text-xl font-black focus:ring-0 focus:border-indigo-600 transition-colors"
                                 value={formData.price}
                                 onChange={e => setFormData({...formData, price: parseInt(e.target.value) || 0})}
                              />
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="pt-10 border-t-2 border-slate-900 flex justify-end gap-6">
                     <button 
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="px-8 py-4 border-2 border-slate-900 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                     >
                        Discard Changes
                     </button>
                     <button 
                        type="submit"
                        className="px-10 py-4 bg-slate-900 text-white text-xs font-black uppercase tracking-widest flex items-center gap-3 shadow-[6px_6px_0px_0px_rgba(79,70,229,1)] hover:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                     >
                        <Save className="w-4 h-4" /> Finalize & Archive
                     </button>
                  </div>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
