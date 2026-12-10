export type NavSection =
  | 'overview'
  | 'loyalty'
  | 'inventory'
  | 'fiado'
  | 'pos'
  | 'suppliers';

export type LoyaltyStatus =
  | 'Pendiente de Asignar'
  | 'Puntos Asignados'
  | 'En Progreso';

export interface LoyaltyCustomer {
  id: string;
  name: string;
  phone: string;
  productsCount: number;
  loyaltyPoints: number;
  pointsStatus: LoyaltyStatus;
  lastPurchaseDate: string;
  totalSpent: number;
  preferredCategory: string;
}

export interface InventoryProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  entriesCount: number;
  totalUnitsEntered: number;
  currentStock: number;
  unitCost: number;
  salePrice: number;
  supplierName: string;
  lastEntryDate: string;
}

export type FiadoPaymentMethod =
  | 'Efectivo'
  | 'Transferencia'
  | 'QR / Pago Móvil'
  | 'Tarjeta';

export type FiadoSchedule =
  | 'Abono semanal'
  | 'Abono quincenal'
  | 'Pago fin de mes';

export type FiadoStatus = 'Al día' | 'Por vencer' | 'Vencido' | 'Liquidado';

export interface FiadoPaymentLog {
  id: string;
  date: string;
  amount: number;
  method: FiadoPaymentMethod;
}

export interface FiadoRecord {
  id: string;
  customerName: string;
  phone: string;
  totalCredit: number;
  paidAmount: number;
  remainingDebt: number;
  paymentMethod: FiadoPaymentMethod;
  paymentSchedule: FiadoSchedule;
  dueDate: string;
  status: FiadoStatus;
  paymentHistory: FiadoPaymentLog[];
}

export type PosPaymentMethod =
  | 'Efectivo'
  | 'Tarjeta'
  | 'Transferencia'
  | 'Fiado';

export interface PosTransactionItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface PosTransaction {
  id: string;
  folio: string;
  timestamp: string;
  customerId: string | null;
  customerName: string;
  items: PosTransactionItem[];
  totalItems: number;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: PosPaymentMethod;
  cashier: string;
}

export type SupplierPaymentMethod =
  | 'Transferencia Bancaria'
  | 'Depósito Referenciado'
  | 'Efectivo en Ruta'
  | 'Cheque';

export type SupplierPaymentStatus = 'Pagado' | 'Programado' | 'Pendiente';

export interface SupplierPayment {
  id: string;
  supplierName: string;
  invoiceNumber: string;
  category: string;
  amount: number;
  dueDate: string;
  paymentDate: string | null;
  paymentMethod: SupplierPaymentMethod;
  status: SupplierPaymentStatus;
}

export interface MarketDataset {
  loyaltyCustomers: LoyaltyCustomer[];
  inventoryProducts: InventoryProduct[];
  fiadoRecords: FiadoRecord[];
  posTransactions: PosTransaction[];
  supplierPayments: SupplierPayment[];
}
