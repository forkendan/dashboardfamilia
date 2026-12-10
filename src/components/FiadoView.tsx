import React, { useMemo, useState } from 'react';
import { CreditCard, Plus, Search } from 'lucide-react';
import { FiadoPaymentMethod, FiadoRecord } from '../types/market';
import { formatCurrency, formatShortDate } from '../utils/format';

interface FiadoViewProps {
  records: FiadoRecord[];
  onRegisterPayment: (
    recordId: string,
    amount: number,
    method: FiadoPaymentMethod
  ) => void;
  onOpenAddFiado: () => void;
}

type FiadoFilter = 'all' | 'active' | 'overdue' | 'settled';

export const FiadoView: React.FC<FiadoViewProps> = ({
  records,
  onRegisterPayment,
  onOpenAddFiado,
}) => {
  const [filter, setFilter] = useState<FiadoFilter>('all');
  const [search, setSearch] = useState('');
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState<number>(50);
  const [payMethod, setPayMethod] =
    useState<FiadoPaymentMethod>('Efectivo');

  const summary = useMemo(() => {
    const totalCredit = records.reduce((s, r) => s + r.totalCredit, 0);
    const totalPaid = records.reduce((s, r) => s + r.paidAmount, 0);
    const totalRemaining = records.reduce((s, r) => s + r.remainingDebt, 0);
    const activeCount = records.filter((r) => r.remainingDebt > 0).length;
    const overdueCount = records.filter((r) => r.status === 'Vencido').length;
    return {
      totalCredit,
      totalPaid,
      totalRemaining,
      activeCount,
      overdueCount,
    };
  }, [records]);

  const methodBreakdown = useMemo(() => {
    const methods: FiadoPaymentMethod[] = [
      'Efectivo',
      'Transferencia',
      'QR / Pago Móvil',
      'Tarjeta',
    ];
    return methods.map((method) => {
      const matching = records.filter((r) => r.paymentMethod === method);
      return {
        method,
        debtors: matching.length,
        collected: matching.reduce((s, r) => s + r.paidAmount, 0),
        pending: matching.reduce((s, r) => s + r.remainingDebt, 0),
      };
    });
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .filter((r) => {
        if (filter === 'active') return r.remainingDebt > 0;
        if (filter === 'overdue') return r.status === 'Vencido';
        if (filter === 'settled') return r.remainingDebt === 0;
        return true;
      })
      .filter(
        (r) =>
          !q ||
          r.customerName.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q) ||
          r.paymentMethod.toLowerCase().includes(q)
      )
      .sort((a, b) => b.remainingDebt - a.remainingDebt);
  }, [records, filter, search]);

  const startPaying = (rec: FiadoRecord) => {
    setPayingId(rec.id);
    setPayAmount(Math.min(50, rec.remainingDebt));
    setPayMethod(rec.paymentMethod);
  };

  const confirmPay = (rec: FiadoRecord) => {
    if (payAmount <= 0) return;
    onRegisterPayment(rec.id, Math.min(payAmount, rec.remainingDebt), payMethod);
    setPayingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Cartera de Crédito · Cuentas por Cobrar
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Control de Fiado: Quién Debe, Cuánto y Cómo Pagan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Seguimiento detallado de saldos pendientes, esquemas de abono y
            métodos de liquidación utilizados por tus clientes.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddFiado}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Nuevo Fiado</span>
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Saldo total por cobrar</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {formatCurrency(summary.totalRemaining)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {summary.activeCount} personas con deuda activa
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total ya abonado</p>
          <p className="mt-1.5 text-2xl font-semibold text-emerald-700 font-mono tabular-nums">
            {formatCurrency(summary.totalPaid)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            De {formatCurrency(summary.totalCredit)} otorgados
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Cuentas vencidas</p>
          <p className="mt-1.5 text-2xl font-semibold text-rose-700 font-mono tabular-nums">
            {summary.overdueCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Requieren recordatorio de abono
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Recuperación de cartera</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {summary.totalCredit > 0
              ? `${Math.round((summary.totalPaid / summary.totalCredit) * 100)}%`
              : '0%'}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Porcentaje cobrado del crédito total
          </p>
        </div>
      </div>

      {/* How they pay breakdown */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Cómo pagan sus cuentas de fiado
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {methodBreakdown.map((item) => (
            <div
              key={item.method}
              className="border border-slate-200 rounded-lg p-3.5"
            >
              <p className="text-xs font-medium text-slate-700">
                {item.method}
              </p>
              <p className="mt-1.5 text-lg font-semibold text-slate-900 font-mono tabular-nums">
                {formatCurrency(item.collected)}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {item.debtors} clientes · Por cobrar:{' '}
                <span className="font-mono tabular-nums">
                  {formatCurrency(item.pending)}
                </span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Filter & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'active', label: 'Con Saldo Pendiente' },
              { id: 'overdue', label: 'Vencidos' },
              { id: 'settled', label: 'Liquidados' },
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
            placeholder="Buscar persona o forma de pago..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Debtors Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center">
            <CreditCard className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="mt-2 text-sm font-medium text-slate-900">
              Sin registros en esta vista
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cambia el filtro o agrega una nueva cuenta fiada.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Persona que debe</th>
                  <th className="py-3 px-4">Cómo paga</th>
                  <th className="py-3 px-4 text-right">Crédito Total</th>
                  <th className="py-3 px-4 text-right">Abonado</th>
                  <th className="py-3 px-4 text-right">Cuánto Debe</th>
                  <th className="py-3 px-4">Estado / Vencimiento</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((rec) => {
                  const isPaying = payingId === rec.id;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">
                          {rec.customerName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {rec.phone} · {rec.paymentHistory.length} abonos
                          registrados
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm text-slate-900">
                          {rec.paymentMethod}
                        </p>
                        <p className="text-xs text-slate-500">
                          {rec.paymentSchedule}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                        {formatCurrency(rec.totalCredit)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                        {formatCurrency(rec.paidAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {formatCurrency(rec.remainingDebt)}
                      </td>
                      <td className="py-3 px-4">
                        <p
                          className={`text-xs font-medium ${
                            rec.status === 'Vencido'
                              ? 'text-rose-700'
                              : rec.status === 'Por vencer'
                              ? 'text-amber-700'
                              : rec.status === 'Liquidado'
                              ? 'text-emerald-700'
                              : 'text-slate-700'
                          }`}
                        >
                          {rec.status}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">
                          Vence {formatShortDate(rec.dueDate)}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {rec.remainingDebt === 0 ? (
                          <span className="text-xs text-slate-400">
                            Cuenta saldada
                          </span>
                        ) : isPaying ? (
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <input
                              type="number"
                              min={1}
                              max={rec.remainingDebt}
                              step={1}
                              value={payAmount}
                              onChange={(e) =>
                                setPayAmount(Number(e.target.value))
                              }
                              className="w-20 px-2 py-1 text-xs font-mono tabular-nums border border-slate-300 rounded-md text-right"
                            />
                            <select
                              value={payMethod}
                              onChange={(e) =>
                                setPayMethod(
                                  e.target.value as FiadoPaymentMethod
                                )
                              }
                              className="px-2 py-1 text-xs border border-slate-300 rounded-md bg-white"
                            >
                              <option value="Efectivo">Efectivo</option>
                              <option value="Transferencia">
                                Transferencia
                              </option>
                              <option value="QR / Pago Móvil">QR</option>
                              <option value="Tarjeta">Tarjeta</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => confirmPay(rec)}
                              className="px-2.5 py-1 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                            >
                              Aplicar
                            </button>
                            <button
                              type="button"
                              onClick={() => setPayingId(null)}
                              className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startPaying(rec)}
                            className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Registrar Abono
                          </button>
                        )}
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
