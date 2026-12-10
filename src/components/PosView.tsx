import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import {
  InventoryProduct,
  LoyaltyCustomer,
  PosPaymentMethod,
  PosTransaction,
  PosTransactionItem,
} from '../types/market';
import { formatCurrency } from '../utils/format';

interface PosViewProps {
  products: InventoryProduct[];
  customers: LoyaltyCustomer[];
  transactions: PosTransaction[];
  onCompleteSale: (payload: {
    customerId: string | null;
    customerName: string;
    items: PosTransactionItem[];
    paymentMethod: PosPaymentMethod;
  }) => void;
}

export const PosView: React.FC<PosViewProps> = ({
  products,
  customers,
  transactions,
  onCompleteSale,
}) => {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<PosTransactionItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] =
    useState<PosPaymentMethod>('Efectivo');
  const [lastSaleNotice, setLastSaleNotice] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const addToCart = (product: InventoryProduct) => {
    if (product.currentStock <= 0) return;
    setLastSaleNotice(null);
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) return prev;
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.salePrice,
        },
      ];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const product = products.find((p) => p.id === productId);
          const maxStock = product ? product.currentStock : 999;
          const nextQty = Math.min(maxStock, item.quantity + delta);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = cart.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const customer = customers.find((c) => c.id === selectedCustomerId);
    const customerName = customer ? customer.name : 'Público General';

    onCompleteSale({
      customerId: customer ? customer.id : null,
      customerName,
      items: cart,
      paymentMethod,
    });

    setLastSaleNotice(
      `Venta procesada (${formatCurrency(totalAmount)} · ${paymentMethod}). Stock descontado${
        customer ? ` y +${totalItems} productos sumados a ${customer.name}` : ''
      }.`
    );
    setCart([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-medium text-slate-500">
          Operación Comercial · Flujo del Punto de Venta
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          Punto de Venta (POS): Cómo Funciona y Simulador en Vivo
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Cada cobro en caja descuenta stock automáticamente, acumula productos
          hacia la meta de 50 en Lealtad y registra créditos en Fiado si aplica.
        </p>
      </div>

      {/* 4-Step Mechanism Explainer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-mono text-blue-700 font-semibold">
            01. Escaneo y Selección
          </p>
          <p className="mt-1.5 text-sm font-medium text-slate-900">
            Captura rápida de artículos
          </p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            El cajero selecciona productos por SKU o nombre con validación en
            tiempo real del stock disponible.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-mono text-blue-700 font-semibold">
            02. Vínculo a Lealtad
          </p>
          <p className="mt-1.5 text-sm font-medium text-slate-900">
            Conteo hacia 50 productos
          </p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Al asociar un cliente frecuente, las piezas compradas suman directo
            a su contador para desbloquear puntos.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-mono text-blue-700 font-semibold">
            03. Método de Cobro
          </p>
          <p className="mt-1.5 text-sm font-medium text-slate-900">
            Contado o crédito fiado
          </p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Acepta Efectivo, Tarjeta, Transferencia o Fiado (generando deuda
            automática en Cuentas por Cobrar).
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-mono text-blue-700 font-semibold">
            04. Impacto en Inventario
          </p>
          <p className="mt-1.5 text-sm font-medium text-slate-900">
            Descuento y ticket digital
          </p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Emite folio único, actualiza las existencias en almacén y alimenta
            los indicadores del dashboard.
          </p>
        </div>
      </div>

      {/* Live POS Terminal Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Product Catalog */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">
              Catálogo de Productos (Clic para agregar al ticket)
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar SKU o producto..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                disabled={product.currentStock <= 0}
                onClick={() => addToCart(product)}
                className="text-left p-3.5 border border-slate-200 rounded-lg hover:border-blue-600 hover:bg-blue-50/30 transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    <span className="font-mono">{product.sku}</span> · Stock:{' '}
                    <span className="font-mono tabular-nums">
                      {product.currentStock}
                    </span>
                  </p>
                </div>
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 shrink-0">
                  {formatCurrency(product.salePrice)}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Active Ticket */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-blue-700" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Ticket Activo en Caja
                </h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {totalItems} artículos
              </span>
            </div>

            {lastSaleNotice && (
              <div className="mt-3 p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
                {lastSaleNotice}
              </div>
            )}

            {/* Customer Selector */}
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Cliente (para sumar productos a Lealtad o Fiado)
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="">Público General (Sin registro)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.productsCount}/50 productos)
                  </option>
                ))}
              </select>
            </div>

            {/* Cart Items */}
            <div className="mt-4 divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Selecciona productos del catálogo izquierdo para simular una
                  venta en caja.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.productId}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900 truncate">
                        {item.productName}
                      </p>
                      <p className="text-slate-500 font-mono tabular-nums">
                        {formatCurrency(item.unitPrice)} c/u
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, -1)}
                        aria-label="Restar unidad"
                        className="p-1 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-mono tabular-nums font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, 1)}
                        aria-label="Sumar unidad"
                        className="p-1 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="w-16 text-right font-mono tabular-nums font-semibold text-slate-900 shrink-0">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateQty(item.productId, -item.quantity)
                      }
                      aria-label="Quitar artículo"
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-700 mb-2">
                Forma de pago
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  ['Efectivo', 'Tarjeta', 'Transferencia', 'Fiado'] as const
                ).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      paymentMethod === method
                        ? 'border-blue-700 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-600">
                Total a cobrar
              </span>
              <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                {formatCurrency(totalAmount)}
              </span>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handleCheckout}
              className="w-full py-2.5 px-4 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Procesar Venta en POS
            </button>
          </div>
        </section>
      </div>

      {/* Recent POS Transactions Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Últimos Movimientos Registrados por el POS
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {transactions.length} tickets recientes
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Folio / Fecha</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Detalle de artículos</th>
                <th className="py-3 px-4">Método de Pago</th>
                <th className="py-3 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4">
                    <p className="font-mono font-medium text-slate-900">
                      {tx.folio}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {tx.timestamp} · {tx.cashier}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-slate-900">
                    {tx.customerName}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {tx.items
                      .map((i) => `${i.quantity}x ${i.productName}`)
                      .join(', ')}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-medium ${
                        tx.paymentMethod === 'Fiado'
                          ? 'text-amber-700'
                          : 'text-slate-700'
                      }`}
                    >
                      {tx.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {formatCurrency(tx.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
