import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Health check endpoint
  app.get(api.health.check.path, (_req, res) => {
    res.json({ status: "ok" });
  });

  // The application primarily uses client-side Supabase for data.
  // This server serves the static frontend assets.

  return httpServer;
}
