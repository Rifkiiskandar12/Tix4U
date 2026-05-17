import React from 'react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Square, CheckSquare } from 'lucide-react';

interface SeatSelectorProps {
  rows: number;
  cols: number;
  bookedSeats: string[];
  selectedSeats: string[];
  onToggleSeat: (seatId: string) => void;
}

export const SeatSelector: React.FC<SeatSelectorProps> = ({ 
  rows, 
  cols, 
  bookedSeats, 
  selectedSeats, 
  onToggleSeat 
}) => {
  const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  return (
    <div className="w-full flex flex-col items-center">
      {/* Screen/Stage Area */}
      <div className="w-full max-w-lg h-4 bg-slate-900 rounded-full mb-12 flex items-center justify-center relative">
         <span className="text-[8px] text-white uppercase tracking-[0.5em] font-bold">STAGE FRONT</span>
      </div>

      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: rows }).map((_, r) => (
          <React.Fragment key={r}>
            {Array.from({ length: cols }).map((_, c) => {
              const seatId = `${rowLabels[r]}${c + 1}`;
              const isBooked = bookedSeats.includes(seatId);
              const isSelected = selectedSeats.includes(seatId);

              return (
                <motion.button
                  key={seatId}
                  whileHover={!isBooked ? { scale: 1.05 } : {}}
                  whileTap={!isBooked ? { scale: 0.95 } : {}}
                  onClick={() => !isBooked && onToggleSeat(seatId)}
                  className={cn(
                    "w-8 h-8 sm:w-10 sm:h-10 rounded-sm flex items-center justify-center text-[8px] sm:text-[10px] font-bold transition-all border",
                    isBooked 
                      ? "bg-slate-50 border-slate-100 opacity-20 cursor-not-allowed" 
                      : isSelected
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100"
                        : "bg-slate-300 border-slate-400 text-slate-700 hover:border-slate-900"
                  )}
                  title={isBooked ? 'Occupied' : `Seat ${seatId}`}
                >
                  {seatId}
                </motion.button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-16 flex flex-wrap justify-center gap-10 p-6 border-2 border-slate-900 rounded-xl bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-slate-300 border border-slate-400"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Available</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-indigo-600"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Selected</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-slate-300 opacity-20"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Occupied</span>
        </div>
      </div>
    </div>
  );
};

import { X } from 'lucide-react';
