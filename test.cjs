// Run with node test.cjs before publishing.
const assert = require("node:assert/strict");
global.window = {};
require("./prices.js");
const priceFor = require("./billing.js");
const seen = new Set();
for (const category of window.WAFA.categories) {
  for (const service of category.services) {
    assert(!seen.has(service.id), "Duplicate ID " + service.id);
    seen.add(service.id);
    for (const count of [1,2,3,10,100]) {
      const total = priceFor(service,count);
      assert(Number.isFinite(total) && total >= 0, service.id);
      if (!service.tiers) assert.equal(total, count * service.price);
    }
  }
}
const sample = {tiers:[[1,3],[2,5]],bulk:2};
assert.deepEqual([1,2,3,10].map(n=>priceFor(sample,n)),[3,5,6,20]);
console.log("Validated", seen.size, "services and Xerox tiers");
