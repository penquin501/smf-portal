import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  CheckCircle, 
  Building2,
  TrendingUp,
  FileText,
  Users,
  AlertCircle,
  ArrowLeft, 
  Send,
  Download,
  Shield
} from "lucide-react";

interface ReviewStepProps {
  applicationId: string | null;
  onPrevious: () => void;
}

export default function ReviewStep({ 
  applicationId, 
  onPrevious 
}: ReviewStepProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all application data
  const { data: application } = useQuery({
    queryKey: ["/api/applications", applicationId],
    enabled: !!applicationId,
  });

  const { data: company } = useQuery({
    queryKey: ["/api/companies", application?.companyId],
    enabled: !!application?.companyId,
  });

  const { data: bankingInfo } = useQuery({
    queryKey: ["/api/applications", applicationId, "banking-info"],
    enabled: !!applicationId,
  });

  const { data: financialData } = useQuery({
    queryKey: ["/api/applications", applicationId, "financial-data"],
    enabled: !!applicationId,
  });

  const { data: buyerRelations = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "buyer-relations"],
    enabled: !!applicationId,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "invoices"],
    enabled: !!applicationId,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "documents"],
    enabled: !!applicationId,
  });

  const { data: creditLines = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "credit-lines"],
    enabled: !!applicationId,
  });

  // Submit application mutation
  const submitApplicationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PUT", `/api/applications/${applicationId}`, {
        status: "submitted",
        submittedAt: new Date().toISOString(),
        currentStep: 5,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId] });
      toast({
        title: "Application Submitted",
        description: "Your loan application has been submitted successfully and is now under review.",
      });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Risk assessment mutation
  const riskAssessmentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/applications/${applicationId}/risk-assessment`);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId] });
      toast({
        title: "Risk Assessment Updated",
        description: `Risk grade: ${data.grade} (Score: ${data.score})`,
      });
    },
  });

  const handleSubmit = async () => {
    if (!agreedToTerms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms and conditions before submitting.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Run risk assessment first
      await riskAssessmentMutation.mutateAsync();
      
      // Then submit the application
      await submitApplicationMutation.mutateAsync();
    } catch (error) {
      // Error handling is done in mutation callbacks
    } finally {
      setIsSubmitting(false);
    }
  };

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
      month: "long",
      day: "numeric",
    });
  };

  const getCompletionStatus = () => {
    const sections = [
      { name: "Company Information", completed: !!company },
      { name: "Banking Information", completed: !!bankingInfo },
      { name: "Financial Data", completed: !!financialData },
      { name: "Buyer Relations", completed: buyerRelations.length > 0 },
      { name: "Documents", completed: documents.length > 0 },
    ];

    const completedSections = sections.filter(s => s.completed).length;
    return {
      sections,
      completedCount: completedSections,
      totalCount: sections.length,
      percentage: Math.round((completedSections / sections.length) * 100),
    };
  };

  const completionStatus = getCompletionStatus();

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <CheckCircle className="h-6 w-6 text-primary mr-2" />
              Review & Submit Application
            </CardTitle>
            <CardDescription className="mt-1">
              Review all information before submitting your loan application
            </CardDescription>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Step 5 of 5
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Application Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Application Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="text-2xl font-bold text-blue-900">
                {formatCurrency(application?.requestedAmount)}
              </div>
              <div className="text-sm text-blue-700">Requested Amount</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-900">
                {application?.purpose || "N/A"}
              </div>
              <div className="text-sm text-blue-700">Financing Purpose</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-900">
                {application?.repaymentTerms || "N/A"}
              </div>
              <div className="text-sm text-blue-700">Repayment Terms</div>
            </div>
          </div>
        </div>

        {/* Completion Status */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Completion Status</h3>
          <div className="space-y-4">
            {completionStatus.sections.map((section, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center">
                  {section.completed ? (
                    <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-amber-600 mr-3" />
                  )}
                  <span className="font-medium">{section.name}</span>
                </div>
                <Badge 
                  variant="outline"
                  className={section.completed 
                    ? "bg-green-50 text-green-700 border-green-200" 
                    : "bg-amber-50 text-amber-700 border-amber-200"
                  }
                >
                  {section.completed ? "Complete" : "Incomplete"}
                </Badge>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Overall Completion</span>
              <span>{completionStatus.percentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${completionStatus.percentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Company Information Review */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Building2 className="h-5 w-5 text-primary mr-2" />
            Company Information
          </h3>
          {company ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600">Company Name:</span>
                <p className="text-gray-900">{company.name}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Industry:</span>
                <p className="text-gray-900">{company.industry}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Registration Number:</span>
                <p className="text-gray-900">{company.registrationNumber}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Contact Person:</span>
                <p className="text-gray-900">{company.contactPerson}</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 italic">No company information available</p>
          )}
        </div>

        <Separator />

        {/* Financial Information Review */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 text-secondary mr-2" />
            Financial Information
          </h3>
          {financialData ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Annual Revenue:</span>
                  <p className="text-gray-900">{formatCurrency(financialData.annualRevenue)}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Monthly Revenue:</span>
                  <p className="text-gray-900">{formatCurrency(financialData.monthlyRevenue)}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Working Capital:</span>
                  <p className="text-gray-900">{formatCurrency(financialData.workingCapital)}</p>
                </div>
              </div>
              
              {bankingInfo && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
                  <div>
                    <span className="font-medium text-gray-600">Primary Bank:</span>
                    <p className="text-gray-900">{bankingInfo.bankName}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Account Type:</span>
                    <p className="text-gray-900">{bankingInfo.accountType}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500 italic">No financial information available</p>
          )}
        </div>

        <Separator />

        {/* Buyer Relations Review */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="h-5 w-5 text-primary mr-2" />
            Buyer Relations ({buyerRelations.length})
          </h3>
          {buyerRelations.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Buyer Name</TableHead>
                  <TableHead>Relationship Duration</TableHead>
                  <TableHead>Monthly Sales</TableHead>
                  <TableHead>Payment History</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buyerRelations.slice(0, 3).map((relation: any) => (
                  <TableRow key={relation.id}>
                    <TableCell className="font-medium">{relation.buyerName}</TableCell>
                    <TableCell>{relation.relationshipDuration}</TableCell>
                    <TableCell>{formatCurrency(relation.averageMonthlySales)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {relation.paymentHistory}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-gray-500 italic">No buyer relations added</p>
          )}
        </div>

        <Separator />

        {/* Documents Review */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FileText className="h-5 w-5 text-accent mr-2" />
            Documents ({documents.length})
          </h3>
          {documents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((document: any) => (
                <div key={document.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{document.fileName}</p>
                    <p className="text-sm text-gray-600">{document.documentType}</p>
                  </div>
                  <Badge 
                    variant="outline"
                    className={
                      document.status === "verified" ? "bg-green-50 text-green-700 border-green-200" :
                      document.status === "rejected" ? "bg-red-50 text-red-700 border-red-200" :
                      "bg-amber-50 text-amber-700 border-amber-200"
                    }
                  >
                    {document.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">No documents uploaded</p>
          )}
        </div>

        {/* Risk Assessment */}
        {application?.riskGrade && (
          <>
            <Separator />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Shield className="h-5 w-5 text-secondary mr-2" />
                Risk Assessment
              </h3>
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{application.riskGrade}</div>
                    <div className="text-sm text-gray-600">Risk Grade</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">{application.riskScore}</div>
                    <div className="text-sm text-gray-600">Risk Score</div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Terms and Conditions */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Terms and Conditions</h3>
          <div className="space-y-3 text-sm text-gray-600 max-h-40 overflow-y-auto">
            <p>By submitting this application, you acknowledge and agree to the following:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>All information provided is accurate and complete to the best of your knowledge</li>
              <li>You authorize us to verify the information provided and conduct credit checks</li>
              <li>You understand that submission does not guarantee loan approval</li>
              <li>You agree to our privacy policy and data processing terms</li>
              <li>You consent to electronic communications regarding your application</li>
              <li>You understand that false information may result in application rejection</li>
            </ul>
          </div>
          
          <div className="flex items-center space-x-2 mt-4">
            <Checkbox
              id="terms"
              checked={agreedToTerms}
              onCheckedChange={setAgreedToTerms}
            />
            <label
              htmlFor="terms"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              I agree to the terms and conditions and confirm that all information is accurate
            </label>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <Button type="button" variant="outline" onClick={onPrevious}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous: Documents
          </Button>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline"
              onClick={() => window.print()}
            >
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!agreedToTerms || isSubmitting || completionStatus.percentage < 100}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
                "Submitting..."
              ) : (
                <>
                  Submit Application
                  <Send className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
