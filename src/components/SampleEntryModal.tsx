import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  FiadoPaymentMethod,
  FiadoSchedule,
  InventoryProduct,
  SupplierPaymentMethod,
  SupplierPaymentStatus,
} from '../types/market';

interface SampleEntryModalProps {
  isOpen: boolean;
  initialTab: 'loyalty' | 'inventory' | 'fiado' | 'supplier';
  existingProducts: InventoryProduct[];
  onClose: () => void;
  onAddCustomer: (payload: {
    name: string;
    phone: string;
    productsCount: number;
    totalSpent: number;
    preferredCategory: string;
  }) => void;
  onAddInventoryEntry: (payload: {
    productId: string | 'new';
    name: string;
    sku: string;
    category: string;
    unitsToAdd: number;
    unitCost: number;
    salePrice: number;
    supplierName: string;
  }) => void;
  onAddFiado: (payload: {
    customerName: string;
    phone: string;
    totalCredit: number;
    paymentMethod: FiadoPaymentMethod;
    paymentSchedule: FiadoSchedule;
    dueDate: string;
  }) => void;
  onAddSupplierPayment: (payload: {
    supplierName: string;
    invoiceNumber: string;
    category: string;
    amount: number;
    dueDate: string;
    paymentMethod: SupplierPaymentMethod;
    status: SupplierPaymentStatus;
  }) => void;
  onGenerateBatchDemo: () => void;
}

export const SampleEntryModal: React.FC<SampleEntryModalProps> = ({
  isOpen,
  initialTab,
  existingProducts,
  onClose,
  onAddCustomer,
  onAddInventoryEntry,
  onAddFiado,
  onAddSupplierPayment,
  onGenerateBatchDemo,
}) => {
  const [activeTab, setActiveTab] = useState<
    'loyalty' | 'inventory' | 'fiado' | 'supplier'
  >(initialTab);

  // Loyalty form state
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('55-4190-2211');
  const [custProducts, setCustProducts] = useState(52);
  const [custSpent, setCustSpent] = useState(1040);
  const [custCategory, setCustCategory] = useState('Despensa Básica');

  // Inventory form state
  const [invProductId, setInvProductId] = useState<string>('new');
  const [invName, setInvName] = useState('');
  const [invSku, setInvSku] = useState('AB-1190');
  const [invCategory, setInvCategory] = useState('Abarrotes');
  const [invUnits, setInvUnits] = useState(120);
  const [invCost, setInvCost] = useState(2.2);
  const [invPrice, setInvPrice] = useState(3.1);
  const [invSupplier, setInvSupplier] = useState(
    'Distribuidora Central del Valle'
  );

  // Fiado form state
  const [fiaName, setFiaName] = useState('');
  const [fiaPhone, setFiaPhone] = useState('55-8812-3304');
  const [fiaAmount, setFiaAmount] = useState(280);
  const [fiaMethod, setFiaMethod] = useState<FiadoPaymentMethod>('Efectivo');
  const [fiaSchedule, setFiaSchedule] =
    useState<FiadoSchedule>('Abono semanal');
  const [fiaDueDate, setFiaDueDate] = useState('2026-12-16');

  // Supplier form state
  const [supName, setSupName] = useState('');
  const [supInvoice, setSupInvoice] = useState('FAC-2026-8840');
  const [supCategory, setSupCategory] = useState('Abarrotes Generales');
  const [supAmount, setSupAmount] = useState(1250);
  const [supDueDate, setSupDueDate] = useState('2026-12-15');
  const [supMethod, setSupMethod] = useState<SupplierPaymentMethod>(
    'Transferencia Bancaria'
  );
  const [supStatus, setSupStatus] =
    useState<SupplierPaymentStatus>('Programado');

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  const handleSubmitLoyalty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;
    onAddCustomer({
      name: custName.trim(),
      phone: custPhone.trim() || '55-0000-0000',
      productsCount: Math.max(0, Number(custProducts)),
      totalSpent: Math.max(0, Number(custSpent)),
      preferredCategory: custCategory,
    });
    setCustName('');
    onClose();
  };

  const handleSubmitInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (invProductId === 'new' && !invName.trim()) return;
    onAddInventoryEntry({
      productId: invProductId,
      name: invName.trim(),
      sku: invSku.trim() || 'SKU-001',
      category: invCategory,
      unitsToAdd: Math.max(1, Number(invUnits)),
      unitCost: Math.max(0.1, Number(invCost)),
      salePrice: Math.max(0.1, Number(invPrice)),
      supplierName: invSupplier.trim() || 'Proveedor General',
    });
    setInvName('');
    onClose();
  };

  const handleSubmitFiado = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fiaName.trim()) return;
    onAddFiado({
      customerName: fiaName.trim(),
      phone: fiaPhone.trim() || '55-0000-0000',
      totalCredit: Math.max(1, Number(fiaAmount)),
      paymentMethod: fiaMethod,
      paymentSchedule: fiaSchedule,
      dueDate: fiaDueDate,
    });
    setFiaName('');
    onClose();
  };

  const handleSubmitSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return;
    onAddSupplierPayment({
      supplierName: supName.trim(),
      invoiceNumber: supInvoice.trim() || 'FAC-001',
      category: supCategory,
      amount: Math.max(1, Number(supAmount)),
      dueDate: supDueDate,
      paymentMethod: supMethod,
      status: supStatus,
    });
    setSupName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-entry-title"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="sample-entry-title"
              className="text-base font-semibold text-slate-900"
            >
              Ingresar Datos de Ejemplo
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Simula registros reales generados por la aplicación en tiempo real
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Module Selector Tabs */}
        <div className="px-6 pt-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'loyalty', label: 'Cliente Lealtad' },
                { id: 'inventory', label: 'Inventario' },
                { id: 'fiado', label: 'Fiado' },
                { id: 'supplier', label: 'Proveedores' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'loyalty' && (
            <form onSubmit={handleSubmitLoyalty} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre completo del cliente
                </label>
                <input
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Ej. Valeria Montesinos López"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Productos acumulados (Meta: 50)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={custProducts}
                    onChange={(e) => setCustProducts(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Gasto acumulado ($)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    value={custSpent}
                    onChange={(e) => setCustSpent(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Categoría frecuente
                  </label>
                  <input
                    type="text"
                    value={custCategory}
                    onChange={(e) => setCustCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onGenerateBatchDemo();
                    onClose();
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cargar lote rápido de ejemplo
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Guardar Cliente
                </button>
              </div>
            </form>
          )}

          {activeTab === 'inventory' && (
            <form onSubmit={handleSubmitInventory} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Producto a ingresar
                </label>
                <select
                  value={invProductId}
                  onChange={(e) => setInvProductId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="new">+ Crear producto nuevo en catálogo</option>
                  {existingProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Ingresos actuales: {p.entriesCount})
                    </option>
                  ))}
                </select>
              </div>

              {invProductId === 'new' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nombre del producto
                    </label>
                    <input
                      type="text"
                      required
                      value={invName}
                      onChange={(e) => setInvName(e.target.value)}
                      placeholder="Ej. Café Soluble Clásico 200g"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={invSku}
                      onChange={(e) => setInvSku(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Unidades ingresadas
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={invUnits}
                    onChange={(e) => setInvUnits(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                {invProductId === 'new' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Costo unitario ($)
                      </label>
                      <input
                        type="number"
                        step={0.05}
                        min={0.1}
                        value={invCost}
                        onChange={(e) => setInvCost(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Precio venta ($)
                      </label>
                      <input
                        type="number"
                        step={0.05}
                        min={0.1}
                        value={invPrice}
                        onChange={(e) => setInvPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </>
                )}
              </div>

              {invProductId === 'new' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Categoría
                    </label>
                    <input
                      type="text"
                      value={invCategory}
                      onChange={(e) => setInvCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Proveedor
                    </label>
                    <input
                      type="text"
                      value={invSupplier}
                      onChange={(e) => setInvSupplier(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Registrar Ingreso al Inventario
                </button>
              </div>
            </form>
          )}

          {activeTab === 'fiado' && (
            <form onSubmit={handleSubmitFiado} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Persona que debe (Cliente)
                  </label>
                  <input
                    type="text"
                    required
                    value={fiaName}
                    onChange={(e) => setFiaName(e.target.value)}
                    placeholder="Ej. Ernesto Villalobos"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Teléfono de contacto
                  </label>
                  <input
                    type="text"
                    value={fiaPhone}
                    onChange={(e) => setFiaPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Monto fiado ($)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    value={fiaAmount}
                    onChange={(e) => setFiaAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Cómo paga habitualmente
                  </label>
                  <select
                    value={fiaMethod}
                    onChange={(e) =>
                      setFiaMethod(e.target.value as FiadoPaymentMethod)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="Efectivo">Efectivo</option>
                    <option value="Transferencia">Transferencia</option>
                    <option value="QR / Pago Móvil">QR / Pago Móvil</option>
                    <option value="Tarjeta">Tarjeta</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Frecuencia de pago
                  </label>
                  <select
                    value={fiaSchedule}
                    onChange={(e) =>
                      setFiaSchedule(e.target.value as FiadoSchedule)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="Abono semanal">Abono semanal</option>
                    <option value="Abono quincenal">Abono quincenal</option>
                    <option value="Pago fin de mes">Pago fin de mes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Fecha límite
                  </label>
                  <input
                    type="date"
                    value={fiaDueDate}
                    onChange={(e) => setFiaDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Registrar Cuenta Fiada
                </button>
              </div>
            </form>
          )}

          {activeTab === 'supplier' && (
            <form onSubmit={handleSubmitSupplier} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nombre del proveedor
                  </label>
                  <input
                    type="text"
                    required
                    value={supName}
                    onChange={(e) => setSupName(e.target.value)}
                    placeholder="Ej. Abarrotera del Pacífico S.A."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Folio de factura
                  </label>
                  <input
                    type="text"
                    value={supInvoice}
                    onChange={(e) => setSupInvoice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Monto de factura ($)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    value={supAmount}
                    onChange={(e) => setSupAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Método de pago
                  </label>
                  <select
                    value={supMethod}
                    onChange={(e) =>
                      setSupMethod(e.target.value as SupplierPaymentMethod)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="Transferencia Bancaria">
                      Transferencia Bancaria
                    </option>
                    <option value="Depósito Referenciado">
                      Depósito Referenciado
                    </option>
                    <option value="Efectivo en Ruta">Efectivo en Ruta</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Categoría
                  </label>
                  <input
                    type="text"
                    value={supCategory}
                    onChange={(e) => setSupCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Fecha vencimiento
                  </label>
                  <input
                    type="date"
                    value={supDueDate}
                    onChange={(e) => setSupDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Estado inicial
                  </label>
                  <select
                    value={supStatus}
                    onChange={(e) =>
                      setSupStatus(e.target.value as SupplierPaymentStatus)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="Programado">Programado</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Pagado">Pagado</option>
                  </select>
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Registrar Pago a Proveedor
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
