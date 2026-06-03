'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import QRCode from 'react-qr-code';
import { Download, Copy, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { nanoid } from 'nanoid';

interface QRTicketProps {
  booking?: {
    id: string;
    type: string;
    destination: string;
    date: string;
    name: string;
  };
}

export function QRTicket({ booking }: QRTicketProps) {
  const [ticketCode] = useState(() => `VX-${nanoid(8).toUpperCase()}`);

  const ticketData = booking || {
    id: ticketCode,
    type: 'Digital Passport',
    destination: 'Global Explorer',
    date: new Date().toLocaleDateString(),
    name: 'THE JOURNEY Traveler',
  };

  const qrValue = JSON.stringify({
    code: ticketCode,
    platform: 'THE JOURNEY',
    ...ticketData,
    issued: new Date().toISOString(),
  });

  const copyCode = () => {
    navigator.clipboard.writeText(ticketCode);
    toast.success('Ticket code copied!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass border border-cyan-500/20 rounded-2xl overflow-hidden max-w-sm"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-400/20 to-violet-500/20 p-4 border-b border-white/5">
        <div className="flex items-center gap-2 mb-1">
          <Ticket className="w-5 h-5 text-cyan-400" />
          <span className="display-font text-white font-bold text-sm">THE JOURNEY DIGITAL TICKET</span>
        </div>
        <div className="text-white/40 text-xs">{ticketData.type}</div>
      </div>

      {/* QR Code */}
      <div className="p-6 flex justify-center bg-white/5">
        <div className="p-3 bg-white rounded-xl">
          <QRCode value={qrValue} size={140} />
        </div>
      </div>

      {/* Info */}
      <div className="p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-white/40">Destination</span>
          <span className="text-white font-semibold">{ticketData.destination}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/40">Date</span>
          <span className="text-white">{ticketData.date}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/40">Traveler</span>
          <span className="text-white">{ticketData.name}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/40">Code</span>
          <button onClick={copyCode} className="text-cyan-400 font-bold display-font flex items-center gap-1 hover:text-cyan-300">
            {ticketCode} <Copy className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4">
        <div className="flex gap-2">
          <button
            onClick={copyCode}
            className="flex-1 py-2 glass border border-white/10 rounded-xl text-xs text-white/60 hover:text-white transition-all flex items-center justify-center gap-1"
          >
            <Copy className="w-3 h-3" /> Copy Code
          </button>
          <button
            onClick={() => toast.success('Ticket downloaded!')}
            className="flex-1 py-2 bg-gradient-to-r from-cyan-400 to-violet-600 text-black text-xs font-bold display-font rounded-xl flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" /> Download
          </button>
        </div>
      </div>
    </motion.div>
  );
}
