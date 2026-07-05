import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Flame, ShoppingBag, X, Plus, Minus, MapPin, Bike, UtensilsCrossed,
  Check, ChevronRight, ClipboardList, Clock, Bell, ChevronLeft, Trash2,
} from "lucide-react";

/* -------------------------------------------------------------------------
   CHAVOS BURGER — pedidos de salón + delivery convergiendo en cocina
   Paleta: Rojo (#E63D2F) / Naranja (#FF7A1A) / Negro (#0E0B0A)
   Signature: el "ticket de cocina" perforado — cada pedido se ve y se siente
   como la comanda física que el cocinero clavaría en la rueda.
------------------------------------------------------------------------- */

const MENU = [
  {
    id: "m1",
    name: "Nonna Smash",
    desc: "Doble smash, fontina derretida, pesto de albahaca, tomate seco",
    price: 8200,
    tag: "Firma",
    img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
  },
  {
    id: "m2",
    name: "Calabrese Picante",
    desc: "Carne angus, 'nduja, provolone ahumado, cebolla crispy",
    price: 8900,
    tag: "Picante",
    img: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&q=80",
  },
  {
    id: "m3",
    name: "Caprese Burger",
    desc: "Mozzarella di bufala, rúcula, balsámico reducido, tomate fresco",
    price: 7900,
    tag: "Sin tocino",
    img: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600&q=80",
  },
  {
    id: "m4",
    name: "Tartufo Black",
    desc: "Pan al carbón, crema de trufa, hongos salteados, parmesano",
    price: 9800,
    tag: "Premium",
    img: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=600&q=80",
  },
  {
    id: "m5",
    name: "Papas Romanas",
    desc: "Papas rústicas, aceite de oliva, romero, escamas de parmesano",
    price: 3500,
    tag: "Para compartir",
    img: "https://images.unsplash.com/photo-1576107232684-1279f390859f?w=600&q=80",
  },
  {
    id: "m6",
    name: "Arancini Trio",
    desc: "Tres bolitas de risotto, centro de mozzarella, salsa marinara",
    price: 4200,
    tag: "Entrada",
    img: "https://images.unsplash.com/photo-1606851094291-6efae152bf19?w=600&q=80",
  },
];

const CLP = (n) =>
  n.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- ticket "número" generator, estilo comanda de cocina ---------- */
let ticketSeq = 100;
const nextTicket = () => `#${(ticketSeq++).toString().padStart(3, "0")}`;

/* ============================== APP ROOT ================================ */

export default function ChavosBurgerApp() {
  const [cart, setCart] = useState([]); // {id, qty}
  const [cartOpen, setCartOpen] = useState(false);
  const [step, setStep] = useState("menu"); // menu -> type -> details -> confirm
  const [orderType, setOrderType] = useState(null); // 'local' | 'delivery'
  const [tableNumber, setTableNumber] = useState(null);
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [orders, setOrders] = useState([]); // kitchen feed
  const [lastTicket, setLastTicket] = useState(null);
  const [dashboardOpen, setDashboardOpen] = useState(false);

  const itemsById = useMemo(() => Object.fromEntries(MENU.map((m) => [m.id, m])), []);

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cart.reduce((s, c) => s + c.qty * itemsById[c.id].price, 0);

  function addToCart(id) {
    setCart((prev) => {
      const found = prev.find((c) => c.id === id);
      if (found) return prev.map((c) => (c.id === id ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { id, qty: 1 }];
    });
  }
  function decFromCart(id) {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty - 1 } : c))
        .filter((c) => c.qty > 0)
    );
  }
  function removeFromCart(id) {
    setCart((prev) => prev.filter((c) => c.id !== id));
  }

  function placeOrder() {
    const ticket = nextTicket();
    const order = {
      id: uid(),
      ticket,
      type: orderType,
      table: tableNumber,
      delivery: deliveryInfo,
      items: cart.map((c) => ({ ...itemsById[c.id], qty: c.qty })),
      total: cartTotal,
      status: "recibido",
      createdAt: Date.now(),
    };
    setOrders((prev) => [order, ...prev]);
    setLastTicket(order);
    setCart([]);
    setCartOpen(false);
    setStep("confirm");
  }

  function resetFlow() {
    setStep("menu");
    setOrderType(null);
    setTableNumber(null);
    setDeliveryInfo(null);
    setLastTicket(null);
  }

  function advanceStatus(orderId) {
    const flow = ["recibido", "en preparación", "listo", "entregado"];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = flow.indexOf(o.status);
        const next = flow[Math.min(idx + 1, flow.length - 1)];
        return { ...o, status: next };
      })
    );
  }

  return (
    <div
      style={{ "--red": "#E63D2F", "--orange": "#FF7A1A", "--black": "#0E0B0A", "--cream": "#F4ECE3" }}
      className="min-h-screen w-full bg-[var(--black)] text-[var(--cream)] font-sans relative overflow-x-hidden"
    >
      <BackgroundFlame />
      <Header
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
        dashboardOpen={dashboardOpen}
        setDashboardOpen={setDashboardOpen}
      />

      {dashboardOpen ? (
        <KitchenDashboard orders={orders} onAdvance={advanceStatus} onClose={() => setDashboardOpen(false)} />
      ) : (
        <main className="max-w-5xl mx-auto px-4 pb-32">
          {step === "menu" && (
            <>
              <Hero />
              <Menu onAdd={addToCart} cart={cart} />
            </>
          )}
          {step === "type" && (
            <OrderTypeSelector
              onSelectLocal={() => setOrderType("local")}
              onSelectDelivery={() => setOrderType("delivery")}
              orderType={orderType}
              tableNumber={tableNumber}
              setTableNumber={setTableNumber}
              onConfirmLocal={() => placeOrder()}
              onGoDelivery={() => setStep("delivery-form")}
              onBack={() => setStep("menu")}
            />
          )}
          {step === "delivery-form" && (
            <DeliveryForm
              onBack={() => setStep("type")}
              onSubmit={(info) => {
                setDeliveryInfo(info);
                setOrderType("delivery");
                placeOrder();
              }}
            />
          )}
          {step === "confirm" && lastTicket && (
            <ConfirmationScreen order={lastTicket} onNewOrder={resetFlow} />
          )}
        </main>
      )}

      {!dashboardOpen && step === "menu" && cartCount > 0 && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 bg-[var(--red)] text-[var(--cream)] px-6 py-3.5 rounded-full shadow-[0_8px_30px_rgba(230,61,47,0.5)] font-bold tracking-wide active:scale-95 transition-transform"
        >
          <ShoppingBag size={18} />
          Ver carrito · {cartCount}
          <span className="opacity-90">{CLP(cartTotal)}</span>
        </button>
      )}

      {cartOpen && (
        <CartDrawer
          cart={cart}
          itemsById={itemsById}
          total={cartTotal}
          onInc={addToCart}
          onDec={decFromCart}
          onRemove={removeFromCart}
          onClose={() => setCartOpen(false)}
          onCheckout={() => {
            setCartOpen(false);
            setStep("type");
          }}
        />
      )}
    </div>
  );
}

/* ============================ BACKGROUND ================================ */

function BackgroundFlame() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 opacity-40">
      <div
        className="absolute -top-32 -left-20 w-[420px] h-[420px] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, var(--red), transparent 70%)" }}
      />
      <div
        className="absolute top-1/3 -right-24 w-[380px] h-[380px] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, var(--orange), transparent 70%)" }}
      />
    </div>
  );
}

/* ============================== HEADER =================================== */

function Header({ cartCount, onCartClick, dashboardOpen, setDashboardOpen }) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--black)]/85 border-b border-white/10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Flame size={26} className="text-[var(--orange)]" fill="var(--orange)" />
          </div>
          <div className="leading-none">
            <p
              className="text-xl tracking-tight"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 800, letterSpacing: "-0.02em" }}
            >
              <span className="text-[var(--cream)]">CHAVOS</span>{" "}
              <span className="text-[var(--red)]">BURGER</span>
            </p>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--orange)]/80 mt-0.5">
              Smash &amp; Trattoria
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDashboardOpen(!dashboardOpen)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full border transition-colors ${
              dashboardOpen
                ? "bg-[var(--orange)] text-[var(--black)] border-[var(--orange)]"
                : "border-white/15 text-[var(--cream)]/70 hover:border-[var(--orange)]/60"
            }`}
          >
            <ClipboardList size={14} />
            {dashboardOpen ? "Cerrar cocina" : "Vista cocina"}
          </button>
          {!dashboardOpen && (
            <button
              onClick={onCartClick}
              className="relative p-2.5 rounded-full border border-white/15 hover:border-[var(--red)]/60 transition-colors"
              aria-label="Abrir carrito"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[var(--red)] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

/* ================================ HERO ==================================== */

function Hero() {
  return (
    <section className="relative z-10 pt-10 pb-8 text-center">
      <p className="text-xs uppercase tracking-[0.35em] text-[var(--orange)] mb-3">
        Genova encuentra el smash grill
      </p>
      <h1
        className="text-4xl sm:text-5xl leading-[1.05] text-[var(--cream)]"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 800, letterSpacing: "-0.02em" }}
      >
        Hamburguesas con
        <br />
        <span className="text-[var(--red)]">acento italiano.</span>
      </h1>
      <p className="text-[var(--cream)]/60 mt-4 max-w-md mx-auto text-sm">
        Carne prensada en la plancha, quesos importados y la salsa de la nonna.
        Elige tu pan, arma tu pedido y mira cómo llega directo a la parrilla.
      </p>
    </section>
  );
}

/* ================================ MENU ===================================== */

function Menu({ onAdd, cart }) {
  const qtyOf = (id) => cart.find((c) => c.id === id)?.qty || 0;
  return (
    <section className="relative z-10 grid sm:grid-cols-2 gap-4 mt-2">
      {MENU.map((item) => (
        <article
          key={item.id}
          className="group bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden hover:border-[var(--orange)]/50 transition-colors"
        >
          <div className="relative h-40 overflow-hidden">
            <img
              src={item.img}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute top-2 left-2 bg-[var(--black)]/80 backdrop-blur text-[var(--orange)] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-[var(--orange)]/30">
              {item.tag}
            </span>
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-[var(--cream)] text-base leading-tight">{item.name}</h3>
              <span className="text-[var(--red)] font-bold text-sm whitespace-nowrap">{CLP(item.price)}</span>
            </div>
            <p className="text-[var(--cream)]/55 text-xs mt-1.5 leading-relaxed">{item.desc}</p>

            <div className="mt-3 flex items-center justify-end">
              {qtyOf(item.id) === 0 ? (
                <button
                  onClick={() => onAdd(item.id)}
                  className="flex items-center gap-1.5 bg-[var(--red)] hover:bg-[var(--orange)] text-[var(--cream)] text-xs font-bold px-3.5 py-2 rounded-full transition-colors active:scale-95"
                >
                  <Plus size={14} /> Agregar
                </button>
              ) : (
                <div className="flex items-center gap-3 bg-white/5 rounded-full px-3 py-1.5 border border-white/10">
                  <span className="text-xs font-bold text-[var(--orange)]">{qtyOf(item.id)} en carrito</span>
                  <button
                    onClick={() => onAdd(item.id)}
                    className="w-6 h-6 rounded-full bg-[var(--red)] flex items-center justify-center"
                    aria-label={`Agregar otra unidad de ${item.name}`}
                  >
                    <Plus size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

/* ============================== CART DRAWER ================================ */

function CartDrawer({ cart, itemsById, total, onInc, onDec, onRemove, onClose, onCheckout }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:w-[420px] h-full bg-[var(--black)] border-l border-white/10 flex flex-col animate-[slideIn_0.25s_ease-out]">
        <style>{`@keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}`}</style>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <ShoppingBag size={18} className="text-[var(--orange)]" /> Tu carrito
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10" aria-label="Cerrar carrito">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cart.length === 0 && (
            <p className="text-[var(--cream)]/50 text-sm text-center mt-10">
              Tu carrito está vacío. Elige algo de la parrilla.
            </p>
          )}
          {cart.map((c) => {
            const item = itemsById[c.id];
            return (
              <div key={c.id} className="flex gap-3 bg-white/[0.04] border border-white/10 rounded-xl p-3">
                <img src={item.img} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-sm truncate">{item.name}</p>
                    <button onClick={() => onRemove(c.id)} className="text-[var(--cream)]/40 hover:text-[var(--red)]" aria-label={`Quitar ${item.name}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p className="text-[var(--orange)] text-xs font-semibold mt-0.5">{CLP(item.price)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => onDec(c.id)}
                      className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"
                      aria-label="Restar"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-sm font-bold w-5 text-center">{c.qty}</span>
                    <button
                      onClick={() => onInc(c.id)}
                      className="w-6 h-6 rounded-full bg-[var(--red)] flex items-center justify-center"
                      aria-label="Sumar"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-white/10 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--cream)]/60">Total</span>
              <span className="font-bold text-lg text-[var(--orange)]">{CLP(total)}</span>
            </div>
            <button
              onClick={onCheckout}
              className="w-full bg-[var(--red)] hover:bg-[var(--orange)] transition-colors font-bold py-3 rounded-full flex items-center justify-center gap-2"
            >
              Continuar pedido <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ========================= ORDER TYPE SELECTOR ============================ */

function OrderTypeSelector({
  orderType,
  tableNumber,
  setTableNumber,
  onSelectLocal,
  onSelectDelivery,
  onConfirmLocal,
  onGoDelivery,
  onBack,
}) {
  const tables = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <section className="relative z-10 pt-6 max-w-md mx-auto">
      <BackButton onClick={onBack} label="Volver al menú" />
      <h2
        className="text-2xl mt-4 mb-1 text-center"
        style={{ fontFamily: "Georgia, serif", fontWeight: 800 }}
      >
        ¿Cómo recibes tu pedido?
      </h2>
      <p className="text-center text-[var(--cream)]/50 text-sm mb-6">Elige una opción para continuar</p>

      <div className="grid grid-cols-2 gap-3">
        <TypeCard
          icon={<UtensilsCrossed size={26} />}
          title="En el local"
          desc="Indica tu mesa"
          active={orderType === "local"}
          onClick={onSelectLocal}
        />
        <TypeCard
          icon={<Bike size={26} />}
          title="Delivery"
          desc="A tu domicilio"
          active={orderType === "delivery"}
          onClick={onSelectDelivery}
        />
      </div>

      {orderType === "local" && (
        <div className="mt-6 animate-[fadeUp_0.25s_ease-out]">
          <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
          <p className="text-sm font-semibold text-[var(--orange)] mb-3 text-center">Selecciona tu número de mesa</p>
          <div className="grid grid-cols-4 gap-2.5">
            {tables.map((n) => (
              <button
                key={n}
                onClick={() => setTableNumber(n)}
                className={`aspect-square rounded-xl font-bold text-lg border transition-colors ${
                  tableNumber === n
                    ? "bg-[var(--red)] border-[var(--red)] text-[var(--cream)]"
                    : "bg-white/[0.04] border-white/10 hover:border-[var(--orange)]/50"
                }`}
                aria-pressed={tableNumber === n}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            disabled={!tableNumber}
            onClick={onConfirmLocal}
            className="w-full mt-6 bg-[var(--red)] disabled:bg-white/10 disabled:text-[var(--cream)]/30 hover:enabled:bg-[var(--orange)] transition-colors font-bold py-3.5 rounded-full flex items-center justify-center gap-2"
          >
            <Check size={18} /> Confirmar pedido — Mesa {tableNumber ?? "?"}
          </button>
        </div>
      )}

      {orderType === "delivery" && (
        <div className="mt-6 animate-[fadeUp_0.25s_ease-out] text-center">
          <button
            onClick={onGoDelivery}
            className="w-full bg-[var(--red)] hover:bg-[var(--orange)] transition-colors font-bold py-3.5 rounded-full flex items-center justify-center gap-2"
          >
            Continuar con datos de entrega <ChevronRight size={16} />
          </button>
        </div>
      )}
    </section>
  );
}

function TypeCard({ icon, title, desc, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-2 p-6 rounded-2xl border transition-all ${
        active
          ? "bg-[var(--red)]/15 border-[var(--red)] text-[var(--cream)]"
          : "bg-white/[0.04] border-white/10 hover:border-[var(--orange)]/50 text-[var(--cream)]/80"
      }`}
      aria-pressed={active}
    >
      <span className={active ? "text-[var(--orange)]" : "text-[var(--cream)]/60"}>{icon}</span>
      <span className="font-bold text-sm">{title}</span>
      <span className="text-xs text-[var(--cream)]/45">{desc}</span>
    </button>
  );
}

function BackButton({ onClick, label }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 text-xs text-[var(--cream)]/50 hover:text-[var(--orange)] transition-colors">
      <ChevronLeft size={14} /> {label}
    </button>
  );
}

/* ============================== DELIVERY FORM ============================== */

function DeliveryForm({ onBack, onSubmit }) {
  const [values, setValues] = useState({ name: "", phone: "", address: "", comuna: "", notes: "" });
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => {
    const e = {};
    if (!values.name.trim()) e.name = "Ingresa tu nombre completo";
    if (!/^[0-9+ ]{8,15}$/.test(values.phone.trim())) e.phone = "Ingresa un teléfono válido (8 a 15 dígitos)";
    if (!values.address.trim() || values.address.trim().length < 6) e.address = "Ingresa una dirección con número y calle";
    if (!values.comuna.trim()) e.comuna = "Indica tu comuna o sector";
    return e;
  }, [values]);

  const isValid = Object.keys(errors).length === 0;

  function handleChange(field, val) {
    setValues((v) => ({ ...v, [field]: val }));
  }
  function handleBlur(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }
  function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, phone: true, address: true, comuna: true });
    if (isValid) onSubmit(values);
  }

  const fieldClass = (field) =>
    `w-full bg-white/[0.04] border rounded-xl px-4 py-3 text-sm placeholder:text-[var(--cream)]/30 outline-none transition-colors ${
      touched[field] && errors[field]
        ? "border-[var(--red)] focus:border-[var(--red)]"
        : "border-white/10 focus:border-[var(--orange)]"
    }`;

  return (
    <section className="relative z-10 pt-6 max-w-md mx-auto">
      <BackButton onClick={onBack} label="Volver" />
      <h2 className="text-2xl mt-4 mb-1 text-center" style={{ fontFamily: "Georgia, serif", fontWeight: 800 }}>
        Datos de entrega
      </h2>
      <p className="text-center text-[var(--cream)]/50 text-sm mb-6">Necesitamos esto para que llegue caliente</p>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Nombre completo" error={touched.name && errors.name}>
          <input
            className={fieldClass("name")}
            placeholder="Ej: Camila Soto"
            value={values.name}
            onChange={(e) => handleChange("name", e.target.value)}
            onBlur={() => handleBlur("name")}
          />
        </Field>

        <Field label="Teléfono de contacto" error={touched.phone && errors.phone}>
          <input
            className={fieldClass("phone")}
            placeholder="Ej: +56 9 1234 5678"
            inputMode="tel"
            value={values.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            onBlur={() => handleBlur("phone")}
          />
        </Field>

        <Field label="Dirección" error={touched.address && errors.address}>
          <input
            className={fieldClass("address")}
            placeholder="Calle, número, depto/casa"
            value={values.address}
            onChange={(e) => handleChange("address", e.target.value)}
            onBlur={() => handleBlur("address")}
          />
        </Field>

        <Field label="Comuna / sector" error={touched.comuna && errors.comuna}>
          <input
            className={fieldClass("comuna")}
            placeholder="Ej: Providencia"
            value={values.comuna}
            onChange={(e) => handleChange("comuna", e.target.value)}
            onBlur={() => handleBlur("comuna")}
          />
        </Field>

        <Field label="Notas de entrega (opcional)">
          <textarea
            className={fieldClass("notes") + " resize-none h-20"}
            placeholder="Ej: timbre malo, dejar en conserjería"
            value={values.notes}
            onChange={(e) => handleChange("notes", e.target.value)}
          />
        </Field>

        <button
          type="submit"
          className="w-full bg-[var(--red)] hover:bg-[var(--orange)] transition-colors font-bold py-3.5 rounded-full flex items-center justify-center gap-2 mt-2"
        >
          <Check size={18} /> Confirmar pedido delivery
        </button>
      </form>
    </section>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[var(--cream)]/60 uppercase tracking-wide mb-1.5 block">{label}</span>
      {children}
      {error && <span className="text-[11px] text-[var(--red)] mt-1 block">{error}</span>}
    </label>
  );
}

/* ============================ CONFIRMATION SCREEN =========================== */

function ConfirmationScreen({ order, onNewOrder }) {
  return (
    <section className="relative z-10 pt-10 max-w-sm mx-auto text-center">
      <div className="w-16 h-16 rounded-full bg-[var(--red)]/20 border border-[var(--red)] flex items-center justify-center mx-auto mb-5">
        <Check size={28} className="text-[var(--orange)]" />
      </div>
      <h2 className="text-2xl" style={{ fontFamily: "Georgia, serif", fontWeight: 800 }}>
        ¡Pedido enviado a la cocina!
      </h2>
      <p className="text-[var(--cream)]/55 text-sm mt-2">
        {order.type === "local"
          ? `Tu comanda llegará a la mesa ${order.table}.`
          : "Tu comanda va en camino a preparación para delivery."}
      </p>

      <KitchenTicket order={order} />

      <button
        onClick={onNewOrder}
        className="w-full mt-6 bg-white/10 hover:bg-white/15 transition-colors font-bold py-3 rounded-full flex items-center justify-center gap-2"
      >
        Hacer otro pedido <ChevronRight size={16} />
      </button>
    </section>
  );
}

/* signature element: comanda perforada, reutilizada en confirmación y dashboard */
function KitchenTicket({ order, compact = false, statusBadge }) {
  return (
    <div
      className={`relative bg-[var(--cream)] text-[var(--black)] rounded-xl text-left mt-6 ${
        compact ? "p-4" : "p-5"
      }`}
      style={{
        backgroundImage:
          "repeating-linear-gradient(90deg, transparent, transparent 7px, rgba(14,11,10,0.06) 7px, rgba(14,11,10,0.06) 8px)",
      }}
    >
      <div className="flex items-center justify-between border-b border-dashed border-black/20 pb-2 mb-2">
        <span className="font-mono font-bold text-sm tracking-wider">{order.ticket}</span>
        <span
          className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
            order.type === "local" ? "bg-[var(--red)]/15 text-[var(--red)]" : "bg-[var(--orange)]/20 text-[#9a4a00]"
          }`}
        >
          {order.type === "local" ? <UtensilsCrossed size={11} /> : <Bike size={11} />}
          {order.type === "local" ? `Mesa ${order.table}` : "Delivery"}
        </span>
      </div>

      {order.type === "delivery" && order.delivery && (
        <div className="text-[11px] text-black/60 mb-2 leading-relaxed">
          <p className="font-semibold text-black/80">{order.delivery.name}</p>
          <p>
            {order.delivery.address}, {order.delivery.comuna}
          </p>
          <p>{order.delivery.phone}</p>
        </div>
      )}

      <ul className="space-y-1 text-sm">
        {order.items.map((it) => (
          <li key={it.id} className="flex justify-between gap-2">
            <span className="font-mono">
              {it.qty}× {it.name}
            </span>
            <span className="font-mono text-black/50">{CLP(it.price * it.qty)}</span>
          </li>
        ))}
      </ul>

      <div className="flex justify-between items-center border-t border-dashed border-black/20 mt-2 pt-2">
        <span className="text-xs font-bold uppercase tracking-wide">Total</span>
        <span className="font-mono font-bold">{CLP(order.total)}</span>
      </div>

      {statusBadge}

      {/* perforaciones decorativas */}
      <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[var(--black)]" />
      <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[var(--black)]" />
    </div>
  );
}

/* =============================== KITCHEN DASHBOARD ============================ */

function KitchenDashboard({ orders, onAdvance, onClose }) {
  const statusStyle = {
    "recibido": { color: "text-[var(--orange)]", label: "Recibido" },
    "en preparación": { color: "text-yellow-400", label: "En preparación" },
    "listo": { color: "text-green-400", label: "Listo" },
    "entregado": { color: "text-[var(--cream)]/40", label: "Entregado" },
  };

  const active = orders.filter((o) => o.status !== "entregado");
  const done = orders.filter((o) => o.status === "entregado");

  return (
    <main className="relative z-10 max-w-5xl mx-auto px-4 pb-20 pt-6">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-2xl flex items-center gap-2" style={{ fontFamily: "Georgia, serif", fontWeight: 800 }}>
          <Bell size={20} className="text-[var(--orange)]" /> Cocina — en vivo
        </h2>
        <button onClick={onClose} className="sm:hidden p-2 rounded-full hover:bg-white/10" aria-label="Cerrar vista cocina">
          <X size={18} />
        </button>
      </div>
      <p className="text-[var(--cream)]/50 text-sm mb-6">
        Los pedidos de salón y delivery convergen aquí en orden de llegada. Toca una comanda para avanzar su estado.
      </p>

      {orders.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-white/15 rounded-2xl">
          <Clock size={28} className="mx-auto text-[var(--cream)]/30 mb-3" />
          <p className="text-[var(--cream)]/40 text-sm">Aún no llegan pedidos. Haz uno desde el menú.</p>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {active.map((o) => (
                <button key={o.id} onClick={() => onAdvance(o.id)} className="text-left">
                  <KitchenTicket
                    order={o}
                    statusBadge={
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-dashed border-black/20">
                        <span className={`text-xs font-bold uppercase tracking-wide ${statusStyle[o.status].color}`}>
                          ● {statusStyle[o.status].label}
                        </span>
                        <span className="text-[10px] text-black/40 flex items-center gap-1">
                          Avanzar <ChevronRight size={12} />
                        </span>
                      </div>
                    }
                  />
                </button>
              ))}
            </div>
          )}

          {done.length > 0 && (
            <>
              <p className="text-xs uppercase tracking-widest text-[var(--cream)]/40 mb-3">Entregados</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 opacity-50">
                {done.map((o) => (
                  <KitchenTicket key={o.id} order={o} compact />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}
