export const MAX_TOKENS_FULL = 4096;
export const MAX_TOKENS_COMPACT = 2048;

export function resolveMaxOutputTokens(opts: {
  useTemplate: boolean;
  sameSite: boolean;
  isSearch: boolean;
}): number {
  if (opts.useTemplate || opts.sameSite || opts.isSearch) {
    return MAX_TOKENS_COMPACT;
  }
  return MAX_TOKENS_FULL;
}
