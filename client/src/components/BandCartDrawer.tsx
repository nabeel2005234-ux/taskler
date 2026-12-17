import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { X, ShoppingBag, Plus, Minus, Trash2, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import type { CartItem } from '../bandCatalog';
import { BAND_ADDONS, formatINR } from '../bandCatalog';

interface BandCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: (item: CartItem) => void;
  onClearCart: () => void;
}

export const BandCartDrawer: React.FC<BandCartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onAddItem,
  onClearCart
}) => {
  const [customerName, setCustomerName] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const orderId = `TSK-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderPlacedId(orderId);
    onClearCart();
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-black/35 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <aside
        className="w-full sm:w-[440px] max-w-full h-full bg-white text-[#141414] border-l border-[#E0E2E7] flex flex-col justify-between shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E0E2E7] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#141414]" />
            <div>
              <h2 className="text-base font-bold text-[#141414]">Your Taskler Bag ({totalCount})</h2>
              <p className="text-[11px] text-[#4A4A4F]">Free express shipping · 30-day discipline guarantee</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderPlacedId(null);
              onClose();
            }}
            aria-label="Close shopping bag"
            className="p-2 rounded-full hover:bg-[#F4F5F7] text-[#4A4A4F] hover:text-[#141414] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orderPlacedId ? (
            <div className="py-10 text-center space-y-4">
              <div className="h-14 w-14 rounded-full bg-[#F4F5F7] border border-[#141414] text-[#141414] flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-widest text-[#4A4A4F]">
                  Order Reserved
                </div>
                <h3 className="text-2xl font-bold text-[#141414]">Order #{orderPlacedId}</h3>
                <p className="text-xs text-[#4A4A4F] max-w-xs mx-auto leading-relaxed">
                  {customerName ? `Thank you, ${customerName}! ` : ''}Your Taskler Band &amp; Add-Ons are queued for dispatch{shippingCity ? ` to ${shippingCity}` : ''}. Your software roadmaps are active immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrderPlacedId(null);
                  onClose();
                }}
                className="samsung-pill-cta cursor-pointer"
              >
                Back to Studio
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <ShoppingBag className="h-10 w-10 text-[#4A4A4F] mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#141414]">Your bag is empty</h3>
                <p className="text-xs text-[#4A4A4F]">
                  Add the Taskler Band Pro or accessory add-ons to track daily tasks and goals on your wrist.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddItem({
                    id: 'band-obsidian-amber-S/M',
                    title: 'Taskler Band Pro (Gen 1)',
                    subtitle: 'Obsidian Amber Knit · S/M',
                    price: 14990,
                    quantity: 1,
                    image: '/images/taskler-band.jpg'
                  });
                }}
                className="samsung-pill-cta cursor-pointer"
              >
                + Add Taskler Band Pro
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#F8F9FB] border border-[#E0E2E7] flex items-center gap-3.5"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-14 w-14 rounded-xl object-cover border border-[#E0E2E7] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-[#141414] truncate">{item.title}</div>
                      <div className="text-[11px] text-[#4A4A4F] truncate">{item.subtitle}</div>
                      <div className="text-xs font-bold text-[#141414] mt-1 font-mono-telemetry">
                        {formatINR(item.price * item.quantity)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="h-7 w-7 rounded-full bg-white border border-[#E0E2E7] hover:border-[#141414] text-[#141414] flex items-center justify-center cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-mono font-bold w-5 text-center">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="h-7 w-7 rounded-full bg-white border border-[#E0E2E7] hover:border-[#141414] text-[#141414] flex items-center justify-center cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1.5 text-[#4A4A4F] hover:text-rose-600 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Recommended Add-Ons inside Bag */}
              <div className="pt-3 border-t border-[#E0E2E7] space-y-2.5">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#4A4A4F]">
                  Recommended Band Add-Ons
                </div>
                {BAND_ADDONS.filter((a) => !items.some((i) => i.id === a.id)).map((addon) => (
                  <div
                    key={addon.id}
                    className="p-3 rounded-xl bg-[#F8F9FB] border border-[#E0E2E7] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#141414] truncate">{addon.name}</div>
                      <div className="text-[10px] text-[#4A4A4F] truncate">{addon.description}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAddItem({
                          id: addon.id,
                          title: addon.name,
                          subtitle: addon.badge,
                          price: addon.price,
                          quantity: 1,
                          image: '/images/taskler-band.jpg',
                          isAddon: true
                        })
                      }
                      className="px-3 py-1.5 rounded-full border-[1.5px] border-[#141414] bg-white hover:bg-[#141414] text-[#141414] hover:text-white text-[11px] font-semibold shrink-0 cursor-pointer transition-colors"
                    >
                      + {formatINR(addon.price)}
                    </button>
                  </div>
                ))}
              </div>

              {/* Express Reservation Form */}
              <form id="band-checkout-form" onSubmit={handlePlaceOrder} className="pt-3 border-t border-[#E0E2E7] space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#4A4A4F]">
                  Express Delivery Details
                </div>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-[#E0E2E7] text-xs text-[#141414] placeholder-[#4A4A4F]/70 focus:outline-none focus:border-[#141414]"
                />
                <input
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  placeholder="City & Postal Code"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-[#E0E2E7] text-xs text-[#141414] placeholder-[#4A4A4F]/70 focus:outline-none focus:border-[#141414]"
                />
              </form>
            </>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && !orderPlacedId && (
          <div className="px-6 py-5 border-t border-[#E0E2E7] bg-[#F8F9FB] space-y-3">
            <div className="flex items-center justify-between text-xs text-[#4A4A4F]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#141414]" />
                <span>Shipping</span>
              </span>
              <span className="text-[#141414] font-bold">FREE</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-[#141414]">
              <span>Total</span>
              <span className="font-mono-telemetry text-lg">{formatINR(subtotal)}</span>
            </div>
            <button
              type="submit"
              form="band-checkout-form"
              className="w-full py-3 rounded-full bg-[#141414] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Complete Order</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
