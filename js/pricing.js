/**
 * Order pricing shared by the cart and checkout pages, using the estimator's
 * rules from config.js so every total on the site matches:
 *   subtotal − member tier discount − promo + delivery fee + 5% tax.
 * Delivery or pickup and the delivery sector are stored with the estimator's
 * state, so a choice made on one page carries over to the others.
 * Exposed as window.CrumberyPricing for the cart's classic scripts.
 */
import { BAKERY, DELIVERY, TAX_RATE } from './config.js';
import { getActiveTier, getEstimate, saveEstimate } from './store.js';
import { haversineKm } from './format.js';

function distanceKm(est) {
  if (est.fulfillmentMode === 'pickup') return 0;
  if (est.gpsCoords) {
    return haversineKm(BAKERY.coords.lat, BAKERY.coords.lng, est.gpsCoords.lat, est.gpsCoords.lng);
  }
  const sector = DELIVERY.sectors.find((s) => s.id === est.sectorId);
  if (!sector) return 2;
  return haversineKm(BAKERY.coords.lat, BAKERY.coords.lng, sector.lat, sector.lng);
}

function freeDeliveryFor(tier, subtotal) {
  if (tier.freeDelivery) return true;
  return tier.freeDeliveryOver != null && subtotal >= tier.freeDeliveryOver;
}

function deliveryFee(km, subtotal, est, tier) {
  if (est.fulfillmentMode === 'pickup' || subtotal === 0) return 0;
  if (freeDeliveryFor(tier, subtotal)) return 0;
  const band = DELIVERY.bands.find((b) => km <= b.maxKm);
  return (band || DELIVERY.bands[DELIVERY.bands.length - 1]).fee;
}

function areaLabel(est) {
  if (est.fulfillmentMode === 'pickup') return 'Pickup, F-7 Markaz';
  if (est.gpsCoords) return 'Your location';
  const sector = DELIVERY.sectors.find((s) => s.id === est.sectorId);
  return sector ? sector.label : 'F-7';
}

window.CrumberyPricing = {
  sectors: DELIVERY.sectors,
  maxDeliveryKm: DELIVERY.maxDeliveryKm,
  taxRate: TAX_RATE,

  getFulfillment() {
    const est = getEstimate();
    return { mode: est.fulfillmentMode, sectorId: est.sectorId, usingGps: Boolean(est.gpsCoords) };
  },

  setFulfillment(mode, sectorId) {
    const est = getEstimate();
    est.fulfillmentMode = mode === 'pickup' ? 'pickup' : 'delivery';
    if (sectorId && sectorId !== est.sectorId) {
      est.sectorId = sectorId;
      est.gpsCoords = null;
    }
    saveEstimate(est);
  },

  /** Full bill for a cart subtotal and an already-worked-out promo discount. */
  quote(subtotal, promoDiscount = 0) {
    const est = getEstimate();
    const tier = getActiveTier();
    const tierDiscount = Math.round(subtotal * tier.discountRate);
    const promo = Math.min(promoDiscount, Math.max(0, subtotal - tierDiscount));
    const km = distanceKm(est);
    const delivery = deliveryFee(km, subtotal, est, tier);
    const taxable = Math.max(0, subtotal - tierDiscount - promo);
    const tax = Math.round(taxable * TAX_RATE);
    const pickup = est.fulfillmentMode === 'pickup';
    return {
      subtotal,
      tierName: tier.name,
      tierRate: tier.discountRate,
      tierDiscount,
      promoDiscount: promo,
      pickup,
      area: areaLabel(est),
      distanceKm: km,
      delivery,
      freeDelivery: !pickup && subtotal > 0 && delivery === 0,
      tax,
      total: Math.max(0, taxable + delivery + tax),
    };
  },
};

document.dispatchEvent(new Event('crumbery:pricing'));
