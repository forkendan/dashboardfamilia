import React, { useMemo, useState } from 'react';
import { Award, Plus, Search } from 'lucide-react';
import { LoyaltyCustomer } from '../types/market';
import {
  DEFAULT_LOYALTY_REWARD_POINTS,
  LOYALTY_TARGET_PRODUCTS,
} from '../data/sampleData';
import { formatCurrency, formatNumber, formatShortDate } from '../utils/format';

interface LoyaltyViewProps {
  customers: LoyaltyCustomer[];
  onAssignPoints: (customerId: string, pointsToAdd: number) => void;
  onIncrementProducts: (customerId: string, delta: number) => void;
  onOpenAddCustomer: () => void;
}

type LoyaltyFilter = 'all' | 'eligible' | 'pending' | 'assigned' | 'progress';

export const LoyaltyView: React.FC<LoyaltyViewProps> = ({
  customers,
  onAssignPoints,
  onIncrementProducts,
  onOpenAddCustomer,
}) => {
  const [filter, setFilter] = useState<LoyaltyFilter>('all');
  const [search, setSearch] = useState('');
  const [customPointsMap, setCustomPointsMap] = useState<Record<string, number>>(
    {}
  );
  const [editingPointsId, setEditingPointsId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const eligible = customers.filter(
      (c) => c.productsCount >= LOYALTY_TARGET_PRODUCTS
    );
    const pending = eligible.filter(
      (c) => c.pointsStatus === 'Pendiente de Asignar'
    );
    const assigned = customers.filter(
      (c) => c.pointsStatus === 'Puntos Asignados'
    );
    const totalPoints = customers.reduce((sum, c) => sum + c.loyaltyPoints, 0);
    return {
      total: customers.length,
      eligibleCount: eligible.length,
      pendingCount: pending.length,
      assignedCount: assigned.length,
      totalPoints,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...customers]
      .filter((c) => {
        if (filter === 'eligible')
          return c.productsCount >= LOYALTY_TARGET_PRODUCTS;
        if (filter === 'pending')
          return (
            c.productsCount >= LOYALTY_TARGET_PRODUCTS &&
            c.pointsStatus === 'Pendiente de Asignar'
          );
        if (filter === 'assigned') return c.pointsStatus === 'Puntos Asignados';
        if (filter === 'progress')
          return c.productsCount < LOYALTY_TARGET_PRODUCTS;
        return true;
      })
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.preferredCategory.toLowerCase().includes(q)
      )
      .sort((a, b) => b.productsCount - a.productsCount);
  }, [customers, filter, search]);

  const handleConfirmAssign = (customer: LoyaltyCustomer) => {
    const pts =
      customPointsMap[customer.id] ??
      Math.max(DEFAULT_LOYALTY_REWARD_POINTS, customer.productsCount * 10);
    onAssignPoints(customer.id, pts);
    setEditingPointsId(null);
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Menú: Lealtad · Regla de 50 Productos
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Programa de Lealtad (Meta: 50 Productos)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Identifica a las personas que ya cumplieron con 50 o más productos
            comprados para asignarles sus puntos de lealtad.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddCustomer}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Ingresar Cliente de Ejemplo</span>
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">
            Clientes con 50+ productos
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {stats.eligibleCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            De {stats.total} clientes registrados
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">
            Pendientes por asignar puntos
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-blue-700 font-mono tabular-nums">
            {stats.pendingCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Listos para acreditación inmediata
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Clientes ya bonificados</p>
          <p className="mt-1.5 text-2xl font-semibold text-emerald-700 font-mono tabular-nums">
            {stats.assignedCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Puntos acreditados en cuenta
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total puntos asignados</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {formatNumber(stats.totalPoints)} pts
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Canjeables en futuras compras POS
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'eligible', label: 'Con 50+ Productos' },
              { id: 'pending', label: 'Pendientes de Asignar' },
              { id: 'assigned', label: 'Puntos Asignados' },
              { id: 'progress', label: 'En Progreso (<50)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente, teléfono o categoría..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-10 text-center">
            <Award className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="mt-2 text-sm font-medium text-slate-900">
              No hay clientes con este criterio
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cambia el filtro o ingresa un nuevo cliente de ejemplo para
              evaluar su progreso hacia los 50 productos.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Progreso hacia 50 productos</th>
                  <th className="py-3 px-4 text-right">Gasto Acumulado</th>
                  <th className="py-3 px-4 text-right">Puntos Lealtad</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCustomers.map((customer) => {
                  const pct = Math.min(
                    100,
                    Math.round(
                      (customer.productsCount / LOYALTY_TARGET_PRODUCTS) * 100
                    )
                  );
                  const reachedTarget =
                    customer.productsCount >= LOYALTY_TARGET_PRODUCTS;
                  const suggestedPoints = Math.max(
                    DEFAULT_LOYALTY_REWARD_POINTS,
                    customer.productsCount * 10
                  );
                  const isEditing = editingPointsId === customer.id;

                  return (
                    <tr key={customer.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">
                          {customer.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {customer.phone} · {customer.preferredCategory} · Últ.{' '}
                          {formatShortDate(customer.lastPurchaseDate)}
                        </p>
                      </td>

                      <td className="py-3 px-4 min-w-[210px]">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {customer.productsCount} / {LOYALTY_TARGET_PRODUCTS}{' '}
                            productos
                          </span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              reachedTarget ? 'bg-emerald-600' : 'bg-blue-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {formatCurrency(customer.totalSpent)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {formatNumber(customer.loyaltyPoints)} pts
                      </td>

                      <td className="py-3 px-4">
                        {customer.pointsStatus === 'Pendiente de Asignar' && (
                          <span className="text-xs font-medium text-blue-700">
                            Pendiente de Asignar (50+ cumplido)
                          </span>
                        )}
                        {customer.pointsStatus === 'Puntos Asignados' && (
                          <span className="text-xs font-medium text-emerald-700">
                            Puntos Asignados
                          </span>
                        )}
                        {customer.pointsStatus === 'En Progreso' && (
                          <span className="text-xs text-slate-500">
                            Faltan{' '}
                            {LOYALTY_TARGET_PRODUCTS - customer.productsCount}{' '}
                            productos
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="number"
                                min={50}
                                step={50}
                                value={
                                  customPointsMap[customer.id] ??
                                  suggestedPoints
                                }
                                onChange={(e) =>
                                  setCustomPointsMap((prev) => ({
                                    ...prev,
                                    [customer.id]: Math.max(
                                      0,
                                      Number(e.target.value)
                                    ),
                                  }))
                                }
                                className="w-20 px-2 py-1 text-xs font-mono tabular-nums border border-slate-300 rounded-md text-right"
                              />
                              <button
                                type="button"
                                onClick={() => handleConfirmAssign(customer)}
                                className="px-2.5 py-1 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md whitespace-nowrap cursor-pointer"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPointsId(null)}
                                className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : reachedTarget &&
                            customer.pointsStatus === 'Pendiente de Asignar' ? (
                            <button
                              type="button"
                              onClick={() => setEditingPointsId(customer.id)}
                              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Asignar Puntos
                            </button>
                          ) : reachedTarget ? (
                            <button
                              type="button"
                              onClick={() => setEditingPointsId(customer.id)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Bonificar Extra
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onIncrementProducts(customer.id, 5)
                              }
                              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              +5 Productos
                            </button>
                          )}
                        </div>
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
