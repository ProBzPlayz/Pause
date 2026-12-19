// A conditional description can quote a dangerous request. Never lower the risk floor.
export const conditionalLimit =
  "Pause can mistake a warning about a request for the request itself. Keep sign-in details private in either case.";
export function describesRequest(text: string) {
  return /\b(?:(?:if|when|whenever)\s+(?:anyone|someone|somebody|a stranger|they|a caller)\s+(?:ever\s+)?(?:asks?|tells?|wants?)|report\s+(?:anyone|someone|people)\s+who\s+(?:asks?|tells?|wants?))\b/i.test(
    text,
  );
}
