import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCompanySchema, 
  insertApplicationSchema,
  insertBankingInfoSchema,
  insertFinancialDataSchema,
  insertCreditLineSchema,
  insertBuyerRelationSchema,
  insertInvoiceSchema,
  insertDocumentSchema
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

  // Company routes
  app.get("/api/companies/:id", async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/companies", async (req, res) => {
    try {
      const validated = insertCompanySchema.parse(req.body);
      const company = await storage.createCompany(validated);
      res.status(201).json(company);
    } catch (error) {
      res.status(400).json({ error: "Invalid company data" });
    }
  });

  app.put("/api/companies/:id", async (req, res) => {
    try {
      const validated = insertCompanySchema.partial().parse(req.body);
      const company = await storage.updateCompany(req.params.id, validated);
      res.json(company);
    } catch (error) {
      if (error.message === "Company not found") {
        return res.status(404).json({ error: "Company not found" });
      }
      res.status(400).json({ error: "Invalid company data" });
    }
  });

  // Application routes
  app.get("/api/applications/:id", async (req, res) => {
    try {
      const application = await storage.getApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }
      res.json(application);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/companies/:companyId/applications", async (req, res) => {
    try {
      const applications = await storage.getApplicationsByCompany(req.params.companyId);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/applications", async (req, res) => {
    try {
      const validated = insertApplicationSchema.parse(req.body);
      const application = await storage.createApplication(validated);
      res.status(201).json(application);
    } catch (error) {
      res.status(400).json({ error: "Invalid application data" });
    }
  });

  app.put("/api/applications/:id", async (req, res) => {
    try {
      const validated = insertApplicationSchema.partial().parse(req.body);
      const application = await storage.updateApplication(req.params.id, validated);
      res.json(application);
    } catch (error) {
      if (error.message === "Application not found") {
        return res.status(404).json({ error: "Application not found" });
      }
      res.status(400).json({ error: "Invalid application data" });
    }
  });

  // Banking info routes
  app.get("/api/applications/:applicationId/banking-info", async (req, res) => {
    try {
      const bankingInfo = await storage.getBankingInfo(req.params.applicationId);
      res.json(bankingInfo);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/applications/:applicationId/banking-info", async (req, res) => {
    try {
      const validated = insertBankingInfoSchema.parse({
        ...req.body,
        applicationId: req.params.applicationId
      });
      const bankingInfo = await storage.createBankingInfo(validated);
      res.status(201).json(bankingInfo);
    } catch (error) {
      res.status(400).json({ error: "Invalid banking info data" });
    }
  });

  app.put("/api/applications/:applicationId/banking-info", async (req, res) => {
    try {
      const validated = insertBankingInfoSchema.partial().parse(req.body);
      const bankingInfo = await storage.updateBankingInfo(req.params.applicationId, validated);
      res.json(bankingInfo);
    } catch (error) {
      if (error.message === "Banking info not found") {
        return res.status(404).json({ error: "Banking info not found" });
      }
      res.status(400).json({ error: "Invalid banking info data" });
    }
  });

  // Financial data routes
  app.get("/api/applications/:applicationId/financial-data", async (req, res) => {
    try {
      const financialData = await storage.getFinancialData(req.params.applicationId);
      res.json(financialData);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/applications/:applicationId/financial-data", async (req, res) => {
    try {
      const validated = insertFinancialDataSchema.parse({
        ...req.body,
        applicationId: req.params.applicationId
      });
      const financialData = await storage.createFinancialData(validated);
      res.status(201).json(financialData);
    } catch (error) {
      res.status(400).json({ error: "Invalid financial data" });
    }
  });

  app.put("/api/applications/:applicationId/financial-data", async (req, res) => {
    try {
      const validated = insertFinancialDataSchema.partial().parse(req.body);
      const financialData = await storage.updateFinancialData(req.params.applicationId, validated);
      res.json(financialData);
    } catch (error) {
      if (error.message === "Financial data not found") {
        return res.status(404).json({ error: "Financial data not found" });
      }
      res.status(400).json({ error: "Invalid financial data" });
    }
  });

  // Credit lines routes
  app.get("/api/applications/:applicationId/credit-lines", async (req, res) => {
    try {
      const creditLines = await storage.getCreditLines(req.params.applicationId);
      res.json(creditLines);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/applications/:applicationId/credit-lines", async (req, res) => {
    try {
      const validated = insertCreditLineSchema.parse({
        ...req.body,
        applicationId: req.params.applicationId
      });
      const creditLine = await storage.createCreditLine(validated);
      res.status(201).json(creditLine);
    } catch (error) {
      res.status(400).json({ error: "Invalid credit line data" });
    }
  });

  app.put("/api/credit-lines/:id", async (req, res) => {
    try {
      const validated = insertCreditLineSchema.partial().parse(req.body);
      const creditLine = await storage.updateCreditLine(req.params.id, validated);
      res.json(creditLine);
    } catch (error) {
      if (error.message === "Credit line not found") {
        return res.status(404).json({ error: "Credit line not found" });
      }
      res.status(400).json({ error: "Invalid credit line data" });
    }
  });

  app.delete("/api/credit-lines/:id", async (req, res) => {
    try {
      await storage.deleteCreditLine(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Buyer relations routes
  app.get("/api/applications/:applicationId/buyer-relations", async (req, res) => {
    try {
      const buyerRelations = await storage.getBuyerRelations(req.params.applicationId);
      res.json(buyerRelations);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/applications/:applicationId/buyer-relations", async (req, res) => {
    try {
      const validated = insertBuyerRelationSchema.parse({
        ...req.body,
        applicationId: req.params.applicationId
      });
      const buyerRelation = await storage.createBuyerRelation(validated);
      res.status(201).json(buyerRelation);
    } catch (error) {
      res.status(400).json({ error: "Invalid buyer relation data" });
    }
  });

  // Invoice routes
  app.get("/api/applications/:applicationId/invoices", async (req, res) => {
    try {
      const invoices = await storage.getInvoices(req.params.applicationId);
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/applications/:applicationId/invoices", async (req, res) => {
    try {
      const validated = insertInvoiceSchema.parse({
        ...req.body,
        applicationId: req.params.applicationId
      });
      const invoice = await storage.createInvoice(validated);
      res.status(201).json(invoice);
    } catch (error) {
      res.status(400).json({ error: "Invalid invoice data" });
    }
  });

  // Document routes
  app.get("/api/applications/:applicationId/documents", async (req, res) => {
    try {
      const documents = await storage.getDocuments(req.params.applicationId);
      res.json(documents);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/applications/:applicationId/documents", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const validated = insertDocumentSchema.parse({
        ...req.body,
        applicationId: req.params.applicationId
      });

      // Normalize the file path from upload URL to object path
      if (validated.filePath.startsWith("https://")) {
        validated.filePath = objectStorageService.normalizeObjectEntityPath(validated.filePath);
      }

      const document = await storage.createDocument(validated);
      res.status(201).json(document);
    } catch (error) {
      res.status(400).json({ error: "Invalid document data" });
    }
  });

  app.put("/api/documents/:id", async (req, res) => {
    try {
      const validated = insertDocumentSchema.partial().parse(req.body);
      const document = await storage.updateDocument(req.params.id, validated);
      res.json(document);
    } catch (error) {
      if (error.message === "Document not found") {
        return res.status(404).json({ error: "Document not found" });
      }
      res.status(400).json({ error: "Invalid document data" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      await storage.deleteDocument(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Risk assessment endpoint
  app.post("/api/applications/:applicationId/risk-assessment", async (req, res) => {
    try {
      const application = await storage.getApplication(req.params.applicationId);
      const financialData = await storage.getFinancialData(req.params.applicationId);
      
      if (!application || !financialData) {
        return res.status(404).json({ error: "Application or financial data not found" });
      }

      // Simple risk scoring algorithm
      let score = 100;
      
      // Adjust based on financial ratios
      if (financialData.currentRatio && parseFloat(financialData.currentRatio) < 1.5) score -= 10;
      if (financialData.debtToEquity && parseFloat(financialData.debtToEquity) > 0.5) score -= 15;
      if (financialData.grossMargin && parseFloat(financialData.grossMargin) < 20) score -= 10;
      if (financialData.roa && parseFloat(financialData.roa) < 8) score -= 10;

      // Determine grade
      let grade = "A+";
      if (score >= 90) grade = "A+";
      else if (score >= 80) grade = "A";
      else if (score >= 70) grade = "B+";
      else if (score >= 60) grade = "B";
      else if (score >= 50) grade = "B-";
      else grade = "C";

      // Update application with risk assessment
      await storage.updateApplication(req.params.applicationId, {
        riskScore: score.toString(),
        riskGrade: grade
      });

      res.json({
        score,
        grade,
        factors: {
          creditHistory: score >= 80 ? "Good" : score >= 60 ? "Fair" : "Poor",
          financialHealth: score >= 85 ? "Strong" : score >= 65 ? "Good" : "Weak",
          industryRisk: "Medium" // Simplified for demo
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Risk assessment failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
