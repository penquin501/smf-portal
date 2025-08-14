import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ObjectUploader } from "@/components/ObjectUploader";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeftIcon, DocumentIcon, CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import type { BusinessDocument } from "@shared/schema";

export default function BusinessDocumentsPage() {
  const { profileId } = useParams<{ profileId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery({
    queryKey: ['/api/supplier-profiles', profileId, 'documents'],
    queryFn: () => apiRequest(`/api/supplier-profiles/${profileId}/documents`)
  });

  const updateDocumentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiRequest(`/api/documents/${id}`, {
        method: "PUT",
        body: data
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/supplier-profiles', profileId, 'documents'] });
    }
  });

  const handleFileUpload = async (document: BusinessDocument) => {
    try {
      const uploadResponse = await apiRequest("/api/objects/upload", {
        method: "POST"
      });
      
      return {
        method: "PUT" as const,
        url: uploadResponse.uploadURL
      };
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get upload URL",
        variant: "destructive"
      });
      throw error;
    }
  };

  const handleUploadComplete = async (document: BusinessDocument, result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      
      try {
        await updateDocumentMutation.mutateAsync({
          id: document.id,
          data: {
            fileName: uploadedFile.name,
            filePath: uploadedFile.uploadURL,
            isUploaded: true
          }
        });
        
        toast({
          title: "Document Uploaded",
          description: `${document.documentType} has been uploaded successfully.`
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to save document information",
          variant: "destructive"
        });
      }
    }
  };

  const handleContinue = () => {
    setLocation(`/thank-you/${profileId}`);
  };

  const handleBack = () => {
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading documents...</p>
        </div>
      </div>
    );
  }

  const requiredDocuments = documents?.filter((doc: BusinessDocument) => doc.isRequired) || [];
  const optionalDocuments = documents?.filter((doc: BusinessDocument) => !doc.isRequired) || [];
  const uploadedCount = documents?.filter((doc: BusinessDocument) => doc.isUploaded).length || 0;
  const requiredUploadedCount = requiredDocuments.filter((doc: BusinessDocument) => doc.isUploaded).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="border-b border-border bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <div className="smf-container">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeftIcon className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">S</span>
                </div>
                <span className="text-xl font-bold text-primary">SMF</span>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              Step 3 of 4: Business Documents
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white/50 dark:bg-gray-800/50 border-b border-border">
        <div className="smf-container">
          <div className="flex items-center justify-center py-4">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-2">
                <div className="progress-step completed">1</div>
                <span className="text-sm text-muted-foreground">Consent</span>
              </div>
              <div className="w-12 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="progress-step completed">2</div>
                <span className="text-sm text-muted-foreground">Profile</span>
              </div>
              <div className="w-12 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="progress-step active">3</div>
                <span className="text-sm font-medium">Documents</span>
              </div>
              <div className="w-12 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="progress-step pending">4</div>
                <span className="text-sm text-muted-foreground">Complete</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="smf-container py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Business Documents
            </h1>
            <p className="text-lg text-muted-foreground mb-4">
              Upload your business documents to complete your application
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>{uploadedCount} of {documents?.length || 0} documents uploaded</span>
              </div>
              <div className="flex items-center space-x-2">
                <ExclamationTriangleIcon className="w-4 h-4 text-orange-500" />
                <span>{requiredUploadedCount} of {requiredDocuments.length} required documents</span>
              </div>
            </div>
          </div>

          {/* Required Documents */}
          <Card className="smf-card mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ExclamationTriangleIcon className="w-5 h-5 text-orange-500" />
                <span>Required Documents</span>
                <Badge variant="secondary">{requiredUploadedCount}/{requiredDocuments.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="document-grid">
                {requiredDocuments.map((document: BusinessDocument) => (
                  <div 
                    key={document.id} 
                    className={`document-card required ${document.isUploaded ? 'uploaded' : ''}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {document.isUploaded ? (
                          <CheckCircleIcon className="w-6 h-6 text-green-500" />
                        ) : (
                          <DocumentIcon className="w-6 h-6 text-orange-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium truncate">
                          {document.documentType}
                        </h3>
                        {document.isUploaded ? (
                          <p className="text-xs text-green-600 mt-1">
                            ✓ {document.fileName}
                          </p>
                        ) : (
                          <p className="text-xs text-muted-foreground mt-1">
                            Required document - please upload
                          </p>
                        )}
                        <div className="mt-3">
                          <ObjectUploader
                            maxNumberOfFiles={1}
                            maxFileSize={10485760}
                            onGetUploadParameters={() => handleFileUpload(document)}
                            onComplete={(result) => handleUploadComplete(document, result)}
                            buttonClassName="w-full text-xs"
                          >
                            {document.isUploaded ? "Replace" : "Upload"}
                          </ObjectUploader>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Optional Documents */}
          <Card className="smf-card mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DocumentIcon className="w-5 h-5 text-blue-500" />
                <span>Optional Documents</span>
                <Badge variant="outline">
                  {optionalDocuments.filter((doc: BusinessDocument) => doc.isUploaded).length}/{optionalDocuments.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="document-grid">
                {optionalDocuments.map((document: BusinessDocument) => (
                  <div 
                    key={document.id} 
                    className={`document-card ${document.isUploaded ? 'uploaded' : ''}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {document.isUploaded ? (
                          <CheckCircleIcon className="w-6 h-6 text-green-500" />
                        ) : (
                          <DocumentIcon className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium truncate">
                          {document.documentType}
                        </h3>
                        {document.isUploaded ? (
                          <p className="text-xs text-green-600 mt-1">
                            ✓ {document.fileName}
                          </p>
                        ) : (
                          <p className="text-xs text-muted-foreground mt-1">
                            Optional document
                          </p>
                        )}
                        <div className="mt-3">
                          <ObjectUploader
                            maxNumberOfFiles={1}
                            maxFileSize={10485760}
                            onGetUploadParameters={() => handleFileUpload(document)}
                            onComplete={(result) => handleUploadComplete(document, result)}
                            buttonClassName="w-full text-xs"
                          >
                            {document.isUploaded ? "Replace" : "Upload"}
                          </ObjectUploader>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-center">
            <Button 
              onClick={handleContinue}
              className="smf-button-primary text-lg px-8 py-4"
            >
              Continue to Summary
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}