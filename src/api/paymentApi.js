export const createKhqr = async ({ orderRef, amount }) => {
  await new Promise((r) => setTimeout(r, 400));
  return {
    qrString: `DEMO-KHQR|GAMMAX|${orderRef}|${Number(amount).toFixed(2)}USD`,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };
};
export const getPaymentStatus = async () => ({ status: "pending" });