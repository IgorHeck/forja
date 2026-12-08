// Tiny JSON Schema subset validator (draft 2020-12 keywords forja uses).
// Supported: type, required, properties, additionalProperties, enum, const, pattern,
// minLength, maxLength, items, minItems, maxItems, minimum, maximum, oneOf, anyOf.

const typeOf = (v) =>
  v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;

function typeMatches(value, expected) {
  const actual = typeOf(value);
  if (expected === "number") return actual === "number" || actual === "integer";
  return actual === expected;
}

export function validate(value, schema, path = "$") {
  const errors = [];
  const push = (msg) => errors.push(`${path}: ${msg}`);
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => typeMatches(value, t))) {
      push(`expected ${types.join("|")}, got ${typeOf(value)}`);
      return errors;
    }
  }
  if (schema.const !== undefined && value !== schema.const) push(`must be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) push(`must be one of ${schema.enum.join(", ")}`);
  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) push(`shorter than ${schema.minLength}`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) push(`longer than ${schema.maxLength} (${value.length})`);
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) push(`does not match ${schema.pattern}`);
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) push(`below ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) push(`above ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) push(`fewer than ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) push(`more than ${schema.maxItems} items`);
    if (schema.items) value.forEach((item, i) => errors.push(...validate(item, schema.items, `${path}[${i}]`)));
  }
  if (typeOf(value) === "object") {
    for (const key of schema.required || []) if (!(key in value)) push(`missing required "${key}"`);
    const props = schema.properties || {};
    for (const [key, v] of Object.entries(value)) {
      if (props[key]) errors.push(...validate(v, props[key], `${path}.${key}`));
      else if (schema.additionalProperties === false) push(`unknown key "${key}"`);
      else if (typeof schema.additionalProperties === "object")
        errors.push(...validate(v, schema.additionalProperties, `${path}.${key}`));
    }
  }
  if (schema.anyOf && !schema.anyOf.some((s) => validate(value, s, path).length === 0)) push("matches none of anyOf");
  if (schema.oneOf && schema.oneOf.filter((s) => validate(value, s, path).length === 0).length !== 1)
    push("must match exactly one of oneOf");
  return errors;
}
