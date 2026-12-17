// Separate from the content publication transaction's (1414283586, 1).
// Operational migration and Question Bank apply take this key first.
export const devWriterLock = Object.freeze({
  namespace: 1414283586,
  operation: 2,
});
