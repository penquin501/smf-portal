import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InsertDocument } from "@shared/schema";
import { 
  FileText, 
  Upload, 
  Check, 
  X, 
  Download,
  ArrowRight, 
  ArrowLeft, 
  Save,
  AlertCircle,
  Clock
} from "lucide-react";
import type { UploadResult } from "@uppy/core";

interface DocumentsStepProps {
  applicationId: string | null;
  onNext: () => void;
  onPrevious: () => void;
}

const requiredDocuments = [
  {
    type: "certificate_of_incorporation",
    title: "Certificate of Incorporation",
    description: "Official company incorporation document",
    required: true,
  },
  {
    type: "business_license",
    title: "Business License",
    description: "Valid business operating license",
    required: true,
  },
  {
    type: "financial_statements",
    title: "Financial Statements",
    description: "Audited financial statements (last 2 years)",
    required: true,
  },
  {
    type: "bank_statements",
    title: "Bank Statements",
    description: "Bank statements (last 6 months)",
    required: true,
  },
  {
    type: "tax_returns",
    title: "Tax Returns",
    description: "Corporate tax returns (last 2 years)",
    required: true,
  },
  {
    type: "purchase_orders",
    title: "Purchase Orders",
    description: "Recent purchase orders from buyers",
    required: false,
  },
  {
    type: "kyc_documentation",
    title: "KYC Documentation",
    description: "Identity documents of authorized signatories",
    required: true,
  },
  {
    type: "board_resolution",
    title: "Board Resolution",
    description: "Board resolution authorizing loan application",
    required: false,
  },
];

export default function DocumentsStep({ 
  applicationId, 
  onNext, 
  onPrevious 
}: DocumentsStepProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);

  // Fetch existing documents
  const { data: documents = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "documents"],
    enabled: !!applicationId,
  });

  // Get upload URL mutation
  const getUploadUrlMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/objects/upload");
      return response.json();
    },
  });

  // Save document mutation
  const saveDocumentMutation = useMutation({
    mutationFn: async (data: InsertDocument) => {
      const response = await apiRequest("POST", `/api/applications/${applicationId}/documents`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId, "documents"] });
      setUploadingDocType(null);
      toast({
        title: "Document Uploaded",
        description: "Document has been uploaded and saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save document. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update application step mutation
  const updateApplicationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PUT", `/api/applications/${applicationId}`, {
        currentStep: 5,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId] });
    },
  });

  const handleGetUploadParameters = async () => {
    const result = await getUploadUrlMutation.mutateAsync();
    return {
      method: "PUT" as const,
      url: result.uploadURL,
    };
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0 && uploadingDocType) {
      const uploadedFile = result.successful[0];
      const filePath = uploadedFile.uploadURL || "";
      
      const documentData: InsertDocument = {
        applicationId: applicationId!,
        documentType: uploadingDocType,
        fileName: uploadedFile.name || "Unknown",
        filePath: filePath,
        fileSize: uploadedFile.size || 0,
        status: "uploaded",
      };

      saveDocumentMutation.mutate(documentData);
    }
  };

  const getDocumentStatus = (docType: string) => {
    const document = documents.find((doc: any) => doc.documentType === docType);
    return document?.status || null;
  };

  const isDocumentUploaded = (docType: string) => {
    return documents.some((doc: any) => doc.documentType === docType);
  };

  const getRequiredDocumentsStatus = () => {
    const requiredDocs = requiredDocuments.filter(doc => doc.required);
    const uploadedRequired = requiredDocs.filter(doc => isDocumentUploaded(doc.type));
    return {
      total: requiredDocs.length,
      uploaded: uploadedRequired.length,
      percentage: Math.round((uploadedRequired.length / requiredDocs.length) * 100),
    };
  };

  const handleNext = () => {
    updateApplicationMutation.mutate();
    onNext();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const documentStatus = getRequiredDocumentsStatus();

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <FileText className="h-6 w-6 text-primary mr-2" />
              Document Upload & Verification
            </CardTitle>
            <CardDescription className="mt-1">
              Upload required compliance and KYC documents for verification
            </CardDescription>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Step 4 of 5
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Progress Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-blue-900">Document Upload Progress</h3>
              <p className="text-blue-700">
                {documentStatus.uploaded} of {documentStatus.total} required documents uploaded
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-900">{documentStatus.percentage}%</div>
              <div className="text-sm text-blue-700">Complete</div>
            </div>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${documentStatus.percentage}%` }}
            ></div>
          </div>
        </div>

        {/* Document Upload Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {requiredDocuments.map((docType) => {
            const isUploaded = isDocumentUploaded(docType.type);
            const status = getDocumentStatus(docType.type);
            
            return (
              <Card key={docType.type} className="relative">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center">
                        {docType.title}
                        {docType.required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {docType.description}
                      </CardDescription>
                    </div>
                    <div className="ml-4">
                      {isUploaded ? (
                        status === "verified" ? (
                          <Badge className="bg-green-50 text-green-700 border-green-200">
                            <Check className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        ) : status === "rejected" ? (
                          <Badge variant="destructive">
                            <X className="h-3 w-3 mr-1" />
                            Rejected
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        )
                      ) : (
                        docType.required && (
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Required
                          </Badge>
                        )
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {isUploaded ? (
                    <div className="space-y-2">
                      <p className="text-sm text-green-600 font-medium flex items-center">
                        <Check className="h-4 w-4 mr-2" />
                        Document uploaded successfully
                      </p>
                      <Button variant="outline" size="sm" className="w-full">
                        <Download className="h-4 w-4 mr-2" />
                        View Document
                      </Button>
                    </div>
                  ) : (
                    <ObjectUploader
                      maxNumberOfFiles={1}
                      maxFileSize={10485760} // 10MB
                      onGetUploadParameters={handleGetUploadParameters}
                      onComplete={handleUploadComplete}
                      buttonClassName="w-full"
                    >
                      <div 
                        className="flex items-center justify-center" 
                        onClick={() => setUploadingDocType(docType.type)}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Document
                      </div>
                    </ObjectUploader>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Uploaded Documents Table */}
        {documents.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Uploaded Documents</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document Type</TableHead>
                    <TableHead>File Name</TableHead>
                    <TableHead>File Size</TableHead>
                    <TableHead>Upload Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((document: any) => (
                    <TableRow key={document.id}>
                      <TableCell className="font-medium">
                        {requiredDocuments.find(d => d.type === document.documentType)?.title || document.documentType}
                      </TableCell>
                      <TableCell>{document.fileName}</TableCell>
                      <TableCell>{formatFileSize(document.fileSize)}</TableCell>
                      <TableCell>{formatDate(document.uploadedAt)}</TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={
                            document.status === "verified" ? "bg-green-50 text-green-700 border-green-200" :
                            document.status === "rejected" ? "bg-red-50 text-red-700 border-red-200" :
                            "bg-amber-50 text-amber-700 border-amber-200"
                          }
                        >
                          {document.status === "verified" && <Check className="h-3 w-3 mr-1" />}
                          {document.status === "rejected" && <X className="h-3 w-3 mr-1" />}
                          {document.status === "uploaded" && <Clock className="h-3 w-3 mr-1" />}
                          {document.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Upload Guidelines */}
        <Card className="bg-gray-50">
          <CardHeader>
            <CardTitle className="text-lg">Upload Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center">
                <Check className="h-4 w-4 text-green-600 mr-2" />
                Accepted formats: PDF, DOC, DOCX, JPG, PNG
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 text-green-600 mr-2" />
                Maximum file size: 10MB per document
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 text-green-600 mr-2" />
                Documents must be clear and legible
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 text-green-600 mr-2" />
                All required documents must be uploaded before proceeding
              </li>
              <li className="flex items-center">
                <AlertCircle className="h-4 w-4 text-amber-600 mr-2" />
                Documents are automatically encrypted and stored securely
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <Button type="button" variant="outline" onClick={onPrevious}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous: Buyer Relations
          </Button>
          <div className="flex items-center space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleNext}
              disabled={updateApplicationMutation.isPending}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Progress
            </Button>
            <Button 
              onClick={handleNext}
              disabled={updateApplicationMutation.isPending || documentStatus.percentage < 100}
            >
              Next: Review & Submit
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
