import { 
  type Consent,
  type InsertConsent,
  type SupplierProfile,
  type InsertSupplierProfile,
  type BusinessDocument,
  type InsertBusinessDocument,
  BUSINESS_DOCUMENT_TYPES
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Consent operations
  createConsent(data: InsertConsent): Promise<Consent>;
  getConsent(id: string): Promise<Consent | null>;

  // Supplier profile operations
  createSupplierProfile(data: InsertSupplierProfile): Promise<SupplierProfile>;
  getSupplierProfile(id: string): Promise<SupplierProfile | null>;
  getSupplierProfileByConsent(consentId: string): Promise<SupplierProfile | null>;
  updateSupplierProfile(id: string, data: Partial<InsertSupplierProfile>): Promise<SupplierProfile>;

  // Business document operations
  createBusinessDocument(data: InsertBusinessDocument): Promise<BusinessDocument>;
  getBusinessDocuments(profileId: string): Promise<BusinessDocument[]>;
  updateBusinessDocument(id: string, data: Partial<InsertBusinessDocument>): Promise<BusinessDocument>;
  deleteBusinessDocument(id: string): Promise<void>;
  initializeBusinessDocuments(profileId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private consents: Map<string, Consent>;
  private supplierProfiles: Map<string, SupplierProfile>;
  private businessDocuments: Map<string, BusinessDocument>;

  constructor() {
    this.consents = new Map();
    this.supplierProfiles = new Map();
    this.businessDocuments = new Map();
  }

  // Consent operations
  async createConsent(insertConsent: InsertConsent): Promise<Consent> {
    const id = randomUUID();
    const consent: Consent = { 
      ...insertConsent, 
      id, 
      acceptedAt: new Date() 
    };
    this.consents.set(id, consent);
    return consent;
  }

  async getConsent(id: string): Promise<Consent | null> {
    return this.consents.get(id) || null;
  }

  // Supplier profile operations
  async createSupplierProfile(insertProfile: InsertSupplierProfile): Promise<SupplierProfile> {
    const id = randomUUID();
    const profile: SupplierProfile = { 
      ...insertProfile, 
      id, 
      createdAt: new Date(),
      updatedAt: new Date() 
    };
    this.supplierProfiles.set(id, profile);
    
    // Initialize all business documents for this profile
    await this.initializeBusinessDocuments(id);
    
    return profile;
  }

  async getSupplierProfile(id: string): Promise<SupplierProfile | null> {
    return this.supplierProfiles.get(id) || null;
  }

  async getSupplierProfileByConsent(consentId: string): Promise<SupplierProfile | null> {
    return Array.from(this.supplierProfiles.values()).find(profile => profile.consentId === consentId) || null;
  }

  async updateSupplierProfile(id: string, data: Partial<InsertSupplierProfile>): Promise<SupplierProfile> {
    const existing = this.supplierProfiles.get(id);
    if (!existing) {
      throw new Error("Supplier profile not found");
    }
    const updated: SupplierProfile = { 
      ...existing, 
      ...data, 
      updatedAt: new Date() 
    };
    this.supplierProfiles.set(id, updated);
    return updated;
  }

  // Business document operations
  async createBusinessDocument(insertDocument: InsertBusinessDocument): Promise<BusinessDocument> {
    const id = randomUUID();
    const document: BusinessDocument = { 
      ...insertDocument, 
      id,
      uploadedAt: insertDocument.fileName ? new Date() : null
    };
    this.businessDocuments.set(id, document);
    return document;
  }

  async getBusinessDocuments(profileId: string): Promise<BusinessDocument[]> {
    return Array.from(this.businessDocuments.values()).filter(doc => doc.profileId === profileId);
  }

  async updateBusinessDocument(id: string, data: Partial<InsertBusinessDocument>): Promise<BusinessDocument> {
    const existing = this.businessDocuments.get(id);
    if (!existing) {
      throw new Error("Business document not found");
    }
    const updated: BusinessDocument = { 
      ...existing, 
      ...data,
      uploadedAt: data.fileName ? new Date() : existing.uploadedAt,
      isUploaded: !!data.fileName || existing.isUploaded
    };
    this.businessDocuments.set(id, updated);
    return updated;
  }

  async deleteBusinessDocument(id: string): Promise<void> {
    this.businessDocuments.delete(id);
  }

  async initializeBusinessDocuments(profileId: string): Promise<void> {
    // Create placeholder records for all 18 business document types
    for (const documentType of BUSINESS_DOCUMENT_TYPES) {
      const id = randomUUID();
      const document: BusinessDocument = {
        id,
        profileId,
        documentType,
        fileName: null,
        filePath: null,
        uploadedAt: null,
        isRequired: this.isDocumentRequired(documentType),
        isUploaded: false
      };
      this.businessDocuments.set(id, document);
    }
  }

  private isDocumentRequired(documentType: string): boolean {
    // Mark some key documents as required
    const requiredDocs = [
      "Company Registration Certificate",
      "Business License", 
      "Tax Registration Certificate",
      "Financial Statements (Last 2 Years)"
    ];
    return requiredDocs.includes(documentType);
  }
}

export const storage = new MemStorage();