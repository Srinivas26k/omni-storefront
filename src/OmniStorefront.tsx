import { useState, useMemo } from 'react';
import { ShoppingBag, Plus, Minus, X, MessageCircle, ChevronRight, Store } from 'lucide-react';
import { CartItem, MenuItem, StoreConfig } from './types';
import { defaultReceiptFormatter, formatWhatsAppUrl } from './utils';

// --- Components ---

/**
 * Reusable Quantity Controller Component
 */
const QuantityControl = ({
  quantity,
  onIncrease,
  onDecrease,
  size = "md",
  color
}: {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  size?: "sm" | "md";
  color: string;
}) => {
  const btnSize = size === "sm" ? "w-6 h-6" : "w-8 h-8";
  const iconSize = size === "sm" ? 12 : 16;

  return (
    <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1 border border-gray-100">
      <button
        onClick={(e) => { e.stopPropagation(); onDecrease(); }}
        className={`${btnSize} flex items-center justify-center bg-white rounded-md shadow-sm border border-gray-100 active:scale-95 transition-transform`}
      >
        <Minus size={iconSize} className="text-gray-600" />
      </button>
      <span className="font-semibold text-gray-800 min-w-[1ch] text-center">{quantity}</span>
      <button
        onClick={(e) => { e.stopPropagation(); onIncrease(); }}
        className={`${btnSize} flex items-center justify-center text-white rounded-md shadow-sm active:scale-95 transition-transform`}
        style={{ backgroundColor: color }}
      >
        <Plus size={iconSize} />
      </button>
    </div>
  );
};

/**
 * MenuItemCard Component
 */
const MenuItemCard = ({
  item,
  cartItem,
  onAdd,
  onUpdateQuantity,
  currency,
  themeColor
}: {
  item: MenuItem;
  cartItem?: CartItem;
  onAdd: (item: MenuItem) => void;
  onUpdateQuantity: (id: number, delta: number) => void;
  currency: string;
  themeColor: string;
}) => {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 transition-all hover:shadow-md h-full">
      {/* Image */}
      <div className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      {/* Content */}
      <div className="flex-grow flex flex-col justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 leading-tight mb-1">{item.name}</h3>
          {item.description && (
            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{item.description}</p>
          )}
        </div>

        <div className="flex items-center justify-between mt-3">
          <span className="font-bold text-gray-900">{currency}{item.price}</span>

          {cartItem ? (
            <QuantityControl
              quantity={cartItem.quantity}
              onIncrease={() => onUpdateQuantity(item.id, 1)}
              onDecrease={() => onUpdateQuantity(item.id, -1)}
              size="sm"
              color={themeColor}
            />
          ) : (
            <button
              onClick={() => onAdd(item)}
              className="text-xs font-semibold px-4 py-2 rounded-lg bg-gray-50 text-gray-900 border border-gray-200 hover:bg-gray-100 active:scale-95 transition-all"
            >
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export interface OmniStorefrontProps {
  config: StoreConfig;
  /**
   * Optional custom formatter for the WhatsApp message.
   * @param cart The items in the cart
   * @param total The total price
   * @param currency The currency symbol
   */
  messageFormatter?: (cart: CartItem[], total: number, currency: string) => string;
}

export default function OmniStorefront({ config, messageFormatter }: OmniStorefrontProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  // Default to first category if available
  const [activeCategory, setActiveCategory] = useState(config.categories[0] || "");

  // Derived state
  const totalItems = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const totalPrice = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0), [cart]);

  // Group menu by category
  const menuByCategory = useMemo(() => {
    return config.categories.reduce((acc, cat) => {
      acc[cat] = config.menu.filter(item => item.category === cat);
      return acc;
    }, {} as Record<string, MenuItem[]>);
  }, [config.categories, config.menu]);

  // --- Cart Actions ---

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };



  const updateQuantity = (itemId: number, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === itemId) {
          const newQty = Math.max(0, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  // --- WhatsApp Logic ---

  const handleCheckout = () => {
    if (cart.length === 0) return;

    const message = messageFormatter
      ? messageFormatter(cart, totalPrice, config.currency)
      : defaultReceiptFormatter(cart, totalPrice, config.currency, config.name);

    const whatsappUrl = formatWhatsAppUrl(config.whatsappNumber, message);

    window.open(whatsappUrl, '_blank');
  };

  // --- Scroll Spy for Categories ---
  const scrollToCategory = (cat: string) => {
    setActiveCategory(cat);
    const element = document.getElementById(`category-${cat}`);
    if (element) {
      const headerOffset = 140;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <div className="min-h-screen pb-24 relative selection:bg-gray-200 font-sans text-gray-900">

      {/* Hero Section */}
      <div className="relative h-64 w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/40 z-10" />
        <img
          src={config.heroImage}
          alt={config.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 p-6 z-20 bg-gradient-to-t from-black/80 to-transparent">
          <h1 className="text-3xl font-bold text-white mb-1 tracking-tight">{config.name}</h1>
          <p className="text-white/80 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Open for orders via WhatsApp
          </p>
        </div>
      </div>

      {/* Sticky Category Navigation */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="flex overflow-x-auto no-scrollbar py-4 px-4 gap-3">
          {config.categories.map(cat => (
            <button
              key={cat}
              onClick={() => scrollToCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${activeCategory === cat
                ? 'text-white shadow-md transform scale-105'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              style={activeCategory === cat ? { backgroundColor: config.themeColor } : {}}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-8">
        {config.categories.map(category => (
          <div key={category} id={`category-${category}`} className="scroll-mt-36">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-xl font-bold text-gray-900">{category}</h2>
              <div className="h-px bg-gray-200 flex-grow"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menuByCategory[category]?.map(item => {
                const cartItem = cart.find(c => c.id === item.id);

                return (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    cartItem={cartItem}
                    onAdd={addToCart}
                    onUpdateQuantity={updateQuantity}
                    currency={config.currency}
                    themeColor={config.themeColor}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State Spacer */}
      {config.menu.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <Store className="w-12 h-12 mx-auto mb-2 opacity-20" />
          <p>Menu is currently being updated.</p>
        </div>
      )}

      {/* Floating Cart Button (FAB) */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-4 right-4 z-40 max-w-md mx-auto">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full text-white py-4 px-6 rounded-2xl shadow-xl flex items-center justify-between transition-transform active:scale-95"
            style={{ backgroundColor: config.themeColor }}
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 px-2 py-1 rounded text-sm font-bold backdrop-blur-sm">
                {totalItems}
              </div>
              <span className="font-medium text-white/90 text-sm">Item{totalItems > 1 ? 's' : ''} added</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-lg">View Cart</span>
              <span className="text-white/60 mx-1">|</span>
              <span className="font-bold text-lg">{config.currency}{totalPrice}</span>
              <ChevronRight size={20} className="ml-1 opacity-80" />
            </div>
          </button>
        </div>
      )}

      {/* Cart Modal / Sheet */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsCartOpen(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-md bg-white sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-10 duration-300">

            {/* Header */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <ShoppingBag size={20} style={{ color: config.themeColor }} />
                Your Cart
              </h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            {/* Scrollable List */}
            <div className="overflow-y-auto p-5 space-y-6 flex-grow">
              {cart.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <p>Your cart is empty.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover bg-gray-100"
                    />
                    <div className="flex-grow">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-900 text-sm">{item.name}</h4>
                        <span className="font-bold text-gray-900 text-sm">{config.currency}{item.price * item.quantity}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500">{config.currency}{item.price} each</p>
                        <QuantityControl
                          quantity={item.quantity}
                          onIncrease={() => updateQuantity(item.id, 1)}
                          onDecrease={() => updateQuantity(item.id, -1)}
                          size="sm"
                          color={config.themeColor}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer / Checkout */}
            {cart.length > 0 && (
              <div className="p-5 bg-gray-50 border-t border-gray-100">
                <div className="flex justify-between items-center mb-4 text-gray-900">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="text-2xl font-bold">{config.currency}{totalPrice}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-transform active:scale-95 hover:opacity-90"
                  style={{ backgroundColor: '#25D366' }} // Always WhatsApp Green for CTA
                >
                  <MessageCircle size={24} fill="white" className="text-white" />
                  Checkout Now
                </button>
                <p className="text-center text-xs text-gray-400 mt-3">
                  This will open WhatsApp with your pre-filled order.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}