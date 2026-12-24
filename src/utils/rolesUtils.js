export const USER_ROLES = ["rh", "candidato"];

export function normalizeRole(role) {
  if (typeof role !== "string") {
    return null;
  }

  const normalized = role.trim().toLowerCase();

  return USER_ROLES.includes(normalized) ? normalized : null;
}