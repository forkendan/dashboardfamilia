import React, { useMemo, useState } from 'react';
import { Package, Plus, Search } from 'lucide-react';
import { InventoryProduct } from '../types/market';
import { formatCurrency, formatNumber, formatShortDate } from '../utils/format';

interface InventoryViewProps {
  products: InventoryProduct[];
  onQuickRestock: (productId: string, units: number) => void;
  onOpenAddInventory: () => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  onQuickRestock,
  onOpenAddInventory,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['Todas', ...unique];
  }, [products]);

  const sortedProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...products]
      .filter(
        (p) => categoryFilter === 'Todas' || p.category === categoryFilter
      )
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.supplierName.toLowerCase().includes(q)
      )
      .sort((a, b) => b.entriesCount - a.entriesCount);
  }, [products, search, categoryFilter]);

  const totalEntries = products.reduce((s, p) => s + p.entriesCount, 0);
  const totalUnitsEntered = products.reduce(
    (s, p) => s + p.totalUnitsEntered,
    0
  );
  const totalStockValue = products.reduce(
    (s, p) => s + p.currentStock * p.unitCost,
    0
  );
  const maxEntries = sortedProducts[0]?.entriesCount || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Inventario · Análisis de Rotación de Entradas
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Productos de Inventario Más Ingresados
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Frecuencia de ingreso por mercancía, volumen acumulado, costo
            unitario y disponibilidad actual en almacén.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddInventory}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Ingreso de Inventario</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total de ingresos registrados</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {formatNumber(totalEntries)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Recepciones acumuladas en catálogo
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">
            Unidades totales ingresadas
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {formatNumber(totalUnitsEntered)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Volumen histórico recibido de proveedores
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Valor del stock actual</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {formatCurrency(totalStockValue)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Valuado a costo unitario de compra
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar SKU, producto o proveedor..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {sortedProducts.length === 0 ? (
          <div className="p-10 text-center">
            <Package className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="mt-2 text-sm font-medium text-slate-900">
              No se encontraron productos
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Ajusta tu búsqueda o registra un nuevo producto de ejemplo.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Producto / SKU</th>
                  <th className="py-3 px-4">Frecuencia de Ingreso</th>
                  <th className="py-3 px-4 text-right">Unidades Ingresadas</th>
                  <th className="py-3 px-4 text-right">Stock Actual</th>
                  <th className="py-3 px-4 text-right">Costo / Venta</th>
                  <th className="py-3 px-4 text-right">Acción rápida</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedProducts.map((product) => {
                  const pct = Math.round(
                    (product.entriesCount / maxEntries) * 100
                  );
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          <span className="font-mono">{product.sku}</span> ·{' '}
                          {product.category} · {product.supplierName}
                        </p>
                      </td>
                      <td className="py-3 px-4 min-w-[180px]">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {product.entriesCount} veces ingresado
                          </span>
                          <span className="text-slate-500 text-[11px]">
                            Últ. {formatShortDate(product.lastEntryDate)}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-700 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {formatNumber(product.totalUnitsEntered)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <span
                          className={`font-semibold ${
                            product.currentStock < 40
                              ? 'text-amber-700'
                              : 'text-slate-900'
                          }`}
                        >
                          {formatNumber(product.currentStock)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                        {formatCurrency(product.unitCost)} /{' '}
                        <span className="font-semibold text-slate-900">
                          {formatCurrency(product.salePrice)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onQuickRestock(product.id, 24)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          +24 uds ingreso
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
