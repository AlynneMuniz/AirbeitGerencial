import { z } from "zod";

export const api = {
  // Minimal API definition as the app uses Supabase client-side
  health: {
    check: {
      method: "GET" as const,
      path: "/api/health",
      responses: {
        200: z.object({ status: z.string() }),
      },
    },
  },
};

export const errorSchemas = {
  internal: z.object({ message: z.string() }),
};
