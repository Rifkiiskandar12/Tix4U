import React from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, signOut } from '../lib/firebase';
import { motion } from 'motion/react';
import { 
  User, 
  Mail, 
  Calendar, 
  Shield, 
  LogOut, 
  Settings, 
  Bell,
  Fingerprint,
  ChevronRight
} from 'lucide-react';
import { formatDate } from '../lib/utils';

export const ProfilePage: React.FC = () => {
  const [user] = useAuthState(auth);

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
       <div className="animate-pulse flex flex-col items-center">
          <div className="w-20 h-20 bg-gray-200 rounded-full mb-4"></div>
          <div className="w-32 h-4 bg-gray-200 rounded"></div>
       </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="max-w-4xl mx-auto px-10 pt-24">
         <div className="flex flex-col md:flex-row items-end gap-10 border-b-2 border-slate-900 pb-12 mb-12">
            <div className="w-40 h-40 border-2 border-slate-900 grayscale hover:grayscale-0 transition-all duration-700 overflow-hidden bg-slate-100">
               <img 
                 src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                 alt="Profile" 
                 className="w-full h-full object-cover"
               />
            </div>
            <div className="flex-grow">
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 block mb-2">Member Profiles • Archival Data</span>
               <h1 className="text-6xl font-serif italic font-black leading-none tracking-tighter uppercase text-slate-900 mb-2">
                 {user.displayName}
               </h1>
               <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-slate-900 text-white text-[8px] font-black uppercase tracking-widest">Active Participant</span>
                  <p className="text-xs font-bold text-slate-400 font-serif italic">{user.email}</p>
               </div>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-x-2 border-b-2 border-slate-900 p-10">
            <div className="space-y-8">
               <div className="border-b border-slate-200 pb-8">
                  <h3 className="text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                    <User className="w-4 h-4 text-indigo-600" /> Identity Information
                  </h3>
                  <div className="space-y-6">
                     <div>
                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Full Name</span>
                        <p className="text-xl font-serif italic font-black text-slate-900 mt-1">{user.displayName}</p>
                     </div>
                     <div>
                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Electronic Mail</span>
                        <p className="text-sm font-bold text-slate-600 mt-1">{user.email}</p>
                     </div>
                     <div>
                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Access Tier</span>
                        <p className="text-xs font-black uppercase mt-1">Student / General Admission</p>
                     </div>
                  </div>
               </div>

               <div>
                  <h3 className="text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-indigo-600" /> Preferences
                  </h3>
                  <div className="space-y-4">
                     <button className="w-full py-4 border border-slate-200 text-[10px] font-black uppercase tracking-widest hover:border-slate-900 transition-colors text-left px-6 relative group">
                        Update Archival Image
                        <ChevronRight className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all" />
                     </button>
                     <button className="w-full py-4 border border-slate-200 text-[10px] font-black uppercase tracking-widest hover:border-slate-900 transition-colors text-left px-6 relative group">
                        Notification Protocols
                        <ChevronRight className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all" />
                     </button>
                  </div>
               </div>
            </div>

            <div className="bg-slate-50 p-10 border-2 border-slate-900 rounded-none h-fit">
               <h3 className="text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                 <Fingerprint className="w-4 h-4 text-emerald-600" /> Security & Session
               </h3>
               <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase mb-8 italic">
                  Sesi login Anda dilindungi oleh otentikasi Google. Kami tidak menyimpan kata sandi Anda di server lokal kami.
               </p>
               <div className="space-y-4">
                  <div className="p-4 bg-white border border-slate-200 flex justify-between items-center">
                     <span className="text-[8px] font-black uppercase tracking-widest">Member Since</span>
                     <span className="text-xs font-serif italic font-bold">May 2026</span>
                  </div>
                  <button 
                  onClick={() => signOut()}
                  className="w-full py-4 bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-none active:translate-x-1 active:translate-y-1"
                  >
                     Terminate Session
                  </button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
