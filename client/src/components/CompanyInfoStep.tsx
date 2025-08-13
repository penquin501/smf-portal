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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertCompanySchema, type InsertCompany, type Company } from "@shared/schema";
import { Building, ArrowRight, Save } from "lucide-react";

interface CompanyInfoStepProps {
  applicationId: string | null;
  onNext: () => void;
  onPrevious: () => void;
  onStartApplication: (companyId: string) => void;
}

export default function CompanyInfoStep({ 
  applicationId, 
  onNext, 
  onStartApplication 
}: CompanyInfoStepProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreatingCompany, setIsCreatingCompany] = useState(false);

  const form = useForm<InsertCompany>({
    resolver: zodResolver(insertCompanySchema),
    defaultValues: {
      name: "",
      registrationNumber: "",
      taxId: "",
      businessStructure: "",
      incorporationDate: "",
      industry: "",
      primaryActivity: "",
      registeredAddress: "",
      operatingAddress: "",
      contactPerson: "",
      phone: "",
      email: "",
      website: "",
    },
  });

  // Get application data to find company
  const { data: application } = useQuery({
    queryKey: ["/api/applications", applicationId],
    enabled: !!applicationId,
  });

  // Get company data
  const { data: company } = useQuery({
    queryKey: ["/api/companies", application?.companyId],
    enabled: !!application?.companyId,
  });

  // Populate form with existing company data
  useEffect(() => {
    if (company) {
      form.reset({
        name: company.name,
        registrationNumber: company.registrationNumber,
        taxId: company.taxId,
        businessStructure: company.businessStructure,
        incorporationDate: company.incorporationDate,
        industry: company.industry,
        primaryActivity: company.primaryActivity,
        registeredAddress: company.registeredAddress,
        operatingAddress: company.operatingAddress || "",
        contactPerson: company.contactPerson,
        phone: company.phone,
        email: company.email,
        website: company.website || "",
      });
    }
  }, [company, form]);

  // Create company mutation
  const createCompanyMutation = useMutation({
    mutationFn: async (data: InsertCompany) => {
      const response = await apiRequest("POST", "/api/companies", data);
      return response.json();
    },
    onSuccess: (newCompany: Company) => {
      queryClient.invalidateQueries({ queryKey: ["/api/companies"] });
      onStartApplication(newCompany.id);
      toast({
        title: "Company Registered",
        description: "Company information saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save company information. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update company mutation
  const updateCompanyMutation = useMutation({
    mutationFn: async (data: InsertCompany) => {
      if (!company?.id) throw new Error("No company ID");
      const response = await apiRequest("PUT", `/api/companies/${company.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/companies", company?.id] });
      toast({
        title: "Information Updated",
        description: "Company information saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update company information. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertCompany) => {
    if (company) {
      updateCompanyMutation.mutate(data);
    } else {
      setIsCreatingCompany(true);
      createCompanyMutation.mutate(data);
    }
  };

  const handleNext = () => {
    if (applicationId) {
      onNext();
    } else {
      form.handleSubmit(onSubmit)();
    }
  };

  const isLoading = createCompanyMutation.isPending || updateCompanyMutation.isPending;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <Building className="h-6 w-6 text-primary mr-2" />
              Company Information
            </CardTitle>
            <CardDescription className="mt-1">
              Provide your company's basic information and KYC details
            </CardDescription>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Step 1 of 5
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Company Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Company Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter legal company name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="registrationNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Registration Number *</FormLabel>
                      <FormControl>
                        <Input placeholder="Company registration number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="taxId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tax ID / VAT Number *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter tax identification number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessStructure"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Structure *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select business structure" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="LLC">Limited Liability Company (LLC)</SelectItem>
                          <SelectItem value="Corporation">Corporation</SelectItem>
                          <SelectItem value="Partnership">Partnership</SelectItem>
                          <SelectItem value="Sole Proprietorship">Sole Proprietorship</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="incorporationDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Incorporation *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="industry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Industry *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                          <SelectItem value="FMCG">Fast-Moving Consumer Goods</SelectItem>
                          <SelectItem value="Electronics">Electronics</SelectItem>
                          <SelectItem value="Automotive">Automotive</SelectItem>
                          <SelectItem value="Textiles">Textiles</SelectItem>
                          <SelectItem value="Food & Beverage">Food & Beverage</SelectItem>
                          <SelectItem value="Healthcare">Healthcare</SelectItem>
                          <SelectItem value="Technology">Technology</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="mt-6">
                <FormField
                  control={form.control}
                  name="primaryActivity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Business Activity *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your main business activities"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Address Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Address Information</h3>
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="registeredAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Registered Business Address *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter complete registered address"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="operatingAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Operating Address (if different)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter operating address if different from registered"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="contactPerson"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Contact Person *</FormLabel>
                      <FormControl>
                        <Input placeholder="Full name and title" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number *</FormLabel>
                      <FormControl>
                        <Input placeholder="+1 (555) 123-4567" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address *</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="contact@company.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://www.company.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t border-gray-200">
              <div></div>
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
                  type="button" 
                  onClick={handleNext}
                  disabled={isLoading}
                >
                  {applicationId ? (
                    <>
                      Next: Financial Data
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  ) : (
                    <>
                      Create Application
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
