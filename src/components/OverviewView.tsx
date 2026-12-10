import React from 'react';
import {
  ArrowRight,
  Award,
  CreditCard,
  PackageCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { MarketDataset, NavSection } from '../types/market';
import { LOYALTY_TARGET_PRODUCTS } from '../data/sampleData';
import { formatCurrency, formatNumber } from '../utils/format';

interface OverviewViewProps {
  data: MarketDataset;
  onNavigate: (section: NavSection) => void;
  onOpenSampleModal: (
    defaultTab?: 'loyalty' | 'inventory' | 'fiado' | 'supplier'
  ) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  data,
  onNavigate,
  onOpenSampleModal,
}) => {
  const eligibleCustomers = data.loyaltyCustomers.filter(
    (c) => c.productsCount >= LOYALTY_TARGET_PRODUCTS
  );
  const pendingPointsCustomers = eligibleCustomers.filter(
    (c) => c.pointsStatus === 'Pendiente de Asignar'
  );
  const totalLoyaltyPoints = data.loyaltyCustomers.reduce(
    (sum, c) => sum + c.loyaltyPoints,
    0
  );

  const sortedInventory = [...data.inventoryProducts].sort(
    (a, b) => b.entriesCount - a.entriesCount
  );
  const top5Inventory = sortedInventory.slice(0, 5);
  const maxEntries = top5Inventory[0]?.entriesCount || 1;
  const totalInventoryEntries = data.inventoryProducts.reduce(
    (sum, p) => sum + p.entriesCount,
    0
  );

  const activeDebtors = data.fiadoRecords.filter((f) => f.remainingDebt > 0);
  const totalFiadoOwed = activeDebtors.reduce(
    (sum, f) => sum + f.remainingDebt,
    0
  );
  const totalFiadoCollected = data.fiadoRecords.reduce(
    (sum, f) => sum + f.paidAmount,
    0
  );

  const fiadoPaymentBreakdown = (
    ['Efectivo', 'Transferencia', 'QR / Pago Móvil', 'Tarjeta'] as const
  ).map((method) => {
    const records = data.fiadoRecords.filter((f) => f.paymentMethod === method);
    const amountPaid = records.reduce((s, r) => s + r.paidAmount, 0);
    const amountOwed = records.reduce((s, r) => s + r.remainingDebt, 0);
    return {
      method,
      count: records.length,
      amountPaid,
      amountOwed,
    };
  });

  const totalPosSales = data.posTransactions.reduce(
    (sum, t) => sum + t.total,
    0
  );
  const avgTicket =
    data.posTransactions.length > 0
      ? totalPosSales / data.posTransactions.length
      : 0;

  const suppliersPaid = data.supplierPayments
    .filter((s) => s.status === 'Pagado')
    .reduce((sum, s) => sum + s.amount, 0);
  const suppliersPending = data.supplierPayments
    .filter((s) => s.status !== 'Pagado')
    .reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="space-y-8">
      {/* Executive Header Strip */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Inteligencia de Mercado · Operación Comercial Integral
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 text-balance">
            Propuesta de Inteligencia de Mercado
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Vista unificada del comportamiento de compra, clientes elegibles a
            lealtad por 50 productos, rotación de inventario ingresado, cartera
            de fiado, flujo del punto de venta y compromisos con proveedores.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Abrir Simulador POS
          </button>
          <button
            type="button"
            onClick={() => onOpenSampleModal('loyalty')}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ingresar Datos de Ejemplo
          </button>
        </div>
      </div>

      {/* 5-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('loyalty')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Lealtad (50+ prod.)</span>
            <Award className="w-4 h-4 text-blue-700" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {eligibleCustomers.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {pendingPointsCustomers.length} pendientes de puntos ·{' '}
            {formatNumber(totalLoyaltyPoints)} pts otorgados
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Ingresos Inventario</span>
            <PackageCheck className="w-4 h-4 text-slate-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {formatNumber(totalInventoryEntries)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {data.inventoryProducts.length} SKUs monitoreados
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('fiado')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Cartera Fiado</span>
            <CreditCard className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {formatCurrency(totalFiadoOwed)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {activeDebtors.length} personas con saldo ·{' '}
            {formatCurrency(totalFiadoCollected)} cobrado
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pos')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Ventas POS</span>
            <ShoppingCart className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {formatCurrency(totalPosSales)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {data.posTransactions.length} tickets · prom.{' '}
            {formatCurrency(avgTicket)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('suppliers')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Pago a Proveedores</span>
            <Truck className="w-4 h-4 text-slate-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {formatCurrency(suppliersPaid)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {formatCurrency(suppliersPending)} por pagar / programado
          </p>
        </button>
      </div>

      {/* Main Intelligence Split: Top Inventory + Loyalty Eligible */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Top Entered Inventory Products */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Productos de inventario más ingresados
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Ranking por frecuencia de reabastecimiento y volumen total
                  registrado
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver inventario completo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {top5Inventory.map((product, index) => {
                const pct = Math.round(
                  (product.entriesCount / maxEntries) * 100
                );
                return (
                  <div key={product.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                      <div className="min-w-0 truncate">
                        <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                          0{index + 1}
                        </span>
                        <span className="font-medium text-slate-900">
                          {product.name}
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          · {product.category}
                        </span>
                      </div>
                      <div className="shrink-0 text-right font-mono text-xs tabular-nums text-slate-700">
                        <span className="font-semibold text-slate-900">
                          {product.entriesCount} ingresos
                        </span>
                        <span className="text-slate-400 mx-1.5">/</span>
                        <span>
                          {formatNumber(product.totalUnitsEntered)} uds
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-700 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Producto líder: {top5Inventory[0]?.name ?? 'Sin registros'}
            </span>
            <span className="font-mono tabular-nums">
              Stock actual top 5:{' '}
              {formatNumber(
                top5Inventory.reduce((s, p) => s + p.currentStock, 0)
              )}{' '}
              pzas
            </span>
          </div>
        </section>

        {/* Loyalty Priority Queue (>= 50 products) */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Lealtad · Meta de 50 productos
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Clientes que alcanzaron 50+ productos listos para asignar
                  puntos
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('loyalty')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ir a Lealtad</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-5 divide-y divide-slate-100">
              {eligibleCustomers.slice(0, 5).map((customer) => (
                <div
                  key={customer.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {customer.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {customer.productsCount} productos ·{' '}
                      {customer.preferredCategory}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {customer.pointsStatus === 'Pendiente de Asignar' ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('loyalty')}
                        className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Asignar puntos
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-emerald-700 font-mono tabular-nums">
                        {formatNumber(customer.loyaltyPoints)} pts asignados
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Umbral de calificación: 50 productos</span>
            <span className="font-medium text-slate-700 tabular-nums">
              {pendingPointsCustomers.length} por asignar ahora
            </span>
          </div>
        </section>
      </div>

      {/* Bottom Split: Fiado Payment Behavior & Supplier / POS Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Fiado Overview */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Fiado · Quién debe, cuánto debe y cómo pagan
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Distribución de cartera activa por método de pago utilizado
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('fiado')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Gestionar fiado</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Forma de pago</th>
                  <th className="py-2.5 px-4 text-right">Clientes</th>
                  <th className="py-2.5 px-4 text-right">Abonado</th>
                  <th className="py-2.5 pl-4 text-right">Saldo por cobrar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {fiadoPaymentBreakdown.map((row) => (
                  <tr key={row.method} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {row.method}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      {row.count}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700">
                      {formatCurrency(row.amountPaid)}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono tabular-nums font-medium text-slate-900">
                      {formatCurrency(row.amountOwed)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* POS & Supplier Summary */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Operación POS y Pago a Proveedores
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Flujo automatizado entre caja, inventario, lealtad y cuentas
                  por pagar
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('suppliers')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver proveedores</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-medium text-slate-500">
                  Cómo opera el POS
                </p>
                <ol className="mt-2.5 space-y-2 text-xs text-slate-700">
                  <li>
                    <span className="font-mono text-slate-400 mr-1.5">01.</span>
                    Escaneo de productos y cálculo en tiempo real
                  </li>
                  <li>
                    <span className="font-mono text-slate-400 mr-1.5">02.</span>
                    Vinculación al cliente (suma productos hacia meta de 50)
                  </li>
                  <li>
                    <span className="font-mono text-slate-400 mr-1.5">03.</span>
                    Cobro en Efectivo, Tarjeta, Transferencia o Fiado
                  </li>
                  <li>
                    <span className="font-mono text-slate-400 mr-1.5">04.</span>
                    Descuento inmediato de stock en inventario
                  </li>
                </ol>
              </div>

              <div className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Resumen a Proveedores
                  </p>
                  <div className="mt-3 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 text-xs">
                        Facturas pagadas
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-emerald-700">
                        {formatCurrency(suppliersPaid)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 text-xs">
                        Programadas / Pendientes
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-amber-700">
                        {formatCurrency(suppliersPending)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('suppliers')}
                  className="mt-4 w-full py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  Administrar pagos a proveedores
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
