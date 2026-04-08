export const isRecord = (
  value: unknown,
): value is Record<PropertyKey, unknown> => {
  return (
    typeof value === "object" && value !== null && !!Object.keys(value).length
  );
};
