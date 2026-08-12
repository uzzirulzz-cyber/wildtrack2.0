import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LucideIcon, Search, X, AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

/* ==========================================================================
   WTPanel - Standard Enterprise Container
   ========================================================================== */
interface WTPanelProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  glow?: boolean;
  id?: string;
}

export const WTPanel: React.FC<WTPanelProps> = ({ 
  children, 
  className = '', 
  elevated = false, 
  glow = false,
  id 
}) => {
  return (
    <div
      id={id}
      className={`
        rounded-[14px] border transition-all duration-200 overflow-hidden
        ${elevated ? 'bg-[#101F34] border-[rgba(90,150,220,0.22)]' : 'bg-[#0B1728] border-[rgba(90,150,220,0.16)]'}
        ${glow ? 'shadow-[0_0_20px_-4px_rgba(22,119,255,0.25)]' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

/* ==========================================================================
   WTMetricCard - Premium KPI Metric Display
   ========================================================================== */
interface WTMetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendPositive?: boolean;
  description?: string;
  iconColor?: string;
  glow?: boolean;
  onClick?: () => void;
  id?: string;
}

export const WTMetricCard: React.FC<WTMetricCardProps> = ({
  label,
  value,
  icon: Icon,
  trend,
  trendPositive = true,
  description,
  iconColor = 'text-[#3B9CFF]',
  glow = false,
  onClick,
  id
}) => {
  return (
    <WTPanel 
      id={id}
      glow={glow} 
      className={`p-4 sm:p-5 flex flex-col justify-between cursor-pointer hover:border-[#3B9CFF]/40 transition-all ${onClick ? 'active:scale-[0.99]' : ''}`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">{label}</span>
        <div className={`p-2.5 rounded-xl bg-[#071322] border border-[rgba(90,150,220,0.12)] ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC] tabular-nums">{value}</span>
        {trend && (
          <span 
            className={`text-xs font-semibold px-2 py-0.5 rounded-full border tabular-nums ${
              trendPositive 
                ? 'bg-[#16C784]/10 text-[#16C784] border-[#16C784]/20' 
                : 'bg-[#FF4D5F]/10 text-[#FF4D5F] border-[#FF4D5F]/20'
            }`}
          >
            {trend}
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-[#64748B] mt-2 font-medium truncate">{description}</p>
      )}
    </WTPanel>
  );
};

/* ==========================================================================
   WTStatusBadge - Contextual Chip Badge
   ========================================================================== */
type StatusVariant = 
  | 'ONLINE' 
  | 'OFFLINE' 
  | 'LOW_BATTERY' 
  | 'UNASSIGNED' 
  | 'ACTIVE' 
  | 'PRESENT' 
  | 'LATE' 
  | 'ABSENT' 
  | 'ON_LEAVE' 
  | 'PENDING' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'CRITICAL' 
  | 'WARNING' 
  | 'SUCCESS' 
  | 'INFO';

export const WTStatusBadge: React.FC<{ status: StatusVariant | string; className?: string }> = ({ status, className = '' }) => {
  const norm = status.toUpperCase().replace(/\s+/g, '_');

  let bg = 'bg-[#64748B]/10 text-[#94A3B8] border-[#64748B]/20';
  let dot = 'bg-[#64748B]';

  if (['ONLINE', 'ACTIVE', 'PRESENT', 'APPROVED', 'SUCCESS'].includes(norm)) {
    bg = 'bg-[#16C784]/10 text-[#16C784] border-[#16C784]/25';
    dot = 'bg-[#16C784] shadow-[0_0_8px_#16C784]';
  } else if (['LATE', 'LOW_BATTERY', 'PENDING', 'WARNING'].includes(norm)) {
    bg = 'bg-[#F5B942]/10 text-[#F5B942] border-[#F5B942]/25';
    dot = 'bg-[#F5B942] shadow-[0_0_8px_#F5B942]';
  } else if (['OFFLINE', 'ABSENT', 'REJECTED', 'CRITICAL', 'SUSPENDED'].includes(norm)) {
    bg = 'bg-[#FF4D5F]/10 text-[#FF4D5F] border-[#FF4D5F]/25';
    dot = 'bg-[#FF4D5F] shadow-[0_0_8px_#FF4D5F]';
  } else if (['UNASSIGNED', 'ON_LEAVE', 'INFO'].includes(norm)) {
    bg = 'bg-[#3B9CFF]/10 text-[#3B9CFF] border-[#3B9CFF]/25';
    dot = 'bg-[#3B9CFF]';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border tracking-wider uppercase whitespace-nowrap ${bg} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      <span>{status.replace(/_/g, ' ')}</span>
    </span>
  );
};

/* ==========================================================================
   WTButton - Standard enterprise button controls
   ========================================================================== */
interface WTButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'cyan';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  children: React.ReactNode;
}

export const WTButton: React.FC<WTButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  children,
  className = '',
  ...props
}) => {
  const base = "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap cursor-pointer";
  
  const sizes = {
    sm: "px-3 py-1.5 text-xs gap-1.5 min-h-[36px]",
    md: "px-4 py-2 text-sm gap-2 min-h-[42px]",
    lg: "px-6 py-2.5 text-base gap-2.5 min-h-[48px]",
  };

  const variants = {
    primary: "bg-[#1677FF] hover:bg-[#3B9CFF] text-white shadow-[0_0_15px_rgba(22,119,255,0.3)] hover:shadow-[0_0_20px_rgba(59,156,255,0.4)] border border-[#3B9CFF]/30",
    secondary: "bg-[#101F34] hover:bg-[#162B48] text-[#F8FAFC] border border-[rgba(90,150,220,0.2)] hover:border-[#3B9CFF]/40",
    cyan: "bg-[#22D3EE] hover:bg-[#06b6d4] text-[#050B14] font-semibold shadow-[0_0_15px_rgba(34,211,238,0.3)] border border-[#22D3EE]/50",
    danger: "bg-[#FF4D5F] hover:bg-[#ff6b7a] text-white shadow-[0_0_15px_rgba(255,77,95,0.3)] border border-[#FF4D5F]/30",
    ghost: "bg-transparent hover:bg-[#101F34] text-[#94A3B8] hover:text-[#F8FAFC]",
    outline: "bg-transparent border border-[rgba(90,150,220,0.25)] hover:border-[#3B9CFF] text-[#F8FAFC] hover:bg-[#101F34]/50",
  };

  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {Icon && <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />}
      <span>{children}</span>
    </button>
  );
};

/* ==========================================================================
   WTSearch - Global/Panel Search Control
   ========================================================================== */
interface WTSearchProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
}

export const WTSearch: React.FC<WTSearchProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  className = '',
  id
}) => {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="absolute left-3 w-4 h-4 text-[#64748B] pointer-events-none" />
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-[#071322] border border-[rgba(90,150,220,0.18)] focus:border-[#3B9CFF] rounded-lg text-[#F8FAFC] placeholder-[#64748B] outline-none transition-colors"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2.5 p-0.5 rounded text-[#64748B] hover:text-[#F8FAFC] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

/* ==========================================================================
   WTAvatar - User/Employee Profile Avatar
   ========================================================================== */
interface WTAvatarProps {
  src: string;
  name: string;
  status?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const WTAvatar: React.FC<WTAvatarProps> = ({ src, name, status, size = 'md' }) => {
  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
  };

  return (
    <div className="relative inline-block shrink-0">
      <img
        src={src}
        alt={name}
        className={`${sizeMap[size]} rounded-full object-cover border border-[rgba(90,150,220,0.3)] bg-[#101F34]`}
      />
      {status && (
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0B1728] ${
            status === 'ACTIVE' || status === 'ONLINE' || status === 'PRESENT'
              ? 'bg-[#16C784]'
              : status === 'ON_LEAVE' || status === 'LATE'
              ? 'bg-[#F5B942]'
              : 'bg-[#FF4D5F]'
          }`}
        />
      )}
    </div>
  );
};

/* ==========================================================================
   WTSectionHeader - Clean Module Title Bar
   ========================================================================== */
interface WTSectionHeaderProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  badge?: string;
  id?: string;
}

export const WTSectionHeader: React.FC<WTSectionHeaderProps> = ({
  title,
  subtitle,
  children,
  badge,
  id
}) => {
  return (
    <div id={id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-2 border-b border-[rgba(90,150,220,0.12)]">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC] uppercase">{title}</h1>
          {badge && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1677FF]/20 text-[#3B9CFF] border border-[#1677FF]/40 tracking-wider">
              {badge}
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2 flex-wrap">{children}</div>}
    </div>
  );
};

/* ==========================================================================
   WTDrawer - Slide-over Right Drawer
   ========================================================================== */
interface WTDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  id?: string;
}

export const WTDrawer: React.FC<WTDrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  id
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div id={id} className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-lg h-full bg-[#0B1728] border-l border-[rgba(90,150,220,0.2)] shadow-2xl flex flex-col z-10 overflow-hidden"
          >
            <div className="p-5 border-b border-[rgba(90,150,220,0.16)] bg-[#071322] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#F8FAFC] uppercase tracking-wide">{title}</h2>
                {subtitle && <p className="text-xs text-[#94A3B8] mt-0.5">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#101F34] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/* ==========================================================================
   WTModal - Center Dialog Modal
   ========================================================================== */
interface WTModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  id?: string;
}

export const WTModal: React.FC<WTModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  id
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div id={id} className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-lg bg-[#0B1728] border border-[rgba(90,150,220,0.25)] rounded-2xl shadow-2xl z-10 overflow-hidden"
          >
            <div className="p-5 border-b border-[rgba(90,150,220,0.16)] bg-[#071322] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#F8FAFC] uppercase tracking-wider">{title}</h3>
                {subtitle && <p className="text-xs text-[#94A3B8] mt-0.5">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#101F34] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/* ==========================================================================
   WTEmptyState - Placeholder State Component
   ========================================================================== */
export const WTEmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="p-4 rounded-2xl bg-[#101F34] border border-[rgba(90,150,220,0.2)] text-[#3B9CFF] mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-base font-bold text-[#F8FAFC] uppercase">{title}</h3>
      <p className="text-xs sm:text-sm text-[#94A3B8] max-w-sm mt-1 mb-6">{description}</p>
      {action}
    </div>
  );
};

/* ==========================================================================
   WTToastStack - Floating Toast Feedback
   ========================================================================== */
export const WTToastStack: React.FC<{
  toasts: Array<{ id: string; title: string; message: string; type: 'info' | 'success' | 'warning' | 'danger' }>;
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  const iconMap = {
    info: <Info className="w-5 h-5 text-[#3B9CFF]" />,
    success: <CheckCircle2 className="w-5 h-5 text-[#16C784]" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#F5B942]" />,
    danger: <AlertCircle className="w-5 h-5 text-[#FF4D5F]" />,
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map(toast => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95 }}
            className="pointer-events-auto flex items-start gap-3 p-4 rounded-xl bg-[#0B1728] border border-[rgba(90,150,220,0.25)] shadow-2xl glow-blue-sm"
          >
            <div className="shrink-0 mt-0.5">{iconMap[toast.type]}</div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-[#F8FAFC] uppercase">{toast.title}</h4>
              <p className="text-xs text-[#94A3B8] mt-0.5">{toast.message}</p>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="shrink-0 text-[#64748B] hover:text-[#F8FAFC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
