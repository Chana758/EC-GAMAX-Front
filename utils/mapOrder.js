// API (snake_case) <-> UI (camelCase) for addresses and orders,
// so components keep using the same field names as before.

export const mapAddress = (a) => ({
  id: a.id,
  label: a.label,
  fullName: a.full_name,
  phone: a.phone,
  email: a.email ?? "",
  province: a.province,
  address: a.address,
  latitude: a.latitude ?? null,   // map pin (optional)
  longitude: a.longitude ?? null,
  mapUrl: a.map_url ?? null,
  isDefault: a.is_default,
});

export const toAddressBody = (form) => ({
  label: form.label,
  full_name: form.fullName,
  phone: form.phone,
  email: form.email || null,
  province: form.province,
  address: form.address,
  latitude: form.latitude ?? null,
  longitude: form.longitude ?? null,
  ...(form.isDefault !== undefined && { is_default: form.isDefault }),
});

// Server field name -> form field name (to show 422 messages under the right input)
export const ADDRESS_FIELD = {
  full_name: "fullName",
  phone: "phone",
  email: "email",
  province: "province",
  address: "address",
  label: "label",
  latitude: "location",
  longitude: "location",
};

const mapOrderItem = (i) => ({
  id: i.id,
  variantId: i.variant_id,
  productId: i.product_id,
  slug: i.product_slug,
  productName: i.product_name,
  title: i.variant_title,
  sku: i.sku,
  config: i.config,
  image: i.image_url,
  price: i.unit_price,
  quantity: i.quantity,
  lineTotal: i.line_total,
});

export const mapOrder = (o) => ({
  id: o.id,
  orderNumber: o.number,
  date: o.created_at,
  status: o.status,
  paymentMethod: o.payment_method,
  paymentStatus: o.payment_status,
  subtotal: o.subtotal,
  discountAmount: o.discount,
  couponCode: o.coupon_code ?? null,
  shippingFee: o.shipping_fee,
  codFee: o.cod_fee,
  total: o.total,
  amountPaid: o.amount_paid ?? 0,
  paymentAmount: o.payment_amount,     // KHQR: exact amount to transfer
  paymentCurrency: o.payment_currency, // KHR or USD
  paymentReference: o.payment_reference,
  paymentDueAt: o.payment_due_at,
  paymentSubmittedAt: o.payment_submitted_at,
  paidAt: o.paid_at,
  awaitsPayment: o.awaits_payment,
  itemCount: o.item_count,
  address: {
    fullName: o.shipping?.name,
    phone: o.shipping?.phone,
    email: o.shipping?.email,
    province: o.shipping?.province,
    address: o.shipping?.address,
    latitude: o.shipping?.latitude ?? null,
    longitude: o.shipping?.longitude ?? null,
    mapUrl: o.shipping?.map_url ?? null,
  },
  deliveryDays: o.delivery_days,
  note: o.note,
  trackingNumber: o.tracking_number,
  cancelReason: o.cancel_reason,
  cancelledBy: o.cancelled_by,
  canCancel: o.can_cancel,
  confirmedAt: o.confirmed_at,
  shippedAt: o.shipped_at,
  deliveredAt: o.delivered_at,
  cancelledAt: o.cancelled_at,
  items: (o.items ?? []).map(mapOrderItem),
});

// "Buy again": an order line back into the cart (same shape as toCartItem in mapProduct.js).
// The cart price is only shown; checkout always gets today's price from the server.
export const orderItemToCartItem = (item) => ({
  id: item.variantId,
  productId: item.productId,
  slug: item.slug,
  title: item.title,
  image: item.image,
  price: item.price,
  config: item.config,
});

// 422 errors for cart lines come back as "items.<variantId>"
export const itemErrors = (errors = {}) =>
  Object.entries(errors).reduce((acc, [key, messages]) => {
    const match = /^items\.(\d+)$/.exec(key);
    if (match) acc[Number(match[1])] = messages[0];
    return acc;
  }, {});

export const PAYMENT_LABELS = {
  cod: "Cash on Delivery",
  khqr: "KHQR (Bakong)",
  aba: "ABA PayWay (Card)",
};

// One line about the money, for the customer
export const paymentStatusText = (order) => {
  if (order.paymentStatus === "paid") return "Paid";
  if (order.paymentStatus === "refunded") return "Refunded";
  if (order.paymentMethod === "cod") return "Pay the courier when you receive your order.";
  if (order.paymentStatus === "submitted") return "Payment sent. We are checking it.";
  if (order.status === "cancelled") return "Not paid.";
  return "Waiting for your payment.";
};

// Why Cash on Delivery can't be used (null = it can). The server checks the same rules.
export const codUnavailableReason = (settings, provinceName, itemsTotal) => {
  const prov = settings?.provinces.find((p) => p.name === provinceName);
  if (!prov) return "Choose a province in your address first.";
  if (!prov.cod_allowed) return `Cash on Delivery is not available in ${prov.name}.`;
  const max = settings.cod_max_total;
  if (max != null && itemsTotal > max) return `Cash on Delivery is available for orders up to $${max}.`;
  return null;
};
