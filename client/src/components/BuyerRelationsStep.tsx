import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  insertBuyerRelationSchema, 
  insertInvoiceSchema,
  type InsertBuyerRelation,
  type InsertInvoice 
} from "@shared/schema";
import { 
  Building2, 
  FileText, 
  Plus,
  Trash2,
  ArrowRight, 
  ArrowLeft, 
  Save,
  Check,
  X
} from "lucide-react";
import { z } from "zod";

interface BuyerRelationsStepProps {
  applicationId: string | null;
  onNext: () => void;
  onPrevious: () => void;
}

// Form schemas
const buyerRelationFormSchema = insertBuyerRelationSchema.omit({ applicationId: true });
const invoiceFormSchema = insertInvoiceSchema.omit({ applicationId: true });

type BuyerRelationFormData = z.infer<typeof buyerRelationFormSchema>;
type InvoiceFormData = z.infer<typeof invoiceFormSchema>;

export default function BuyerRelationsStep({ 
  applicationId, 
  onNext, 
  onPrevious 
}: BuyerRelationsStepProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddBuyer, setShowAddBuyer] = useState(false);
  const [showAddInvoice, setShowAddInvoice] = useState(false);

  const buyerForm = useForm<BuyerRelationFormData>({
    resolver: zodResolver(buyerRelationFormSchema),
    defaultValues: {
      buyerName: "",
      buyerRegistration: "",
      relationshipDuration: "",
      averageMonthlySales: "",
      paymentTerms: "",
      paymentHistory: "",
      poVolume: "",
    },
  });

  const invoiceForm = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      invoiceNumber: "",
      buyerName: "",
      amount: "",
      invoiceDate: "",
      dueDate: "",
      poNumber: "",
      goodsDescription: "",
      deliveryStatus: "",
      buyerApproval: false,
    },
  });

  // Fetch existing data
  const { data: buyerRelations = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "buyer-relations"],
    enabled: !!applicationId,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["/api/applications", applicationId, "invoices"],
    enabled: !!applicationId,
  });

  // Mutations
  const addBuyerRelationMutation = useMutation({
    mutationFn: async (data: InsertBuyerRelation) => {
      const response = await apiRequest("POST", `/api/applications/${applicationId}/buyer-relations`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId, "buyer-relations"] });
      buyerForm.reset();
      setShowAddBuyer(false);
      toast({
        title: "Buyer Relation Added",
        description: "Buyer relationship has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add buyer relation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addInvoiceMutation = useMutation({
    mutationFn: async (data: InsertInvoice) => {
      const response = await apiRequest("POST", `/api/applications/${applicationId}/invoices`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId, "invoices"] });
      invoiceForm.reset();
      setShowAddInvoice(false);
      toast({
        title: "Invoice Added",
        description: "Invoice has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add invoice. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PUT", `/api/applications/${applicationId}`, {
        currentStep: 4,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId] });
    },
  });

  const onSubmitBuyer = (data: BuyerRelationFormData) => {
    if (!applicationId) return;
    
    const buyerData: InsertBuyerRelation = {
      ...data,
      applicationId,
    };
    addBuyerRelationMutation.mutate(buyerData);
  };

  const onSubmitInvoice = (data: InvoiceFormData) => {
    if (!applicationId) return;
    
    const invoiceData: InsertInvoice = {
      ...data,
      applicationId,
    };
    addInvoiceMutation.mutate(invoiceData);
  };

  const handleNext = () => {
    updateApplicationMutation.mutate();
    onNext();
  };

  const formatCurrency = (value: string) => {
    if (!value) return "";
    const num = parseFloat(value);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(num);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const isLoading = addBuyerRelationMutation.isPending || 
                   addInvoiceMutation.isPending || 
                   updateApplicationMutation.isPending;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <Building2 className="h-6 w-6 text-primary mr-2" />
              Buyer Relations & Supply Chain
            </CardTitle>
            <CardDescription className="mt-1">
              Add information about your key buyers and invoice details
            </CardDescription>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Step 3 of 5
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Buyer Relations Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Building2 className="h-5 w-5 text-primary mr-2" />
              Buyer Relationships
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddBuyer(true)}
              disabled={showAddBuyer}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Buyer
            </Button>
          </div>

          {/* Add Buyer Form */}
          {showAddBuyer && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Add New Buyer Relationship</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...buyerForm}>
                  <form onSubmit={buyerForm.handleSubmit(onSubmitBuyer)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={buyerForm.control}
                        name="buyerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Buyer/Anchor Company Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter buyer company name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={buyerForm.control}
                        name="buyerRegistration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Buyer Registration Number *</FormLabel>
                            <FormControl>
                              <Input placeholder="Registration number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={buyerForm.control}
                        name="relationshipDuration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Relationship Duration *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select duration" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Less than 1 year">Less than 1 year</SelectItem>
                                <SelectItem value="1-2 years">1-2 years</SelectItem>
                                <SelectItem value="2-5 years">2-5 years</SelectItem>
                                <SelectItem value="5+ years">5+ years</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={buyerForm.control}
                        name="averageMonthlySales"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Average Monthly Sales (USD) *</FormLabel>
                            <FormControl>
                              <Input placeholder="500000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={buyerForm.control}
                        name="paymentTerms"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Payment Terms *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select payment terms" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Net 30">Net 30</SelectItem>
                                <SelectItem value="Net 60">Net 60</SelectItem>
                                <SelectItem value="Net 90">Net 90</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={buyerForm.control}
                        name="paymentHistory"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Payment History *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select payment history" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Excellent">Excellent (Always on time)</SelectItem>
                                <SelectItem value="Good">Good (Mostly on time)</SelectItem>
                                <SelectItem value="Fair">Fair (Occasional delays)</SelectItem>
                                <SelectItem value="Poor">Poor (Frequent delays)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={buyerForm.control}
                        name="poVolume"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Annual PO Volume (USD)</FormLabel>
                            <FormControl>
                              <Input placeholder="6000000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex justify-end space-x-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowAddBuyer(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={addBuyerRelationMutation.isPending}>
                        Add Buyer Relationship
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}

          {/* Buyer Relations Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Buyer Name</TableHead>
                  <TableHead>Relationship Duration</TableHead>
                  <TableHead>Monthly Sales</TableHead>
                  <TableHead>Payment Terms</TableHead>
                  <TableHead>Payment History</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buyerRelations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                      No buyer relationships added yet. Click "Add Buyer" to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  buyerRelations.map((relation: any) => (
                    <TableRow key={relation.id}>
                      <TableCell className="font-medium">{relation.buyerName}</TableCell>
                      <TableCell>{relation.relationshipDuration}</TableCell>
                      <TableCell>{formatCurrency(relation.averageMonthlySales)}</TableCell>
                      <TableCell>{relation.paymentTerms}</TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={
                            relation.paymentHistory === "Excellent" ? "bg-green-50 text-green-700 border-green-200" :
                            relation.paymentHistory === "Good" ? "bg-blue-50 text-blue-700 border-blue-200" :
                            relation.paymentHistory === "Fair" ? "bg-amber-50 text-amber-700 border-amber-200" :
                            "bg-red-50 text-red-700 border-red-200"
                          }
                        >
                          {relation.paymentHistory}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Invoices Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <FileText className="h-5 w-5 text-secondary mr-2" />
              Outstanding Invoices
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddInvoice(true)}
              disabled={showAddInvoice}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Invoice
            </Button>
          </div>

          {/* Add Invoice Form */}
          {showAddInvoice && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Add New Invoice</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...invoiceForm}>
                  <form onSubmit={invoiceForm.handleSubmit(onSubmitInvoice)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={invoiceForm.control}
                        name="invoiceNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Invoice Number *</FormLabel>
                            <FormControl>
                              <Input placeholder="INV-2024-001" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={invoiceForm.control}
                        name="buyerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Buyer Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Buyer company name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={invoiceForm.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Invoice Amount (USD) *</FormLabel>
                            <FormControl>
                              <Input placeholder="125000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={invoiceForm.control}
                        name="invoiceDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Invoice Date *</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={invoiceForm.control}
                        name="dueDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Due Date *</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={invoiceForm.control}
                        name="poNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Purchase Order Number</FormLabel>
                            <FormControl>
                              <Input placeholder="PO-2024-001" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={invoiceForm.control}
                        name="deliveryStatus"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Delivery Status *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select delivery status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Delivered">Delivered</SelectItem>
                                <SelectItem value="In Transit">In Transit</SelectItem>
                                <SelectItem value="Pending">Pending</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={invoiceForm.control}
                      name="goodsDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Goods/Services Description *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe the goods or services provided"
                              className="resize-none"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={invoiceForm.control}
                      name="buyerApproval"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              Buyer has approved this invoice
                            </FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowAddInvoice(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={addInvoiceMutation.isPending}>
                        Add Invoice
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}

          {/* Invoices Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Invoice Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Delivery Status</TableHead>
                  <TableHead>Buyer Approval</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                      No invoices added yet. Click "Add Invoice" to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  invoices.map((invoice: any) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                      <TableCell>{invoice.buyerName}</TableCell>
                      <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                      <TableCell>{formatDate(invoice.invoiceDate)}</TableCell>
                      <TableCell>{formatDate(invoice.dueDate)}</TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={
                            invoice.deliveryStatus === "Delivered" ? "bg-green-50 text-green-700 border-green-200" :
                            invoice.deliveryStatus === "In Transit" ? "bg-blue-50 text-blue-700 border-blue-200" :
                            "bg-amber-50 text-amber-700 border-amber-200"
                          }
                        >
                          {invoice.deliveryStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {invoice.buyerApproval ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <X className="h-4 w-4 text-red-600" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <Button type="button" variant="outline" onClick={onPrevious}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous: Financial Data
          </Button>
          <div className="flex items-center space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleNext}
              disabled={isLoading}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Progress
            </Button>
            <Button 
              onClick={handleNext}
              disabled={isLoading}
            >
              Next: Documents
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
