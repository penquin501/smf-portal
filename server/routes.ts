import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertConsentSchema, 
  insertSupplierProfileSchema,
  insertBusinessDocumentSchema
} from "@shared/schema";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Document serving endpoint for private objects
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error accessing object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get upload URL for documents
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  // Consent routes
  app.post("/api/consents", async (req, res) => {
    try {
      const validated = insertConsentSchema.parse(req.body);
      const consent = await storage.createConsent(validated);
      res.status(201).json(consent);
    } catch (error) {
      res.status(400).json({ error: "Invalid consent data" });
    }
  });

  app.get("/api/consents/:id", async (req, res) => {
    try {
      const consent = await storage.getConsent(req.params.id);
      if (!consent) {
        return res.status(404).json({ error: "Consent not found" });
      }
      res.json(consent);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Supplier profile routes
  app.post("/api/supplier-profiles", async (req, res) => {
    try {
      const validated = insertSupplierProfileSchema.parse(req.body);
      const profile = await storage.createSupplierProfile(validated);
      res.status(201).json(profile);
    } catch (error) {
      console.error("Error creating supplier profile:", error);
      res.status(400).json({ error: "Invalid supplier profile data" });
    }
  });

  app.get("/api/supplier-profiles/:id", async (req, res) => {
    try {
      const profile = await storage.getSupplierProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Supplier profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/consents/:consentId/supplier-profile", async (req, res) => {
    try {
      const profile = await storage.getSupplierProfileByConsent(req.params.consentId);
      if (!profile) {
        return res.status(404).json({ error: "Supplier profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/supplier-profiles/:id", async (req, res) => {
    try {
      const validated = insertSupplierProfileSchema.partial().parse(req.body);
      const profile = await storage.updateSupplierProfile(req.params.id, validated);
      res.json(profile);
    } catch (error) {
      if (error instanceof Error && error.message === "Supplier profile not found") {
        return res.status(404).json({ error: "Supplier profile not found" });
      }
      res.status(400).json({ error: "Invalid supplier profile data" });
    }
  });

  // Business document routes
  app.get("/api/supplier-profiles/:profileId/documents", async (req, res) => {
    try {
      const documents = await storage.getBusinessDocuments(req.params.profileId);
      res.json(documents);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/supplier-profiles/:profileId/documents", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const validated = insertBusinessDocumentSchema.parse({
        ...req.body,
        profileId: req.params.profileId
      });

      // Normalize the file path from upload URL to object path
      if (validated.filePath && validated.filePath.startsWith("https://")) {
        validated.filePath = objectStorageService.normalizeObjectEntityPath(validated.filePath);
      }

      const document = await storage.createBusinessDocument(validated);
      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating business document:", error);
      res.status(400).json({ error: "Invalid document data" });
    }
  });

  app.put("/api/documents/:id", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const validated = insertBusinessDocumentSchema.partial().parse(req.body);

      // Normalize the file path from upload URL to object path
      if (validated.filePath && validated.filePath.startsWith("https://")) {
        validated.filePath = objectStorageService.normalizeObjectEntityPath(validated.filePath);
      }

      const document = await storage.updateBusinessDocument(req.params.id, validated);
      res.json(document);
    } catch (error) {
      if (error instanceof Error && error.message === "Business document not found") {
        return res.status(404).json({ error: "Document not found" });
      }
      console.error("Error updating business document:", error);
      res.status(400).json({ error: "Invalid document data" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      await storage.deleteBusinessDocument(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}