import React, { useState } from 'react';
import {
  X,
  Database,
  Copy,
  Check,
  Zap,
  Lock,
  Table,
} from 'lucide-react';
import { SUPABASE_SQL_SCHEMA, SUPABASE_EDGE_FUNCTION_NOTIFICATION } from '../data/supabaseSchema';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'sql' | 'edge' | 'rls'>('sql');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-4xl glass-surface rounded-[32px] overflow-hidden border border-[#D4AF37]/35 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#3B0A17]/90 via-[#5E1226]/50 to-[#0A0506] border-b border-[#D4AF37]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full glass-pill border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif font-bold text-[#F4EBDD]">
                  Database Architecture & Schema
                </h2>
                <span className="stock-pill-in text-[10px]">
                  Production Ready
                </span>
              </div>
              <p className="text-xs text-[#CDBBA8] mt-0.5">
                Profiles, brands, products, orders_messages • Row-Level Security (RLS) & Edge Notification Trigger
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('sql')}
              className={`px-3 py-1.5 rounded-full font-bold transition-all ${
                activeTab === 'sql'
                  ? 'bg-[#D4AF37] text-[#0A0506]'
                  : 'glass-pill text-[#CDBBA8]'
              }`}
            >
              PostgreSQL Tables
            </button>
            <button
              onClick={() => setActiveTab('edge')}
              className={`px-3 py-1.5 rounded-full font-bold transition-all ${
                activeTab === 'edge'
                  ? 'bg-[#D4AF37] text-[#0A0506]'
                  : 'glass-pill text-[#CDBBA8]'
              }`}
            >
              Edge Trigger
            </button>
            <button
              onClick={() => setActiveTab('rls')}
              className={`px-3 py-1.5 rounded-full font-bold transition-all ${
                activeTab === 'rls'
                  ? 'bg-[#D4AF37] text-[#0A0506]'
                  : 'glass-pill text-[#CDBBA8]'
              }`}
            >
              RLS Policies
            </button>
          </div>

          <button
            onClick={() => handleCopy(activeTab === 'sql' ? SUPABASE_SQL_SCHEMA : SUPABASE_EDGE_FUNCTION_NOTIFICATION)}
            className="btn-glass px-3 py-1 text-xs gap-1.5 text-[#E8CB7A]"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#0A0506]/60">
          <pre className="font-mono text-xs text-[#E8CB7A] leading-relaxed overflow-x-auto whitespace-pre-wrap">
            {activeTab === 'sql'
              ? SUPABASE_SQL_SCHEMA
              : activeTab === 'edge'
              ? SUPABASE_EDGE_FUNCTION_NOTIFICATION
              : `-- ROW LEVEL SECURITY POLICIES (FITSz Marketplace)
-- 1. Signed-out visitors can read only non-suspended brands and their products
CREATE POLICY "Read non-suspended brands or own or admin"
  ON public.brands FOR SELECT
  USING (coalesce(suspended, false) = false OR auth.uid() = vendor_id OR public.is_admin());

CREATE POLICY "Read products from non-suspended brands or own or admin"
  ON public.products FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.brands WHERE brands.id = products.brand_id AND (coalesce(brands.suspended, false) = false OR brands.vendor_id = auth.uid())) OR public.is_admin());

-- 2. Vendors can create, edit and delete only their own brand and products
CREATE POLICY "Vendors manage own brand" ON public.brands FOR ALL USING (auth.uid() = vendor_id OR public.is_admin());
CREATE POLICY "Vendors manage own products" ON public.products FOR ALL USING (EXISTS (SELECT 1 FROM public.brands WHERE brands.id = products.brand_id AND brands.vendor_id = auth.uid()) OR public.is_admin());

-- 3. Buyers read/write only their own orders & messages; vendors on order can read and reply
CREATE POLICY "Orders access" ON public.orders_inquiries FOR ALL USING (auth.uid() = buyer_id OR auth.uid() = vendor_id OR public.is_admin());
CREATE POLICY "Messages access" ON public.order_messages FOR ALL USING (EXISTS (SELECT 1 FROM public.orders_inquiries oi WHERE oi.id = order_messages.order_id AND (oi.buyer_id = auth.uid() OR oi.vendor_id = auth.uid())) OR public.is_admin());
`}
          </pre>
        </div>
      </div>
    </div>
  );
};
