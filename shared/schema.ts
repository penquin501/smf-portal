import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Consent management
export const consents = pgTable("consents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pdpaAccepted: boolean("pdpa_accepted").notNull().default(false),
  dpaAccepted: boolean("dpa_accepted").notNull().default(false),
  acceptedAt: timestamp("accepted_at").defaultNow(),
});

// Supplier profile (simplified for ESCF portal)
export const supplierProfiles = pgTable("supplier_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consentId: varchar("consent_id").references(() => consents.id).notNull(),
  
  // Company Basic Information
  companyName: text("company_name").notNull(),
  registrationNumber: text("registration_number").notNull(),
  taxId: text("tax_id").notNull(),
  incorporationDate: text("incorporation_date").notNull(),
  businessStructure: text("business_structure").notNull(),
  
  // Contact Information
  contactPersonName: text("contact_person_name").notNull(),
  contactPersonPosition: text("contact_person_position").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  
  // Address Information
  registeredAddress: text("registered_address").notNull(),
  operatingAddress: text("operating_address"),
  
  // Business Information
  industry: text("industry").notNull(),
  businessDescription: text("business_description").notNull(),
  yearsInBusiness: text("years_in_business").notNull(),
  numberOfEmployees: text("number_of_employees").notNull(),
  
  // Financial Overview
  annualRevenue: text("annual_revenue").notNull(),
  mainCustomers: text("main_customers").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  status: text("status").notNull().default("draft"), // draft, submitted, under_review
});

// Document management for 18 business documents
export const businessDocuments = pgTable("business_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  profileId: varchar("profile_id").references(() => supplierProfiles.id).notNull(),
  documentType: text("document_type").notNull(),
  fileName: text("file_name"),
  filePath: text("file_path"),
  uploadedAt: timestamp("uploaded_at"),
  isRequired: boolean("is_required").notNull().default(false),
  isUploaded: boolean("is_uploaded").notNull().default(false),
});

// Document types for the 18 business documents
export const BUSINESS_DOCUMENT_TYPES = [
  "Company Registration Certificate",
  "Business License",
  "Tax Registration Certificate", 
  "VAT Certificate",
  "Memorandum of Association",
  "Articles of Association",
  "Share Certificate",
  "Board Resolution",
  "Financial Statements (Last 2 Years)",
  "Management Accounts",
  "Bank Statements (Last 6 Months)",
  "Trade References",
  "Insurance Certificates",
  "Quality Certifications",
  "Contract Samples",
  "Purchase Orders",
  "Invoice Samples",
  "Other Supporting Documents"
] as const;

// Insert schemas
export const insertConsentSchema = createInsertSchema(consents).omit({
  id: true,
  acceptedAt: true,
});

export const insertSupplierProfileSchema = createInsertSchema(supplierProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusinessDocumentSchema = createInsertSchema(businessDocuments).omit({
  id: true,
  uploadedAt: true,
});

// Types
export type Consent = typeof consents.$inferSelect;
export type InsertConsent = z.infer<typeof insertConsentSchema>;

export type SupplierProfile = typeof supplierProfiles.$inferSelect;
export type InsertSupplierProfile = z.infer<typeof insertSupplierProfileSchema>;

export type BusinessDocument = typeof businessDocuments.$inferSelect;
export type InsertBusinessDocument = z.infer<typeof insertBusinessDocumentSchema>;

export type BusinessDocumentType = typeof BUSINESS_DOCUMENT_TYPES[number];
