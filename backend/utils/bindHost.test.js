const test = require("node:test");
const assert = require("node:assert");
const { getBindHost } = require("./bindHost");

test("defaults to loopback when HOST is unset", () => {
  const saved = process.env.HOST;
  delete process.env.HOST;
  try {
    assert.strictEqual(getBindHost(), "127.0.0.1");
  } finally {
    if (saved !== undefined) process.env.HOST = saved;
  }
});

test("honors an explicit HOST override", () => {
  const saved = process.env.HOST;
  process.env.HOST = "0.0.0.0";
  try {
    assert.strictEqual(getBindHost(), "0.0.0.0");
  } finally {
    if (saved === undefined) delete process.env.HOST;
    else process.env.HOST = saved;
  }
});