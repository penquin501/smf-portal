import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  registrationNumber: text("registration_number").notNull(),
  taxId: text("tax_id").notNull(),
  businessStructure: text("business_structure").notNull(),
  incorporationDate: text("incorporation_date").notNull(),
  industry: text("industry").notNull(),
  primaryActivity: text("primary_activity").notNull(),
  registeredAddress: text("registered_address").notNull(),
  operatingAddress: text("operating_address"),
  contactPerson: text("contact_person").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  website: text("website"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").references(() => companies.id).notNull(),
  status: text("status").notNull().default("draft"), // draft, submitted, under_review, approved, rejected
  currentStep: integer("current_step").notNull().default(1),
  requestedAmount: decimal("requested_amount", { precision: 15, scale: 2 }),
  purpose: text("purpose"),
  repaymentTerms: text("repayment_terms"),
  expectedRate: text("expected_rate"),
  riskScore: text("risk_score"),
  riskGrade: text("risk_grade"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  submittedAt: timestamp("submitted_at"),
});

export const bankingInfo = pgTable("banking_info", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id).notNull(),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  swiftCode: text("swift_code").notNull(),
  accountType: text("account_type").notNull(),
});

export const financialData = pgTable("financial_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id).notNull(),
  annualRevenue: decimal("annual_revenue", { precision: 15, scale: 2 }).notNull(),
  monthlyRevenue: decimal("monthly_revenue", { precision: 15, scale: 2 }).notNull(),
  creditRating: text("credit_rating"),
  workingCapital: decimal("working_capital", { precision: 15, scale: 2 }),
  dso: integer("dso"), // Days Sales Outstanding
  currentRatio: decimal("current_ratio", { precision: 5, scale: 2 }),
  debtToEquity: decimal("debt_to_equity", { precision: 5, scale: 2 }),
  grossMargin: decimal("gross_margin", { precision: 5, scale: 2 }),
  roa: decimal("roa", { precision: 5, scale: 2 }), // Return on Assets
});

export const creditLines = pgTable("credit_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id).notNull(),
  lender: text("lender").notNull(),
  creditLimit: decimal("credit_limit", { precision: 15, scale: 2 }).notNull(),
  outstanding: decimal("outstanding", { precision: 15, scale: 2 }).notNull(),
  utilization: decimal("utilization", { precision: 5, scale: 2 }).notNull(),
  status: text("status").notNull(),
});

export const buyerRelations = pgTable("buyer_relations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id).notNull(),
  buyerName: text("buyer_name").notNull(),
  buyerRegistration: text("buyer_registration").notNull(),
  relationshipDuration: text("relationship_duration").notNull(),
  averageMonthlySales: decimal("average_monthly_sales", { precision: 15, scale: 2 }).notNull(),
  paymentTerms: text("payment_terms").notNull(),
  paymentHistory: text("payment_history").notNull(),
  poVolume: decimal("po_volume", { precision: 15, scale: 2 }),
});

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id).notNull(),
  invoiceNumber: text("invoice_number").notNull(),
  buyerName: text("buyer_name").notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  invoiceDate: text("invoice_date").notNull(),
  dueDate: text("due_date").notNull(),
  poNumber: text("po_number"),
  goodsDescription: text("goods_description").notNull(),
  deliveryStatus: text("delivery_status").notNull(),
  buyerApproval: boolean("buyer_approval").default(false),
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id).notNull(),
  documentType: text("document_type").notNull(),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  status: text("status").notNull().default("uploaded"), // uploaded, verified, rejected
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  submittedAt: true,
});

export const insertBankingInfoSchema = createInsertSchema(bankingInfo).omit({
  id: true,
});

export const insertFinancialDataSchema = createInsertSchema(financialData).omit({
  id: true,
});

export const insertCreditLineSchema = createInsertSchema(creditLines).omit({
  id: true,
});

export const insertBuyerRelationSchema = createInsertSchema(buyerRelations).omit({
  id: true,
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  uploadedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;

export type Application = typeof applications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;

export type BankingInfo = typeof bankingInfo.$inferSelect;
export type InsertBankingInfo = z.infer<typeof insertBankingInfoSchema>;

export type FinancialData = typeof financialData.$inferSelect;
export type InsertFinancialData = z.infer<typeof insertFinancialDataSchema>;

export type CreditLine = typeof creditLines.$inferSelect;
export type InsertCreditLine = z.infer<typeof insertCreditLineSchema>;

export type BuyerRelation = typeof buyerRelations.$inferSelect;
export type InsertBuyerRelation = z.infer<typeof insertBuyerRelationSchema>;

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;

export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
