import { PrismaClient } from "@prisma/client";

// Single shared client for the service.
export const prisma = new PrismaClient();
