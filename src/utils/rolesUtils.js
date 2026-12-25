export const USER_ROLES = ["rh", "candidato"];

export const ROLE_RH = "rh";
export const ROLE_CANDIDATO = "candidato";

export function normalizeRole(role) {
  if (typeof role !== "string") {
    return null;
  }

  const normalized = role.trim().toLowerCase();

  return USER_ROLES.includes(normalized) ? normalized : null;
}