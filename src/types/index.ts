// ---------- API envelope ----------
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiError {
  success: false;
  message: string;
}

// ---------- catalog ----------
export interface Brand {
  id: number;
  name: string;
  slug: string;
  logoUrl: string | null;
}

export interface Collection {
  id: number;
  brandId: number;
  name: string;
  slug: string;
  description: string | null;
  brand?: Brand;
}

export interface Product {
  id: number;
  collectionId: number;
  name: string;
  slug: string;
  movementType: string | null;
  description: string | null;
  collection?: Collection;
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: number;
  productId: number;
  sku: string;
  referenceNumber: string | null;
  price: string; // numeric comes back as string from the API
  currency: string;
  stockQuantity: number;
  lowStockThreshold: number;
  caseSize: string | null;
  caseMaterial: string | null;
  dialColor: string | null;
  imageUrls: string[];
  primaryImageUrl: string | null;
  isActive: boolean;
  movementSpecs: Record<string, unknown>;
  caseSpecs: Record<string, unknown>;
  strapSpecs: Record<string, unknown>;
  dialSpecs: Record<string, unknown>;
  product?: Product;
}

// Flattened row shape returned by GET /products (listing)
export interface ProductListItem {
  variantId: number;
  sku: string;
  price: string;
  stockQuantity: number;
  caseSize: string | null;
  caseMaterial: string | null;
  dialColor: string | null;
  primaryImageUrl: string | null;
  productName: string;
  productSlug: string;
  movementType: string | null;
  collectionName: string;
  brandName: string;
  brandSlug: string;
}

export interface CatalogFilters {
  movement_type?: string;
  dial_color?: string;
  case_size?: string;
  case_material?: string;
  brand?: string;
  collection?: string;
  price_min?: number;
  price_max?: number;
  sort?: 'price_asc' | 'price_desc' | 'newest';
  page?: number;
  limit?: number;
}

// ---------- users / auth ----------
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  country: string | null;
  createdAt: string;
  newsletterOptedIn: boolean;
  marketingOptIn: boolean;
  cookiesAccepted: boolean;
}

export interface Address {
  id: number;
  userId: number;
  label: string | null;
  street: string;
  city: string;
  country: string;
  postalCode: string | null;
  isDefault: boolean;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  dateOfBirth?: string;
  country?: string;
  newsletterOptedIn?: boolean;
  marketingOptIn?: boolean;
  cookiesAccepted?: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
}

// ---------- cart / wishlist ----------
export interface CartItem {
  id: number;
  cartId: number;
  variantId: number;
  quantity: number;
  variant: ProductVariant;
}

export interface CartSummary {
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
}

export interface Cart {
  cartId: number;
  items: CartItem[];
  summary: CartSummary;
}

export interface WishlistItem {
  id: number;
  wishlistId: number;
  variantId: number;
  addedAt: string;
  variant: ProductVariant;
}

export interface Wishlist {
  wishlistId: number;
  items: WishlistItem[];
}

// ---------- orders ----------
export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned'
  | 'refunded';

export type PaymentStatus = 'pending' | 'success' | 'failed' | 'refunded';

export interface OrderItem {
  id: number;
  orderId: number;
  variantId: number;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  variant: ProductVariant;
}

export interface Payment {
  id: number;
  orderId: number;
  amount: string;
  paymentMethod: string;
  status: PaymentStatus;
  transactionId: string | null;
  paidAt: string | null;
}

export interface Order {
  id: number;
  userId: number;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: string;
  shippingAddressId: number | null;
  shippingFullName: string;
  shippingPhone: string;
  shippingStreet: string;
  shippingCity: string;
  shippingCountry: string;
  shippingPostalCode: string | null;
  createdAt: string;
  items: OrderItem[];
  payments?: Payment[];
  user?: User;
}

// ---------- returns ----------
export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'refunded';

export interface ReturnRequest {
  id: number;
  orderId: number;
  orderItemId: number;
  reason: string;
  status: ReturnStatus;
  refundAmount: string | null;
  requestedAt: string;
  processedAt: string | null;
  order?: Order;
  orderItem?: OrderItem;
}

// ---------- tracking ----------
export type PixelPlatform = 'tiktok' | 'google_analytics';

export interface MarketingPixel {
  id: number;
  platform: PixelPlatform;
  pixelId: string;
  isActive: boolean;
}

// ---------- admin ----------
export type AdminRole = 'super_admin' | 'manager';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  createdAt: string;
}

export interface AdminLoginActivity {
  id: number;
  adminId: number | null;
  adminEmail: string;
  sessionId: string;
  ipAddress: string | null;
  userAgent: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  status: 'success' | 'failed';
  loginAt: string;
  logoutAt: string | null;
}

export interface LoginAttempt {
  id: number;
  userId: number | null;
  ipAddress: string;
  deviceInfo: string | null;
  status: 'success' | 'failed';
  attemptedAt: string;
}

export interface CronJob {
  id: number;
  jobName: string;
  targetTable: string;
  retentionDays: number;
  lastRunAt: string | null;
  isActive: boolean;
}

export type CouponStatus = 'active' | 'inactive';

export interface Coupon {
  id: number;
  code: string;
  discountPercent: string;
  usageLimit: number;
  usedCount: number;
  oneTimePerCustomer: boolean;
  status: CouponStatus;
  createdAt: string;
}

export interface DeliveryFeeRule {
  id: number;
  minAmount: string;
  maxAmount: string;
  fee: string;
  sortOrder: number;
}

export interface SiteSettingsMap {
  about?: { content: string };
  contact?: { email: string; phone: string; address: string; copyrightNotice: string };
  social_links?: { instagram?: string; facebook?: string; tiktok?: string };
  section_visibility?: { aboutSection?: boolean; contactSection?: boolean };
  receipt?: {
    companyLogoUrl?: string;
    companyName?: string;
    companyAddress?: string;
    contactInfo?: string;
    footerText?: string;
  };
  [key: string]: unknown;
}

export type PolicyType = 'shipping' | 'faq' | 'terms' | 'privacy';
export type PoliciesMap = Record<PolicyType, string>;

export type ActivityAction = 'create' | 'update' | 'delete';

export interface ActivityLog {
  id: number;
  adminId: number | null;
  adminEmail: string;
  action: ActivityAction;
  entityType: string;
  entityId: string | null;
  description: string;
  snapshotBefore: Record<string, unknown> | null;
  isReverted: boolean;
  isPermanentlyDeleted: boolean;
  createdAt: string;
  canRestore?: boolean;
}

export type InventoryStatus = 'in_stock' | 'reserved' | 'sold' | 'returned';

export interface InventoryUnit {
  id: number;
  variantId: number;
  serialNumber: string;
  status: InventoryStatus;
  orderItemId: number | null;
  createdAt: string;
  variant?: ProductVariant;
  orderItem?: OrderItem & { order?: Order };
}

export interface NotificationLog {
  id: number;
  userId: number | null;
  type: 'order_confirmation' | 'shipping_update' | 'password_reset' | 'low_stock_alert';
  channel: 'email' | 'sms';
  recipient: string;
  status: 'sent' | 'failed';
  sentAt: string;
}

export interface AdminUserListItem {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  country: string | null;
  createdAt: string;
}
