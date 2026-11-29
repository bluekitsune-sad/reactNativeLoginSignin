/**
 * MallMate capability registry values — PRD.md section 5.3.
 *
 * Each mall has a configurable capability map. The mobile UI shows a feature
 * only when its capability is ENABLED (degraded features stay visible with a
 * clear status; disabled features are hidden). Backend APIs enforce
 * capability state independently of the UI.
 */
export const CAPABILITY_STATUS = {
  ENABLED: "ENABLED",
  DEGRADED: "DEGRADED",
  DISABLED: "DISABLED",
};

export const CAPABILITIES = {
  FOOD_COURT: "food_court",
  RESTAURANT_DISCOVERY: "restaurant_discovery",
  RETAIL_DISCOVERY: "retail_discovery",
  ONLINE_ORDERING: "online_ordering",
  ONLINE_PAYMENT: "online_payment",
  LOYALTY: "loyalty",
  INDOOR_NAVIGATION: "indoor_navigation",
  LIVE_PARKING: "live_parking",
  EVENTS: "events",
  SEAT_SESSIONS: "seat_sessions",
  RESERVATIONS: "reservations",
  DIGITAL_COUPONS: "digital_coupons",
};

/**
 * The one "capability is visible" rule: a feature shows when its status is
 * ENABLED or DEGRADED (degraded stays visible with a status chip; DISABLED
 * is hidden). A falsy capability key means "no capability required" — always
 * visible. Every mock resolver and screen gate uses this helper; do not
 * re-roll the check inline.
 */
export const isCapabilityVisible = (capabilityMap, capability) => {
  if (!capability) {
    return true;
  }
  const status = capabilityMap?.[capability];
  return status === CAPABILITY_STATUS.ENABLED || status === CAPABILITY_STATUS.DEGRADED;
};

export default { CAPABILITY_STATUS, CAPABILITIES, isCapabilityVisible };
