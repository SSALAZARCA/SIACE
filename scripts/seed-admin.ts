import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";

/**
 * Script seguro para crear/actualizar el SuperAdmin usando únicamente variables de entorno.
 * Nunca utiliza contraseñas hardcodeadas.
 *
 * Uso:
 *   ADMIN_EMAIL=admin@institucion.edu.co ADMIN_PASSWORD=<clave-segura> npx tsx scripts/seed-admin.ts
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error("Error: Debe definir las variables de entorno ADMIN_EMAIL y ADMIN_PASSWORD.");
    process.exit(1);
  }

  if (password.length < 12) {
    console.error("Error: ADMIN_PASSWORD debe tener al menos 12 caracteres.");
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: "SuperAdmin",
    },
    create: {
      email,
      name: "SuperAdmin",
      password: hashedPassword,
      role: "SuperAdmin",
    },
    select: { id: true, email: true, role: true },
  });

  console.log(`SuperAdmin sincronizado: ${user.email} (id: ${user.id}, role: ${user.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
