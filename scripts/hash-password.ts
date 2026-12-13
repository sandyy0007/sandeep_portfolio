import argon2 from "argon2";
import { validatePasswordStrength } from "../src/lib/password";

async function main() {
  const password = process.argv[2];
  if (!password) {
    console.error('Usage: npm run admin:hash -- "YourStrongPassword!"');
    process.exit(1);
  }

  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    console.error("Weak password:", strength.errors.join(" "));
    process.exit(1);
  }

  const hash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });

  console.log("\nGenerated Argon2id Hash (copy into ADMIN_PASSWORD_HASH in .env.local and Vercel):\n");
  console.log(hash);
  console.log("");
}

main().catch((err) => {
  console.error("Failed to generate hash:", err);
  process.exit(1);
});
