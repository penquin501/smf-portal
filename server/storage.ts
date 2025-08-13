import { 
  type User, 
  type InsertUser, 
  type Company, 
  type InsertCompany, 
  type Application, 
  type InsertApplication,
  type BankingInfo,
  type InsertBankingInfo,
  type FinancialData,
  type InsertFinancialData,
  type CreditLine,
  type InsertCreditLine,
  type BuyerRelation,
  type InsertBuyerRelation,
  type Invoice,
  type InsertInvoice,
  type Document,
  type InsertDocument
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Company operations
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company>;

  // Application operations
  getApplication(id: string): Promise<Application | undefined>;
  getApplicationsByCompany(companyId: string): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: string, application: Partial<InsertApplication>): Promise<Application>;

  // Banking info operations
  getBankingInfo(applicationId: string): Promise<BankingInfo | undefined>;
  createBankingInfo(bankingInfo: InsertBankingInfo): Promise<BankingInfo>;
  updateBankingInfo(applicationId: string, bankingInfo: Partial<InsertBankingInfo>): Promise<BankingInfo>;

  // Financial data operations
  getFinancialData(applicationId: string): Promise<FinancialData | undefined>;
  createFinancialData(financialData: InsertFinancialData): Promise<FinancialData>;
  updateFinancialData(applicationId: string, financialData: Partial<InsertFinancialData>): Promise<FinancialData>;

  // Credit lines operations
  getCreditLines(applicationId: string): Promise<CreditLine[]>;
  createCreditLine(creditLine: InsertCreditLine): Promise<CreditLine>;
  updateCreditLine(id: string, creditLine: Partial<InsertCreditLine>): Promise<CreditLine>;
  deleteCreditLine(id: string): Promise<void>;

  // Buyer relations operations
  getBuyerRelations(applicationId: string): Promise<BuyerRelation[]>;
  createBuyerRelation(buyerRelation: InsertBuyerRelation): Promise<BuyerRelation>;
  updateBuyerRelation(id: string, buyerRelation: Partial<InsertBuyerRelation>): Promise<BuyerRelation>;
  deleteBuyerRelation(id: string): Promise<void>;

  // Invoice operations
  getInvoices(applicationId: string): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: string): Promise<void>;

  // Document operations
  getDocuments(applicationId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, document: Partial<InsertDocument>): Promise<Document>;
  deleteDocument(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private companies: Map<string, Company>;
  private applications: Map<string, Application>;
  private bankingInfo: Map<string, BankingInfo>;
  private financialData: Map<string, FinancialData>;
  private creditLines: Map<string, CreditLine>;
  private buyerRelations: Map<string, BuyerRelation>;
  private invoices: Map<string, Invoice>;
  private documents: Map<string, Document>;

  constructor() {
    this.users = new Map();
    this.companies = new Map();
    this.applications = new Map();
    this.bankingInfo = new Map();
    this.financialData = new Map();
    this.creditLines = new Map();
    this.buyerRelations = new Map();
    this.invoices = new Map();
    this.documents = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Company operations
  async getCompany(id: string): Promise<Company | undefined> {
    return this.companies.get(id);
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const id = randomUUID();
    const company: Company = { 
      ...insertCompany, 
      id, 
      createdAt: new Date() 
    };
    this.companies.set(id, company);
    return company;
  }

  async updateCompany(id: string, updates: Partial<InsertCompany>): Promise<Company> {
    const company = this.companies.get(id);
    if (!company) {
      throw new Error("Company not found");
    }
    const updatedCompany = { ...company, ...updates };
    this.companies.set(id, updatedCompany);
    return updatedCompany;
  }

  // Application operations
  async getApplication(id: string): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async getApplicationsByCompany(companyId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(app => app.companyId === companyId);
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const application: Application = {
      ...insertApplication,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      submittedAt: null,
    };
    this.applications.set(id, application);
    return application;
  }

  async updateApplication(id: string, updates: Partial<InsertApplication>): Promise<Application> {
    const application = this.applications.get(id);
    if (!application) {
      throw new Error("Application not found");
    }
    const updatedApplication = { 
      ...application, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.applications.set(id, updatedApplication);
    return updatedApplication;
  }

  // Banking info operations
  async getBankingInfo(applicationId: string): Promise<BankingInfo | undefined> {
    return Array.from(this.bankingInfo.values()).find(info => info.applicationId === applicationId);
  }

  async createBankingInfo(insertBankingInfo: InsertBankingInfo): Promise<BankingInfo> {
    const id = randomUUID();
    const bankingInfo: BankingInfo = { ...insertBankingInfo, id };
    this.bankingInfo.set(id, bankingInfo);
    return bankingInfo;
  }

  async updateBankingInfo(applicationId: string, updates: Partial<InsertBankingInfo>): Promise<BankingInfo> {
    const existing = await this.getBankingInfo(applicationId);
    if (!existing) {
      throw new Error("Banking info not found");
    }
    const updated = { ...existing, ...updates };
    this.bankingInfo.set(existing.id, updated);
    return updated;
  }

  // Financial data operations
  async getFinancialData(applicationId: string): Promise<FinancialData | undefined> {
    return Array.from(this.financialData.values()).find(data => data.applicationId === applicationId);
  }

  async createFinancialData(insertFinancialData: InsertFinancialData): Promise<FinancialData> {
    const id = randomUUID();
    const financialData: FinancialData = { ...insertFinancialData, id };
    this.financialData.set(id, financialData);
    return financialData;
  }

  async updateFinancialData(applicationId: string, updates: Partial<InsertFinancialData>): Promise<FinancialData> {
    const existing = await this.getFinancialData(applicationId);
    if (!existing) {
      throw new Error("Financial data not found");
    }
    const updated = { ...existing, ...updates };
    this.financialData.set(existing.id, updated);
    return updated;
  }

  // Credit lines operations
  async getCreditLines(applicationId: string): Promise<CreditLine[]> {
    return Array.from(this.creditLines.values()).filter(line => line.applicationId === applicationId);
  }

  async createCreditLine(insertCreditLine: InsertCreditLine): Promise<CreditLine> {
    const id = randomUUID();
    const creditLine: CreditLine = { ...insertCreditLine, id };
    this.creditLines.set(id, creditLine);
    return creditLine;
  }

  async updateCreditLine(id: string, updates: Partial<InsertCreditLine>): Promise<CreditLine> {
    const creditLine = this.creditLines.get(id);
    if (!creditLine) {
      throw new Error("Credit line not found");
    }
    const updated = { ...creditLine, ...updates };
    this.creditLines.set(id, updated);
    return updated;
  }

  async deleteCreditLine(id: string): Promise<void> {
    this.creditLines.delete(id);
  }

  // Buyer relations operations
  async getBuyerRelations(applicationId: string): Promise<BuyerRelation[]> {
    return Array.from(this.buyerRelations.values()).filter(rel => rel.applicationId === applicationId);
  }

  async createBuyerRelation(insertBuyerRelation: InsertBuyerRelation): Promise<BuyerRelation> {
    const id = randomUUID();
    const buyerRelation: BuyerRelation = { ...insertBuyerRelation, id };
    this.buyerRelations.set(id, buyerRelation);
    return buyerRelation;
  }

  async updateBuyerRelation(id: string, updates: Partial<InsertBuyerRelation>): Promise<BuyerRelation> {
    const buyerRelation = this.buyerRelations.get(id);
    if (!buyerRelation) {
      throw new Error("Buyer relation not found");
    }
    const updated = { ...buyerRelation, ...updates };
    this.buyerRelations.set(id, updated);
    return updated;
  }

  async deleteBuyerRelation(id: string): Promise<void> {
    this.buyerRelations.delete(id);
  }

  // Invoice operations
  async getInvoices(applicationId: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(invoice => invoice.applicationId === applicationId);
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoice: Invoice = { ...insertInvoice, id };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const invoice = this.invoices.get(id);
    if (!invoice) {
      throw new Error("Invoice not found");
    }
    const updated = { ...invoice, ...updates };
    this.invoices.set(id, updated);
    return updated;
  }

  async deleteInvoice(id: string): Promise<void> {
    this.invoices.delete(id);
  }

  // Document operations
  async getDocuments(applicationId: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(doc => doc.applicationId === applicationId);
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = { 
      ...insertDocument, 
      id, 
      uploadedAt: new Date() 
    };
    this.documents.set(id, document);
    return document;
  }

  async updateDocument(id: string, updates: Partial<InsertDocument>): Promise<Document> {
    const document = this.documents.get(id);
    if (!document) {
      throw new Error("Document not found");
    }
    const updated = { ...document, ...updates };
    this.documents.set(id, updated);
    return updated;
  }

  async deleteDocument(id: string): Promise<void> {
    this.documents.delete(id);
  }
}

export const storage = new MemStorage();
