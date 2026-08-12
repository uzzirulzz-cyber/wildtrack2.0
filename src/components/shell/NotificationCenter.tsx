import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCheck, Shield, Laptop, Calendar, Server, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationCenter: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filter, setFilter] = useState<'ALL' | 'SECURITY' | 'DEVICES' | 'ATTENDANCE' | 'SYSTEM'>('ALL');

  const filtered = filter === 'ALL' 
    ? notifications 
    : notifications.filter(n => n.category === filter);

  const unreadCount = notifications.filter(n => !n.read).length;

  const categoryIcons = {
    SECURITY: <Shield className="w-4 h-4 text-[#FF4D5F]" />,
    DEVICES: <Laptop className="w-4 h-4 text-[#3B9CFF]" />,
    ATTENDANCE: <Calendar className="w-4 h-4 text-[#F5B942]" />,
    SYSTEM: <Server className="w-4 h-4 text-[#16C784]" />,
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-[#0B1728] border border-[rgba(90,150,220,0.25)] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-4 bg-[#071322] border-b border-[rgba(90,150,220,0.16)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#3B9CFF]" />
                <h3 className="text-sm font-bold text-[#F8FAFC] uppercase tracking-wide">NOTIFICATIONS</h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1677FF] text-white">
                    {unreadCount}
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs text-[#3B9CFF] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1 p-2 bg-[#06101D] border-b border-[rgba(90,150,220,0.12)] overflow-x-auto text-[11px] font-medium">
              {(['ALL', 'SECURITY', 'DEVICES', 'ATTENDANCE', 'SYSTEM'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    filter === cat
                      ? 'bg-[#1677FF] text-white font-bold'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#101F34]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Notification List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-[rgba(90,150,220,0.1)]">
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#64748B]">
                  No notifications in this category.
                </div>
              ) : (
                filtered.map(notif => (
                  <div
                    key={notif.id}
                    onClick={() => markNotificationRead(notif.id)}
                    className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
                      !notif.read ? 'bg-[#101F34]/60 hover:bg-[#101F34]' : 'hover:bg-[#071322]'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-[#071322] border border-[rgba(90,150,220,0.15)] shrink-0 mt-0.5">
                      {categoryIcons[notif.category]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-[#F8FAFC] truncate">{notif.title}</span>
                        <span className="text-[10px] text-[#64748B] shrink-0 font-mono">{notif.timestamp}</span>
                      </div>
                      <p className="text-xs text-[#94A3B8] leading-relaxed line-clamp-2">{notif.message}</p>
                    </div>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#3B9CFF] shrink-0 mt-1.5" />
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
