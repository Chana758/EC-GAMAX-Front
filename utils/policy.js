import { POLICY } from "./constants";

// The shop's promises (Admin > Settings > Promises to customers), from GET /settings -> policy.
// While the settings load, the wording in constants.js is used.
export const policyOf = (settings) => {
  const p = settings?.policy ?? {};
  return {
    warranty: p.warranty || POLICY.warranty,
    warrantyShort: p.warranty_short || POLICY.warrantyShort,
    returnDays: p.return_days ?? POLICY.returnDays,
    pcSetup: p.pc_setup || POLICY.pcSetup,
    inspectBeforeAccept: p.inspect || POLICY.inspectBeforeAccept,
    refundIfShopCancels: p.refund_if_shop_cancels || POLICY.refundIfShopCancels,
  };
};
