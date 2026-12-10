import React, { useMemo, useState } from 'react';
import { Plus, Search, Truck } from 'lucide-react';
import { SupplierPayment, SupplierPaymentStatus } from '../types/market';
import { formatCurrency, formatShortDate } from '../utils/format';

interface SuppliersViewProps {
  payments: SupplierPayment[];
  onMarkAsPaid: (paymentId: string) => void;
  onOpenAddSupplier: () => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  payments,
  onMarkAsPaid,
  onOpenAddSupplier,
}) => {
  const [statusFilter, setStatusFilter] = useState<
    'Todos' | SupplierPaymentStatus
  >('Todos');
  const [search, setSearch] = useState('');

  const totals = useMemo(() => {
    const paid = payments
      .filter((p) => p.status === 'Pagado')
      .reduce((s, p) => s + p.amount, 0);
    const scheduled = payments
      .filter((p) => p.status === 'Programado')
      .reduce((s, p) => s + p.amount, 0);
    const pending = payments
      .filter((p) => p.status === 'Pendiente')
      .reduce((s, p) => s + p.amount, 0);
    return { paid, scheduled, pending };
  }, [payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments
      .filter((p) => statusFilter === 'Todos' || p.status === statusFilter)
      .filter(
        (p) =>
          !q ||
          p.supplierName.toLowerCase().includes(q) ||
          p.invoiceNumber.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
  }, [payments, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Cuentas por Pagar · Abastecimiento
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Pago a Proveedores
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Control de facturas recibidas, fechas de vencimiento, métodos de
            dispersión y liquidaciones realizadas.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddSupplier}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Factura de Proveedor</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pagos liquidados</p>
          <p className="mt-1.5 text-2xl font-semibold text-emerald-700 font-mono tabular-nums">
            {formatCurrency(totals.paid)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Facturas cubiertas en el periodo
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pagos programados</p>
          <p className="mt-1.5 text-2xl font-semibold text-blue-700 font-mono tabular-nums">
            {formatCurrency(totals.scheduled)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Con fecha de dispersión asignada
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pendientes inmediatos</p>
          <p className="mt-1.5 text-2xl font-semibold text-amber-700 font-mono tabular-nums">
            {formatCurrency(totals.pending)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Por autorizar y ejecutar pago
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['Todos', 'Pendiente', 'Programado', 'Pagado'] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar proveedor o folio..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Supplier Invoices Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Truck className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="mt-2 text-sm font-medium text-slate-900">
              No hay pagos con este filtro
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Agrega una factura de ejemplo o selecciona otra pestaña de estado.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Proveedor</th>
                  <th className="py-3 px-4">Factura</th>
                  <th className="py-3 px-4">Método de Pago</th>
                  <th className="py-3 px-4">Vencimiento / Pago</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {item.supplierName}
                      </p>
                      <p className="text-xs text-slate-500">{item.category}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700">
                      {item.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {item.paymentMethod}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-600">
                      {item.status === 'Pagado' && item.paymentDate
                        ? `Pagado ${formatShortDate(item.paymentDate)}`
                        : `Vence ${formatShortDate(item.dueDate)}`}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-medium ${
                          item.status === 'Pagado'
                            ? 'text-emerald-700'
                            : item.status === 'Programado'
                            ? 'text-blue-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.status === 'Pagado' ? (
                        <span className="text-xs text-slate-400">
                          Liquidado
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onMarkAsPaid(item.id)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Registrar Pago
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
