import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { CampusEvent } from '../types';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { motion } from 'motion/react';

interface EventCardProps {
  event: CampusEvent;
  onClick: (event: CampusEvent) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onClick }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white rounded-none border-t border-slate-900 transition-all cursor-pointer flex flex-col h-full hover:bg-slate-50"
      onClick={() => onClick(event)}
    >
      <div className="relative aspect-[16/10] overflow-hidden border-x border-slate-900">
        <img 
          src={event.image} 
          alt={event.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-white border border-slate-900 text-[8px] font-black uppercase tracking-[0.2em]">
            {event.category}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-grow border-x border-b border-slate-900">
        <h3 className="text-2xl font-serif italic font-black text-slate-900 leading-[0.9] tracking-tighter mb-4 uppercase group-hover:text-indigo-600 transition-colors line-clamp-2">
          {event.title}
        </h3>
        
        <div className="space-y-2 mt-auto">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
             <Calendar className="w-3 h-3" />
             <span>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
             <MapPin className="w-3 h-3" />
             <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Entry Fee</span>
            <span className="text-2xl font-serif italic font-black text-slate-900">
              {event.price === 0 ? 'Complimentary' : formatCurrency(event.price)}
            </span>
          </div>
          <button className="bg-slate-900 text-white w-8 h-8 flex items-center justify-center hover:bg-indigo-600 transition-colors">
             <Ticket className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

import { Ticket } from 'lucide-react';
