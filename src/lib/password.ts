import argon2 from "argon2";

export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
}

export function validatePasswordStrength(password: string): PasswordValidationResult {
  const errors: string[] = [];
  if (password.length < 12) {
    errors.push("Must be at least 12 characters long.");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Must include at least one uppercase letter.");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Must include at least one lowercase letter.");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Must include at least one number.");
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push("Must include at least one special character.");
  }
  return { valid: errors.length === 0, errors };
}

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}
