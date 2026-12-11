import { useCallback, useEffect, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AccountDrawer, type AccountTab } from './components/AccountDrawer';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CollectionsView } from './components/CollectionsView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SearchOverlay } from './components/SearchOverlay';
import { ACTIVE_PROMO_CODE } from './data/products';
import type {
  CartItem,
  CollectionId,
  CustomerProfile,
  NavSection,
  OrderRecord,
  Product,
  ProductCategory,
} from './types/store';
import {
  loadCart,
  loadOrders,
  loadProfile,
  loadSubscriber,
  loadWishlist,
  saveCart,
  saveOrders,
  saveProfile,
  saveSubscriber,
  saveWishlist,
} from './utils/storage';

interface ToastState {
  message: string;
  showCartAction?: boolean;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [catalogCategory, setCatalogCategory] = useState<ProductCategory>('all');
  const [catalogCollection, setCatalogCollection] = useState<CollectionId>('all');

  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => loadWishlist());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());
  const [profile, setProfile] = useState<CustomerProfile>(() => loadProfile());
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(() => loadSubscriber());

  const [activeProduct, setActiveProduct] = useState<{ product: Product; colorId: string } | null>(
    null
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountState, setAccountState] = useState<{ open: boolean; tab: AccountTab }>({
    open: false,
    tab: 'wishlist',
  });
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveWishlist(wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  const anyOverlayOpen = Boolean(activeProduct) || cartOpen || searchOpen || accountState.open;

  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', anyOverlayOpen);
    return () => document.body.classList.remove('overflow-hidden');
  }, [anyOverlayOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string, showCartAction = false) => {
    setToast({ message, showCartAction });
  }, []);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    if (section === 'shop') {
      setCatalogCategory('all');
      setCatalogCollection('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: Exclude<ProductCategory, 'all'>) => {
    setCatalogCategory(category);
    setCatalogCollection('all');
    setActiveSection('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCollection = (collectionId: Exclude<CollectionId, 'all'>) => {
    setCatalogCategory('all');
    setCatalogCollection(collectionId);
    setActiveSection('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product, colorId: string) => {
    setActiveProduct({ product, colorId });
  };

  const handleAddToCart = (product: Product, colorId: string, size: string) => {
    const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
    const key = `${product.id}__${color.id}__${size}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, productId: product.id, colorId: color.id, size, quantity: 1 }];
    });
    showToast(`${product.name} (${size}) добавлен в корзину`, true);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Удалено из избранного' : 'Сохранено в избранное');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleSubscribe = (email: string) => {
    setSubscribedEmail(email);
    saveSubscriber(email);
    showToast(`Промокод ${ACTIVE_PROMO_CODE} на скидку 10% активирован`);
  };

  const handleCopyPromo = () => {
    showToast(`Промокод ${ACTIVE_PROMO_CODE} скопирован`);
  };

  const handlePlaceOrder = (order: OrderRecord, customer: CustomerProfile) => {
    setOrders((prev) => [order, ...prev]);
    setProfile(customer);
    setCart([]);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0C] text-[#F5F5F5]">
      <Header
        activeSection={activeSection}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={() => setAccountState({ open: true, tab: 'wishlist' })}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeSection === 'home' && (
          <HomeView
            wishlistIds={wishlistIds}
            subscribedEmail={subscribedEmail}
            onShopNow={() => handleNavigate('shop')}
            onSelectCategory={handleSelectCategory}
            onSelectProduct={handleSelectProduct}
            onQuickAdd={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onSubscribe={handleSubscribe}
            onCopyPromo={handleCopyPromo}
          />
        )}

        {activeSection === 'shop' && (
          <CatalogView
            activeCategory={catalogCategory}
            onCategoryChange={setCatalogCategory}
            initialCollection={catalogCollection}
            onCollectionChange={setCatalogCollection}
            wishlistIds={wishlistIds}
            onSelectProduct={handleSelectProduct}
            onQuickAdd={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {activeSection === 'collections' && (
          <CollectionsView onOpenCollection={handleOpenCollection} />
        )}

        {activeSection === 'about' && (
          <AboutView onOpenShop={() => handleNavigate('shop')} />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAccountState({ open: true, tab: 'orders' })}
      />

      <ProductDetailModal
        product={activeProduct?.product ?? null}
        initialColorId={activeProduct?.colorId ?? ''}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.product.id) : false}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        savedProfile={profile}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onGoToShop={() => handleNavigate('shop')}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => setAccountState({ open: true, tab: 'orders' })}
      />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={handleSelectProduct}
      />

      <AccountDrawer
        open={accountState.open}
        initialTab={accountState.tab}
        wishlistIds={wishlistIds}
        orders={orders}
        profile={profile}
        onClose={() => setAccountState((prev) => ({ ...prev, open: false }))}
        onSelectProduct={handleSelectProduct}
        onToggleWishlist={handleToggleWishlist}
        onSaveProfile={(nextProfile) => {
          setProfile(nextProfile);
          showToast('Контактные данные сохранены');
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-4 border border-[#3B3B45] bg-[#111116]/96 px-4 py-3.5 text-[12px] text-white shadow-2xl backdrop-blur-md"
        >
          <span className="leading-snug">{toast.message}</span>
          {toast.showCartAction && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                setActiveProduct(null);
                setCartOpen(true);
              }}
              className="shrink-0 border-b border-white pb-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white whitespace-nowrap hover:opacity-80 cursor-pointer"
            >
              Корзина
            </button>
          )}
        </div>
      )}
    </div>
  );
}
