import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  insertBankingInfoSchema, 
  insertFinancialDataSchema,
  insertCreditLineSchema,
  type InsertBankingInfo, 
  type InsertFinancialData,
  type InsertCreditLine
} from "@shared/schema";
import { 
  University, 
  TrendingUp, 
  Calculator, 
  CreditCard, 
  DollarSign, 
  ArrowRight, 
  ArrowLeft, 
  Save,
  Plus,
  Trash2
} from "lucide-react";
import { z } from "zod";

interface FinancialDataStepProps {
  applicationId: string | null;
  onNext: () => void;
  onPrevious: () => void;
}

// Combined form schema
const financialFormSchema = z.object({
  // Banking info
  bankName: z.string().min(1, "Bank name is required"),
  accountNumber: z.string().min(1, "Account number is required"),
  swiftCode: z.string().min(1, "SWIFT/Routing code is required"),
  accountType: z.string().min(1, "Account type is required"),
  
  // Financial data
  annualRevenue: z.string().min(1, "Annual revenue is required"),
  monthlyRevenue: z.string().min(1, "Monthly revenue is required"),
  creditRating: z.string().optional(),
  workingCapital: z.string().min(1, "Working capital is required"),
  dso: z.string().optional(),
  currentRatio: z.string().optional(),
  debtToEquity: z.string().optional(),
  grossMargin: z.string().optional(),
  roa: z.string().optional(),
  
  // Loan request
  requestedAmount: z.string().min(1, "Requested amount is required"),
  purpose: z.string().min(1, "Financing purpose is required"),
  repaymentTerms: z.string().min(1, "Repayment terms are required"),
  expectedRate: z.string().optional(),
});

type FinancialFormData = z.infer<typeof financialFormSchema>;

export default function FinancialDataStep({ 
  applicationId, 
  onNext, 
  onPrevious 
}: FinancialDataStepProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newCreditLine, setNewCreditLine] = useState({
    lender: "",
    creditLimit: "",
    outstanding: "",
    status: "Active"
  });

  const form = useForm<FinancialFormData>({
    resolver: zodResolver(financialFormSchema),
    defaultValues: {
      bankName: "",
      accountNumber: "",
      swiftCode: "",
      accountType: "Business Checking",
      annualRevenue: "",
      monthlyRevenue: "",
      creditRating: "AA- (Very Strong)",
      workingCapital: "",
      dso: "",
      currentRatio: "",
      debtToEquity: "",
      grossMargin: "",
      roa: "",
      requestedAmount: "",
      purpose: "Invoice Financing",
      repaymentTerms: "90 days",
      expectedRate: "",
    },
  });

  // Fetch existing data
  const { data: bankingInfo } = useQuery({
    queryKey: ["/api/applications", applicationId, "banking-info"],
    enabled: !!applicationId,
  });

  const { data: financialData } = useQuery({
    queryKey: ["/api/applications", applicationId, "financial-data"],
    enabled: !!applicationId,
  });

  const { data: application } = useQuery({
    queryKey: ["/api/applications", applicationId],
    enabled: !!applicationId,
  });

  const { data: creditLines = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "credit-lines"],
    enabled: !!applicationId,
  });

  // Populate form with existing data
  useEffect(() => {
    if (bankingInfo || financialData || application) {
      const formData: Partial<FinancialFormData> = {};
      
      if (bankingInfo) {
        formData.bankName = bankingInfo.bankName;
        formData.accountNumber = bankingInfo.accountNumber;
        formData.swiftCode = bankingInfo.swiftCode;
        formData.accountType = bankingInfo.accountType;
      }
      
      if (financialData) {
        formData.annualRevenue = financialData.annualRevenue || "";
        formData.monthlyRevenue = financialData.monthlyRevenue || "";
        formData.creditRating = financialData.creditRating || "";
        formData.workingCapital = financialData.workingCapital || "";
        formData.dso = financialData.dso?.toString() || "";
        formData.currentRatio = financialData.currentRatio || "";
        formData.debtToEquity = financialData.debtToEquity || "";
        formData.grossMargin = financialData.grossMargin || "";
        formData.roa = financialData.roa || "";
      }
      
      if (application) {
        formData.requestedAmount = application.requestedAmount || "";
        formData.purpose = application.purpose || "Invoice Financing";
        formData.repaymentTerms = application.repaymentTerms || "90 days";
        formData.expectedRate = application.expectedRate || "";
      }
      
      form.reset(formData);
    }
  }, [bankingInfo, financialData, application, form]);

  // Mutations
  const saveBankingInfoMutation = useMutation({
    mutationFn: async (data: InsertBankingInfo) => {
      const method = bankingInfo ? "PUT" : "POST";
      const url = bankingInfo 
        ? `/api/applications/${applicationId}/banking-info`
        : `/api/applications/${applicationId}/banking-info`;
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId, "banking-info"] });
    },
  });

  const saveFinancialDataMutation = useMutation({
    mutationFn: async (data: InsertFinancialData) => {
      const method = financialData ? "PUT" : "POST";
      const url = financialData 
        ? `/api/applications/${applicationId}/financial-data`
        : `/api/applications/${applicationId}/financial-data`;
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId, "financial-data"] });
    },
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", `/api/applications/${applicationId}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId] });
    },
  });

  const addCreditLineMutation = useMutation({
    mutationFn: async (data: InsertCreditLine) => {
      const response = await apiRequest("POST", `/api/applications/${applicationId}/credit-lines`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId, "credit-lines"] });
      setNewCreditLine({ lender: "", creditLimit: "", outstanding: "", status: "Active" });
      toast({
        title: "Credit Line Added",
        description: "Credit line has been added successfully.",
      });
    },
  });

  const deleteCreditLineMutation = useMutation({
    mutationFn: async (creditLineId: string) => {
      await apiRequest("DELETE", `/api/credit-lines/${creditLineId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId, "credit-lines"] });
      toast({
        title: "Credit Line Removed",
        description: "Credit line has been removed successfully.",
      });
    },
  });

  const onSubmit = async (data: FinancialFormData) => {
    if (!applicationId) return;

    try {
      // Save banking info
      const bankingData: InsertBankingInfo = {
        applicationId,
        bankName: data.bankName,
        accountNumber: data.accountNumber,
        swiftCode: data.swiftCode,
        accountType: data.accountType,
      };
      await saveBankingInfoMutation.mutateAsync(bankingData);

      // Save financial data
      const financialFormData: InsertFinancialData = {
        applicationId,
        annualRevenue: data.annualRevenue,
        monthlyRevenue: data.monthlyRevenue,
        creditRating: data.creditRating,
        workingCapital: data.workingCapital,
        dso: data.dso ? parseInt(data.dso) : undefined,
        currentRatio: data.currentRatio,
        debtToEquity: data.debtToEquity,
        grossMargin: data.grossMargin,
        roa: data.roa,
      };
      await saveFinancialDataMutation.mutateAsync(financialFormData);

      // Update application with loan details
      const applicationData = {
        requestedAmount: data.requestedAmount,
        purpose: data.purpose,
        repaymentTerms: data.repaymentTerms,
        expectedRate: data.expectedRate,
        currentStep: 3,
      };
      await updateApplicationMutation.mutateAsync(applicationData);

      toast({
        title: "Financial Data Saved",
        description: "All financial information has been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save financial data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAddCreditLine = () => {
    if (!newCreditLine.lender || !newCreditLine.creditLimit || !newCreditLine.outstanding) {
      toast({
        title: "Invalid Data",
        description: "Please fill in all credit line fields.",
        variant: "destructive",
      });
      return;
    }

    const utilization = (parseFloat(newCreditLine.outstanding) / parseFloat(newCreditLine.creditLimit)) * 100;

    const creditLineData: InsertCreditLine = {
      applicationId: applicationId!,
      lender: newCreditLine.lender,
      creditLimit: newCreditLine.creditLimit,
      outstanding: newCreditLine.outstanding,
      utilization: utilization.toString(),
      status: newCreditLine.status,
    };

    addCreditLineMutation.mutate(creditLineData);
  };

  const calculateUtilization = (outstanding: string, limit: string) => {
    if (!outstanding || !limit) return "0";
    const utilization = (parseFloat(outstanding) / parseFloat(limit)) * 100;
    return Math.round(utilization).toString();
  };

  const formatCurrency = (value: string) => {
    if (!value) return "";
    const num = parseFloat(value.replace(/[^0-9.-]+/g, ""));
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(num);
  };

  const isLoading = saveBankingInfoMutation.isPending || 
                   saveFinancialDataMutation.isPending || 
                   updateApplicationMutation.isPending;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <TrendingUp className="h-6 w-6 text-primary mr-2" />
              Financial Information
            </CardTitle>
            <CardDescription className="mt-1">
              Provide your company's financial details for loan assessment
            </CardDescription>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              Step 2 of 5
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Banking Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <University className="h-5 w-5 text-primary mr-2" />
                Banking Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="bankName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Bank Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter bank name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="accountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Number *</FormLabel>
                      <FormControl>
                        <Input placeholder="Account number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="swiftCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SWIFT/Routing Code *</FormLabel>
                      <FormControl>
                        <Input placeholder="SWIFT or routing code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="accountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Type *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Business Checking">Business Checking</SelectItem>
                          <SelectItem value="Business Savings">Business Savings</SelectItem>
                          <SelectItem value="Commercial Account">Commercial Account</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Revenue Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 text-secondary mr-2" />
                Revenue & Financial Health
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="annualRevenue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Annual Revenue (USD) *</FormLabel>
                      <FormControl>
                        <Input placeholder="12500000" {...field} />
                      </FormControl>
                      <p className="text-xs text-gray-500 mt-1">Based on latest fiscal year</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="monthlyRevenue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Revenue (USD) *</FormLabel>
                      <FormControl>
                        <Input placeholder="1041667" {...field} />
                      </FormControl>
                      <p className="text-xs text-gray-500 mt-1">Average over last 12 months</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="creditRating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Credit Rating</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="AA- (Very Strong)">AA- (Very Strong)</SelectItem>
                          <SelectItem value="A+ (Strong)">A+ (Strong)</SelectItem>
                          <SelectItem value="A (Strong)">A (Strong)</SelectItem>
                          <SelectItem value="BBB+ (Good)">BBB+ (Good)</SelectItem>
                          <SelectItem value="BBB (Good)">BBB (Good)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <FormField
                  control={form.control}
                  name="workingCapital"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Working Capital Requirements *</FormLabel>
                      <FormControl>
                        <Input placeholder="2800000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dso"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Days Sales Outstanding (DSO)</FormLabel>
                      <FormControl>
                        <Input placeholder="45" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Financial Ratios */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calculator className="h-5 w-5 text-accent mr-2" />
                Key Financial Ratios
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <FormField
                  control={form.control}
                  name="currentRatio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Ratio</FormLabel>
                      <FormControl>
                        <Input placeholder="2.4" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="debtToEquity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Debt-to-Equity</FormLabel>
                      <FormControl>
                        <Input placeholder="0.35" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="grossMargin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gross Margin (%)</FormLabel>
                      <FormControl>
                        <Input placeholder="28" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ROA (%)</FormLabel>
                      <FormControl>
                        <Input placeholder="12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Existing Credit Lines */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CreditCard className="h-5 w-5 text-neutral mr-2" />
                Existing Credit Facilities
              </h3>
              
              {/* Add new credit line */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-gray-900 mb-3">Add New Credit Line</h4>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <Input
                    placeholder="Lender name"
                    value={newCreditLine.lender}
                    onChange={(e) => setNewCreditLine(prev => ({ ...prev, lender: e.target.value }))}
                  />
                  <Input
                    placeholder="Credit limit"
                    value={newCreditLine.creditLimit}
                    onChange={(e) => setNewCreditLine(prev => ({ ...prev, creditLimit: e.target.value }))}
                  />
                  <Input
                    placeholder="Outstanding amount"
                    value={newCreditLine.outstanding}
                    onChange={(e) => setNewCreditLine(prev => ({ ...prev, outstanding: e.target.value }))}
                  />
                  <Select 
                    value={newCreditLine.status} 
                    onValueChange={(value) => setNewCreditLine(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                      <SelectItem value="Suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    type="button" 
                    onClick={handleAddCreditLine}
                    disabled={addCreditLineMutation.isPending}
                    size="sm"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </div>

              {/* Credit lines table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lender</TableHead>
                      <TableHead>Credit Limit</TableHead>
                      <TableHead>Outstanding</TableHead>
                      <TableHead>Utilization</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {creditLines.map((line: any) => (
                      <TableRow key={line.id}>
                        <TableCell className="font-medium">{line.lender}</TableCell>
                        <TableCell>{formatCurrency(line.creditLimit)}</TableCell>
                        <TableCell>{formatCurrency(line.outstanding)}</TableCell>
                        <TableCell>{Math.round(parseFloat(line.utilization))}%</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline"
                            className={line.status === "Active" ? "bg-green-50 text-green-700 border-green-200" : "bg-gray-50 text-gray-700 border-gray-200"}
                          >
                            {line.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteCreditLineMutation.mutate(line.id)}
                            disabled={deleteCreditLineMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Loan Request Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <DollarSign className="h-5 w-5 text-secondary mr-2" />
                Loan Request Details
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="requestedAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Requested Amount (USD) *</FormLabel>
                        <FormControl>
                          <Input placeholder="850000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="purpose"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Financing Purpose *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Invoice Financing">Invoice Financing</SelectItem>
                            <SelectItem value="Purchase Order Financing">Purchase Order Financing</SelectItem>
                            <SelectItem value="Working Capital">Working Capital</SelectItem>
                            <SelectItem value="Inventory Financing">Inventory Financing</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="repaymentTerms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preferred Repayment Terms *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="30 days">30 days</SelectItem>
                            <SelectItem value="60 days">60 days</SelectItem>
                            <SelectItem value="90 days">90 days</SelectItem>
                            <SelectItem value="120 days">120 days</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="expectedRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expected Interest Rate</FormLabel>
                        <FormControl>
                          <Input placeholder="4.5% - 6.5% APR" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t border-gray-200">
              <Button type="button" variant="outline" onClick={onPrevious}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous: Company Info
              </Button>
              <div className="flex items-center space-x-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={form.handleSubmit(onSubmit)}
                  disabled={isLoading}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Progress
                </Button>
                <Button 
                  type="submit"
                  disabled={isLoading}
                >
                  Next: Buyer Relations
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
