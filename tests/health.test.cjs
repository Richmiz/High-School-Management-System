const assert = require("node:assert/strict");
const test = require("node:test");

const healthStatus = require("../src/lib/health-status.json");

test("health status reports the service as healthy", () => {
  assert.equal(healthStatus.status, "healthy");
  assert.equal(healthStatus.service, "school-management-system");
});
