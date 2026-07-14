const fs = require("fs");
const path = require("path");
const Module = require("module");
const assert = require("assert");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const tests = [];
const suiteStack = [];

const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function resolveAlias(request, parent, isMain, options) {
  if (request.startsWith("@/")) {
    return originalResolveFilename.call(
      this,
      path.join(root, request.slice(2)),
      parent,
      isMain,
      options
    );
  }

  return originalResolveFilename.call(this, request, parent, isMain, options);
};

require.extensions[".ts"] = function compileTypeScript(module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
      strict: true
    },
    fileName: filename
  });

  module._compile(output.outputText, filename);
};

global.describe = (name, fn) => {
  suiteStack.push(name);
  try {
    fn();
  } finally {
    suiteStack.pop();
  }
};

global.it = (name, fn) => {
  tests.push({
    name: [...suiteStack, name].join(" > "),
    fn
  });
};

function createExpect(actual) {
  return {
    toBe(expected) {
      assert.strictEqual(actual, expected);
    },
    toEqual(expected) {
      assert.deepStrictEqual(actual, expected);
    },
    toBeDefined() {
      assert.notStrictEqual(actual, undefined);
    },
    toBeLessThan(expected) {
      assert.ok(actual < expected, `${actual} is not less than ${expected}`);
    },
    toBeLessThanOrEqual(expected) {
      assert.ok(actual <= expected, `${actual} is not less than or equal to ${expected}`);
    },
    toBeGreaterThan(expected) {
      assert.ok(actual > expected, `${actual} is not greater than ${expected}`);
    },
    toBeGreaterThanOrEqual(expected) {
      assert.ok(actual >= expected, `${actual} is not greater than or equal to ${expected}`);
    }
  };
}

global.expect = createExpect;

function collectTestFiles(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return collectTestFiles(fullPath);
    }
    return entry.name.endsWith(".test.ts") ? [fullPath] : [];
  });
}

for (const file of collectTestFiles(path.join(root, "tests"))) {
  require(file);
}

let failed = 0;

for (const test of tests) {
  try {
    test.fn();
    console.log(`✓ ${test.name}`);
  } catch (error) {
    failed += 1;
    console.error(`✗ ${test.name}`);
    console.error(error && error.stack ? error.stack : error);
  }
}

console.log(`\n${tests.length - failed}/${tests.length} tester bestått.`);

if (failed > 0) {
  process.exit(1);
}
