// Crea el archivo .env a partir de .env.example, con una contraseña de administrador al azar.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

if (existsSync(".env")) {
  console.log("Ya existe un archivo .env: no se modifica.");
} else {
  const clave = randomBytes(9).toString("base64url");
  writeFileSync(
    ".env",
    readFileSync(".env.example", "utf8").replace('ADMIN_PASSWORD=""', `ADMIN_PASSWORD="${clave}"`),
  );
  console.log("Se creó .env. Tu acceso al panel (/admin):");
  console.log("  Correo:     admin@colorpapel.local");
  console.log(`  Contraseña: ${clave}`);
  console.log("Ambos se pueden cambiar en .env antes de ejecutar npm run db:seed.");
}
