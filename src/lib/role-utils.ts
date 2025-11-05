export type RoleType = "manager" | "admin";

/**
 * Formats a role name by removing any existing role type suffix and appending the selected role type
 * @param roleName - The input role name
 * @param roleType - The selected role type ('manager' or 'admin')
 * @returns Formatted role name in uppercase format: "ROLENAME-ROLETYPE"
 */
export function formatRoleNameWithType(
  roleName: string,
  roleType: RoleType,
): string {
  if (!roleName.trim()) {
    return "";
  }

  // Clean the role name by removing common role type suffixes
  const cleanRoleName = roleName
    .trim()
    .toLowerCase()
    .replace(/[-_\s]*(manager|admin)$/i, "") // Remove trailing role type suffixes
    .replace(/[-_\s]+$/, "") // Remove trailing separators
    .trim();

  if (!cleanRoleName) {
    return "";
  }

  // Format and return the final role name
  return `${cleanRoleName.toUpperCase()}-${roleType.toUpperCase()}`;
}
