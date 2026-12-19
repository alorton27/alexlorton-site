// Prints a bcrypt hash for ADMIN_PASSWORD_HASH. Usage: npm run hash-password
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline";

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
rl.stdoutMuted = true;
rl._writeToOutput = (s) => { if (!rl.stdoutMuted || s.includes("Password")) rl.output.write(s); };
rl.question("Password: ", async (pw) => {
  rl.close();
  process.stdout.write("\n");
  if (pw.length < 12) { console.error("Use at least 12 characters."); process.exit(1); }
  console.log(await bcrypt.hash(pw, 12));
});
