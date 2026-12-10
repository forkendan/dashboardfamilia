import {
  Award,
  BarChart3,
  CreditCard,
  Download,
  Menu,
  PackageCheck,
  RotateCcw,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { FiadoView } from './components/FiadoView';
import { InventoryView } from './components/InventoryView';
import { LoyaltyView } from './components/LoyaltyView';
import { OverviewView } from './components/OverviewView';
import { PosView } from './components/PosView';
import { SampleEntryModal } from './components/SampleEntryModal';
import { SuppliersView } from './components/SuppliersView';
import {
  INITIAL_MARKET_DATA,
  LOYALTY_TARGET_PRODUCTS,
} from './data/sampleData';
import {
  FiadoPaymentMethod,
  FiadoSchedule,
  MarketDataset,
  NavSection,
  PosPaymentMethod,
  PosTransactionItem,
  SupplierPaymentMethod,
  SupplierPaymentStatus,
} from './types/market';

const STORAGE_KEY = 'pulso_comercial_market_v1';

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Inteligencia de Mercado', icon: BarChart3 },
  { id: 'loyalty', label: 'Lealtad (50 Productos)', icon: Award },
  { id: 'inventory', label: 'Inventario Más Ingresado', icon: PackageCheck },
  { id: 'fiado', label: 'Fiado y Cobranza', icon: CreditCard },
  { id: 'pos', label: 'Punto de Venta (POS)', icon: ShoppingCart },
  { id: 'suppliers', label: 'Pago a Proveedores', icon: Truck },
];

export default function App() {
  const [data, setData] = useState<MarketDataset>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as MarketDataset;
      }
    } catch {
      // Fallback to initial data
    }
    return INITIAL_MARKET_DATA;
  });

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [sampleModalTab, setSampleModalTab] = useState<
    'loyalty' | 'inventory' | 'fiado' | 'supplier'
  >('loyalty');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const pendingLoyaltyCount = data.loyaltyCustomers.filter(
    (c) =>
      c.productsCount >= LOYALTY_TARGET_PRODUCTS &&
      c.pointsStatus === 'Pendiente de Asignar'
  ).length;

  const todayIso = new Date().toISOString().slice(0, 10);

  const openSampleModal = (
    tab: 'loyalty' | 'inventory' | 'fiado' | 'supplier' = 'loyalty'
  ) => {
    setSampleModalTab(tab);
    setSampleModalOpen(true);
  };

  // Loyalty handlers
  const handleAssignPoints = (customerId: string, pointsToAdd: number) => {
    setData((prev) => ({
      ...prev,
      loyaltyCustomers: prev.loyaltyCustomers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              loyaltyPoints: c.loyaltyPoints + pointsToAdd,
              pointsStatus: 'Puntos Asignados',
            }
          : c
      ),
    }));
  };

  const handleIncrementCustomerProducts = (
    customerId: string,
    delta: number
  ) => {
    setData((prev) => ({
      ...prev,
      loyaltyCustomers: prev.loyaltyCustomers.map((c) => {
        if (c.id !== customerId) return c;
        const nextCount = c.productsCount + delta;
        const nextStatus =
          nextCount >= LOYALTY_TARGET_PRODUCTS &&
          c.pointsStatus === 'En Progreso'
            ? 'Pendiente de Asignar'
            : c.pointsStatus;
        return {
          ...c,
          productsCount: nextCount,
          pointsStatus: nextStatus,
          lastPurchaseDate: todayIso,
        };
      }),
    }));
  };

  const handleAddCustomer = (payload: {
    name: string;
    phone: string;
    productsCount: number;
    totalSpent: number;
    preferredCategory: string;
  }) => {
    const reachesGoal = payload.productsCount >= LOYALTY_TARGET_PRODUCTS;
    setData((prev) => ({
      ...prev,
      loyaltyCustomers: [
        {
          id: `cli-${Date.now()}`,
          name: payload.name,
          phone: payload.phone,
          productsCount: payload.productsCount,
          loyaltyPoints: 0,
          pointsStatus: reachesGoal ? 'Pendiente de Asignar' : 'En Progreso',
          lastPurchaseDate: todayIso,
          totalSpent: payload.totalSpent,
          preferredCategory: payload.preferredCategory,
        },
        ...prev.loyaltyCustomers,
      ],
    }));
  };

  // Inventory handlers
  const handleQuickRestock = (productId: string, units: number) => {
    setData((prev) => ({
      ...prev,
      inventoryProducts: prev.inventoryProducts.map((p) =>
        p.id === productId
          ? {
              ...p,
              entriesCount: p.entriesCount + 1,
              totalUnitsEntered: p.totalUnitsEntered + units,
              currentStock: p.currentStock + units,
              lastEntryDate: todayIso,
            }
          : p
      ),
    }));
  };

  const handleAddInventoryEntry = (payload: {
    productId: string | 'new';
    name: string;
    sku: string;
    category: string;
    unitsToAdd: number;
    unitCost: number;
    salePrice: number;
    supplierName: string;
  }) => {
    if (payload.productId !== 'new') {
      handleQuickRestock(payload.productId, payload.unitsToAdd);
      return;
    }

    setData((prev) => ({
      ...prev,
      inventoryProducts: [
        {
          id: `prod-${Date.now()}`,
          sku: payload.sku,
          name: payload.name,
          category: payload.category,
          entriesCount: 1,
          totalUnitsEntered: payload.unitsToAdd,
          currentStock: payload.unitsToAdd,
          unitCost: payload.unitCost,
          salePrice: payload.salePrice,
          supplierName: payload.supplierName,
          lastEntryDate: todayIso,
        },
        ...prev.inventoryProducts,
      ],
    }));
  };

  // Fiado handlers
  const handleRegisterFiadoPayment = (
    recordId: string,
    amount: number,
    method: FiadoPaymentMethod
  ) => {
    setData((prev) => ({
      ...prev,
      fiadoRecords: prev.fiadoRecords.map((rec) => {
        if (rec.id !== recordId) return rec;
        const nextPaid = Math.min(rec.totalCredit, rec.paidAmount + amount);
        const nextRemaining = Math.max(0, rec.totalCredit - nextPaid);
        return {
          ...rec,
          paidAmount: nextPaid,
          remainingDebt: nextRemaining,
          paymentMethod: method,
          status: nextRemaining === 0 ? 'Liquidado' : rec.status,
          paymentHistory: [
            ...rec.paymentHistory,
            {
              id: `fp-${Date.now()}`,
              date: todayIso,
              amount,
              method,
            },
          ],
        };
      }),
    }));
  };

  const handleAddFiado = (payload: {
    customerName: string;
    phone: string;
    totalCredit: number;
    paymentMethod: FiadoPaymentMethod;
    paymentSchedule: FiadoSchedule;
    dueDate: string;
  }) => {
    setData((prev) => ({
      ...prev,
      fiadoRecords: [
        {
          id: `fia-${Date.now()}`,
          customerName: payload.customerName,
          phone: payload.phone,
          totalCredit: payload.totalCredit,
          paidAmount: 0,
          remainingDebt: payload.totalCredit,
          paymentMethod: payload.paymentMethod,
          paymentSchedule: payload.paymentSchedule,
          dueDate: payload.dueDate,
          status: 'Por vencer',
          paymentHistory: [],
        },
        ...prev.fiadoRecords,
      ],
    }));
  };

  // POS handler (integrates Inventory, Loyalty, Fiado)
  const handleCompletePosSale = (payload: {
    customerId: string | null;
    customerName: string;
    items: PosTransactionItem[];
    paymentMethod: PosPaymentMethod;
  }) => {
    const totalItems = payload.items.reduce((s, i) => s + i.quantity, 0);
    const totalAmount = payload.items.reduce(
      (s, i) => s + i.quantity * i.unitPrice,
      0
    );
    const nowTime = new Date().toTimeString().slice(0, 5);
    const folioNum = 8492 + data.posTransactions.length;

    setData((prev) => {
      // 1. Update inventory stock
      const updatedInventory = prev.inventoryProducts.map((prod) => {
        const sold = payload.items.find((i) => i.productId === prod.id);
        if (!sold) return prod;
        return {
          ...prod,
          currentStock: Math.max(0, prod.currentStock - sold.quantity),
        };
      });

      // 2. Update loyalty customer product count
      const updatedLoyalty = prev.loyaltyCustomers.map((cust) => {
        if (!payload.customerId || cust.id !== payload.customerId) return cust;
        const nextProducts = cust.productsCount + totalItems;
        const nextStatus =
          nextProducts >= LOYALTY_TARGET_PRODUCTS &&
          cust.pointsStatus === 'En Progreso'
            ? 'Pendiente de Asignar'
            : cust.pointsStatus;
        return {
          ...cust,
          productsCount: nextProducts,
          totalSpent: cust.totalSpent + totalAmount,
          pointsStatus: nextStatus,
          lastPurchaseDate: todayIso,
        };
      });

      // 3. If paymentMethod is Fiado, add to Fiado records
      let updatedFiado = prev.fiadoRecords;
      if (payload.paymentMethod === 'Fiado') {
        const existingIdx = updatedFiado.findIndex(
          (f) =>
            f.customerName.toLowerCase() === payload.customerName.toLowerCase()
        );
        if (existingIdx >= 0) {
          updatedFiado = updatedFiado.map((f, idx) =>
            idx === existingIdx
              ? {
                  ...f,
                  totalCredit: f.totalCredit + totalAmount,
                  remainingDebt: f.remainingDebt + totalAmount,
                  status: 'Por vencer',
                }
              : f
          );
        } else {
          updatedFiado = [
            {
              id: `fia-${Date.now()}`,
              customerName: payload.customerName,
              phone: '55-0000-0000',
              totalCredit: totalAmount,
              paidAmount: 0,
              remainingDebt: totalAmount,
              paymentMethod: 'Efectivo',
              paymentSchedule: 'Abono semanal',
              dueDate: todayIso,
              status: 'Por vencer',
              paymentHistory: [],
            },
            ...updatedFiado,
          ];
        }
      }

      return {
        ...prev,
        inventoryProducts: updatedInventory,
        loyaltyCustomers: updatedLoyalty,
        fiadoRecords: updatedFiado,
        posTransactions: [
          {
            id: `pos-${Date.now()}`,
            folio: `TKT-0${folioNum}`,
            timestamp: `${todayIso} ${nowTime}`,
            customerId: payload.customerId,
            customerName: payload.customerName,
            items: payload.items,
            totalItems,
            subtotal: totalAmount,
            tax: 0,
            total: totalAmount,
            paymentMethod: payload.paymentMethod,
            cashier: 'Caja 01 · Demo',
          },
          ...prev.posTransactions,
        ],
      };
    });
  };

  // Supplier handlers
  const handleMarkSupplierPaid = (paymentId: string) => {
    setData((prev) => ({
      ...prev,
      supplierPayments: prev.supplierPayments.map((sp) =>
        sp.id === paymentId
          ? { ...sp, status: 'Pagado', paymentDate: todayIso }
          : sp
      ),
    }));
  };

  const handleAddSupplierPayment = (payload: {
    supplierName: string;
    invoiceNumber: string;
    category: string;
    amount: number;
    dueDate: string;
    paymentMethod: SupplierPaymentMethod;
    status: SupplierPaymentStatus;
  }) => {
    setData((prev) => ({
      ...prev,
      supplierPayments: [
        {
          id: `sup-${Date.now()}`,
          supplierName: payload.supplierName,
          invoiceNumber: payload.invoiceNumber,
          category: payload.category,
          amount: payload.amount,
          dueDate: payload.dueDate,
          paymentDate: payload.status === 'Pagado' ? todayIso : null,
          paymentMethod: payload.paymentMethod,
          status: payload.status,
        },
        ...prev.supplierPayments,
      ],
    }));
  };

  // Batch demo data generator
  const handleGenerateBatchDemo = () => {
    setData((prev) => ({
      ...prev,
      loyaltyCustomers: [
        {
          id: `cli-demo-${Date.now()}`,
          name: 'Isabel Cristina Morales',
          phone: '55-6320-1190',
          productsCount: 56,
          loyaltyPoints: 0,
          pointsStatus: 'Pendiente de Asignar',
          lastPurchaseDate: todayIso,
          totalSpent: 1210.0,
          preferredCategory: 'Despensa y Lácteos',
        },
        ...prev.loyaltyCustomers,
      ],
      inventoryProducts: prev.inventoryProducts.map((p, idx) =>
        idx === 0
          ? {
              ...p,
              entriesCount: p.entriesCount + 3,
              totalUnitsEntered: p.totalUnitsEntered + 72,
              currentStock: p.currentStock + 72,
              lastEntryDate: todayIso,
            }
          : p
      ),
    }));
  };

  const handleResetDemoData = () => {
    setData(INITIAL_MARKET_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Módulo', 'Nombre / Concepto', 'Valor / Monto', 'Detalle / Estado'],
      ...data.loyaltyCustomers.map((c) => [
        'Lealtad',
        c.name,
        `${c.productsCount} productos / ${c.loyaltyPoints} pts`,
        c.pointsStatus,
      ]),
      ...data.inventoryProducts.map((p) => [
        'Inventario',
        p.name,
        `${p.entriesCount} ingresos (${p.totalUnitsEntered} uds)`,
        `Stock: ${p.currentStock}`,
      ]),
      ...data.fiadoRecords.map((f) => [
        'Fiado',
        f.customerName,
        `Debe: $${f.remainingDebt.toFixed(2)}`,
        `${f.paymentMethod} (${f.status})`,
      ]),
      ...data.supplierPayments.map((s) => [
        'Proveedores',
        s.supplierName,
        `$${s.amount.toFixed(2)}`,
        `${s.paymentMethod} (${s.status})`,
      ]),
    ];

    const csv = rows
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inteligencia_mercado_${todayIso}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const currentNavLabel =
    NAV_ITEMS.find((n) => n.id === activeSection)?.label ??
    'Inteligencia de Mercado';

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Workspace Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
            <span className="flex items-center shrink-0">
              <img
                src={`${import.meta.env.BASE_URL}assets/aistudio/logo_2bfc0e3a.png`}
                alt="T-CONECTA"
                className="h-6 w-auto object-contain invert"
              />
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
              className="p-1.5 text-slate-500 hover:text-slate-900 lg:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'loyalty' && pendingLoyaltyCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px] font-semibold text-blue-700 shrink-0">
                      {pendingLoyaltyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 space-y-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Exportar Reporte CSV</span>
          </button>
          <button
            type="button"
            onClick={handleResetDemoData}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Restablecer Datos Demo</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary CTA on right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="p-2 -ml-2 text-slate-600 hover:text-slate-900 lg:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0 truncate">
              <span className="whitespace-nowrap">
                Dashboard de Inteligencia de Mercado
              </span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-slate-900 truncate">
                {currentNavLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              openSampleModal(
                activeSection === 'inventory'
                  ? 'inventory'
                  : activeSection === 'fiado'
                  ? 'fiado'
                  : activeSection === 'suppliers'
                  ? 'supplier'
                  : 'loyalty'
              )
            }
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ingresar Dato de Ejemplo
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeSection === 'overview' && (
            <OverviewView
              data={data}
              onNavigate={setActiveSection}
              onOpenSampleModal={openSampleModal}
            />
          )}

          {activeSection === 'loyalty' && (
            <LoyaltyView
              customers={data.loyaltyCustomers}
              onAssignPoints={handleAssignPoints}
              onIncrementProducts={handleIncrementCustomerProducts}
              onOpenAddCustomer={() => openSampleModal('loyalty')}
            />
          )}

          {activeSection === 'inventory' && (
            <InventoryView
              products={data.inventoryProducts}
              onQuickRestock={handleQuickRestock}
              onOpenAddInventory={() => openSampleModal('inventory')}
            />
          )}

          {activeSection === 'fiado' && (
            <FiadoView
              records={data.fiadoRecords}
              onRegisterPayment={handleRegisterFiadoPayment}
              onOpenAddFiado={() => openSampleModal('fiado')}
            />
          )}

          {activeSection === 'pos' && (
            <PosView
              products={data.inventoryProducts}
              customers={data.loyaltyCustomers}
              transactions={data.posTransactions}
              onCompleteSale={handleCompletePosSale}
            />
          )}

          {activeSection === 'suppliers' && (
            <SuppliersView
              payments={data.supplierPayments}
              onMarkAsPaid={handleMarkSupplierPaid}
              onOpenAddSupplier={() => openSampleModal('supplier')}
            />
          )}
        </main>
      </div>

      {/* Modal for inserting example records */}
      <SampleEntryModal
        isOpen={sampleModalOpen}
        initialTab={sampleModalTab}
        existingProducts={data.inventoryProducts}
        onClose={() => setSampleModalOpen(false)}
        onAddCustomer={handleAddCustomer}
        onAddInventoryEntry={handleAddInventoryEntry}
        onAddFiado={handleAddFiado}
        onAddSupplierPayment={handleAddSupplierPayment}
        onGenerateBatchDemo={handleGenerateBatchDemo}
      />
    </div>
  );
}
