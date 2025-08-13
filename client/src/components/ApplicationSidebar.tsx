import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  CheckCircle, 
  Shield, 
  FileText, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Building2,
  Users,
  RefreshCw
} from "lucide-react";

interface ApplicationSidebarProps {
  applicationId: string | null;
  application?: any;
}

export default function ApplicationSidebar({ 
  applicationId, 
  application 
}: ApplicationSidebarProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch additional data for risk assessment
  const { data: financialData } = useQuery({
    queryKey: ["/api/applications", applicationId, "financial-data"],
    enabled: !!applicationId,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "documents"],
    enabled: !!applicationId,
  });

  const { data: buyerRelations = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "buyer-relations"],
    enabled: !!applicationId,
  });

  // Risk assessment mutation
  const riskAssessmentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/applications/${applicationId}/risk-assessment`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId] });
      toast({
        title: "Risk Assessment Updated",
        description: "Risk assessment has been recalculated based on current data.",
      });
    },
    onError: () => {
      toast({
        title: "Assessment Failed",
        description: "Failed to update risk assessment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (value: string | null) => {
    if (!value) return "N/A";
    const num = parseFloat(value);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(num);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "submitted":
        return "bg-blue-100 text-blue-800";
      case "under_review":
        return "bg-amber-100 text-amber-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskGradeColor = (grade: string) => {
    if (grade.startsWith("A")) return "text-green-600";
    if (grade.startsWith("B")) return "text-blue-600";
    if (grade.startsWith("C")) return "text-amber-600";
    return "text-red-600";
  };

  const getCompletionPercentage = () => {
    if (!applicationId) return 0;
    
    let completed = 0;
    const total = 5;
    
    // Check each step completion
    if (application?.companyId) completed += 1;
    if (financialData) completed += 1;
    if (buyerRelations.length > 0) completed += 1;
    if (documents.length > 0) completed += 1;
    if (application?.status === "submitted") completed += 1;
    
    return Math.round((completed / total) * 100);
  };

  const getRequiredDocumentsStatus = () => {
    const requiredTypes = [
      "certificate_of_incorporation",
      "business_license", 
      "financial_statements",
      "bank_statements",
      "kyc_documentation"
    ];
    
    const uploadedRequired = requiredTypes.filter(type => 
      documents.some((doc: any) => doc.documentType === type)
    );
    
    return {
      uploaded: uploadedRequired.length,
      total: requiredTypes.length,
    };
  };

  if (!applicationId) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-gray-500">
              <FileText className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">Start an application to see details</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completionPercentage = getCompletionPercentage();
  const documentStatus = getRequiredDocumentsStatus();

  return (
    <div className="space-y-6">
      {/* Application Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <FileText className="h-5 w-5 text-primary mr-2" />
            Application Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Application ID:</span>
              <span className="text-sm font-medium text-gray-900">
                {applicationId.substring(0, 8)}...
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Requested Amount:</span>
              <span className="text-sm font-medium text-green-600">
                {formatCurrency(application?.requestedAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Purpose:</span>
              <span className="text-sm font-medium text-gray-900">
                {application?.purpose || "Not specified"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Status:</span>
              <Badge 
                className={`${getStatusColor(application?.status || "draft")} border-none text-xs`}
              >
                {application?.status || "draft"}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Created:</span>
              <span className="text-sm text-gray-900">
                {formatDate(application?.createdAt)}
              </span>
            </div>
          </div>

          <Separator />

          {/* Progress */}
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Completion Progress</span>
              <span>{completionPercentage}%</span>
            </div>
            <Progress value={completionPercentage} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Risk Assessment */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center">
              <Shield className="h-5 w-5 text-secondary mr-2" />
              Risk Assessment
            </CardTitle>
            {financialData && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => riskAssessmentMutation.mutate()}
                disabled={riskAssessmentMutation.isPending}
              >
                <RefreshCw className={`h-3 w-3 ${riskAssessmentMutation.isPending ? 'animate-spin' : ''}`} />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {application?.riskGrade ? (
            <div className="space-y-4">
              <div className="text-center">
                <div className={`text-2xl font-bold ${getRiskGradeColor(application.riskGrade)}`}>
                  {application.riskGrade}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {application.riskGrade.startsWith("A") ? "Low Risk" :
                   application.riskGrade.startsWith("B") ? "Medium Risk" :
                   "High Risk"}
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Credit History</span>
                  <div className="flex items-center">
                    <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-14 h-2 bg-green-500 rounded-full"></div>
                    </div>
                    <span className="text-xs text-green-600 font-medium">Good</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Financial Health</span>
                  <div className="flex items-center">
                    <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-12 h-2 bg-green-500 rounded-full"></div>
                    </div>
                    <span className="text-xs text-green-600 font-medium">Strong</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Industry Risk</span>
                  <div className="flex items-center">
                    <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-10 h-2 bg-amber-500 rounded-full"></div>
                    </div>
                    <span className="text-xs text-amber-600 font-medium">Medium</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">Complete financial data to see risk assessment</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Application Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Application Statistics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <Building2 className="h-6 w-6 text-blue-600 mx-auto mb-1" />
              <div className="text-sm font-medium text-blue-900">Company</div>
              <div className="text-xs text-blue-700">
                {application?.companyId ? "Complete" : "Pending"}
              </div>
            </div>
            
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600 mx-auto mb-1" />
              <div className="text-sm font-medium text-green-900">Financial</div>
              <div className="text-xs text-green-700">
                {financialData ? "Complete" : "Pending"}
              </div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <Users className="h-6 w-6 text-purple-600 mx-auto mb-1" />
              <div className="text-sm font-medium text-purple-900">Buyers</div>
              <div className="text-xs text-purple-700">
                {buyerRelations.length} added
              </div>
            </div>
            
            <div className="text-center p-3 bg-amber-50 rounded-lg">
              <FileText className="h-6 w-6 text-amber-600 mx-auto mb-1" />
              <div className="text-sm font-medium text-amber-900">Documents</div>
              <div className="text-xs text-amber-700">
                {documentStatus.uploaded}/{documentStatus.total} required
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Required Documents Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <FileText className="h-5 w-5 text-accent mr-2" />
            Required Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { type: "certificate_of_incorporation", title: "Certificate of Incorporation" },
              { type: "business_license", title: "Business License" },
              { type: "financial_statements", title: "Financial Statements" },
              { type: "bank_statements", title: "Bank Statements" },
              { type: "kyc_documentation", title: "KYC Documentation" },
            ].map((doc) => {
              const isUploaded = documents.some((d: any) => d.documentType === doc.type);
              return (
                <div key={doc.type} className="flex items-center">
                  {isUploaded ? (
                    <CheckCircle className="h-4 w-4 text-green-500 mr-3" />
                  ) : (
                    <Clock className="h-4 w-4 text-gray-400 mr-3" />
                  )}
                  <span className={`text-sm ${isUploaded ? 'text-gray-900' : 'text-gray-500'}`}>
                    {doc.title}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
