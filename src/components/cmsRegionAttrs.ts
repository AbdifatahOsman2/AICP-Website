/** Data attributes the visual-editor overlay uses to open the matching drawer. */
export function cmsRegionAttrs(
  enabled: boolean,
  regionId: string,
  label: string,
  data: Record<string, unknown> = {},
  place?: 'below-start' | 'below-end',
): Record<string, string> {
  if (!enabled) return {};
  return {
    'data-cms-region': regionId,
    'data-cms-label': label,
    'data-cms-payload': JSON.stringify(data),
    ...(place ? { 'data-cms-edit-place': place } : {}),
  };
}
