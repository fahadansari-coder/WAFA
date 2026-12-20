// Each line represents one original or one service.
function priceFor(service, quantity) {
  if (!service.tiers) return service.price * quantity;
  const tier = service.tiers.find(([count]) => count === quantity);
  return tier ? tier[1] : quantity * service.bulk;
}
if (typeof module !== "undefined") module.exports = priceFor;
