import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";

export default function ConsentPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [pdpaAccepted, setPdpaAccepted] = useState(false);
  const [dpaAccepted, setDpaAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canProceed = pdpaAccepted && dpaAccepted;

  const handleAccept = async () => {
    if (!canProceed) return;

    setIsSubmitting(true);
    try {
      const response = await apiRequest("/api/consents", {
        method: "POST",
        body: {
          pdpaAccepted: true,
          dpaAccepted: true
        }
      });

      toast({
        title: "Consent Accepted",
        description: "Thank you for accepting our terms. You can now proceed to complete your supplier profile."
      });

      setLocation(`/profile/${response.id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save consent. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    setLocation("/");
  };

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
              Step 1 of 4: Consent Forms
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
                <div className="progress-step active">1</div>
                <span className="text-sm font-medium">Consent</span>
              </div>
              <div className="w-12 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="progress-step pending">2</div>
                <span className="text-sm text-muted-foreground">Profile</span>
              </div>
              <div className="w-12 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="progress-step pending">3</div>
                <span className="text-sm text-muted-foreground">Documents</span>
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
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Consent Forms
            </h1>
            <p className="text-lg text-muted-foreground">
              Please review and accept our data protection and privacy policies to continue
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* PDPA Consent */}
            <Card className="smf-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Personal Data Protection Act (PDPA)</span>
                  {pdpaAccepted && <CheckIcon className="w-5 h-5 text-green-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="h-64 border rounded-lg p-4">
                  <div className="space-y-4 text-sm text-muted-foreground">
                    <p><strong>Data Collection and Use:</strong></p>
                    <p>We collect and process your personal data for the purpose of providing supply chain financing services. This includes:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Company registration and business information</li>
                      <li>Financial statements and banking details</li>
                      <li>Contact information of authorized representatives</li>
                      <li>Business documents and certifications</li>
                    </ul>
                    
                    <p><strong>Data Protection:</strong></p>
                    <p>Your personal data will be:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Stored securely using industry-standard encryption</li>
                      <li>Accessed only by authorized personnel</li>
                      <li>Used solely for legitimate business purposes</li>
                      <li>Not shared with third parties without consent</li>
                    </ul>
                    
                    <p><strong>Your Rights:</strong></p>
                    <p>You have the right to access, correct, or delete your personal data at any time by contacting our data protection officer.</p>
                  </div>
                </ScrollArea>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="pdpa"
                    checked={pdpaAccepted}
                    onCheckedChange={(checked) => setPdpaAccepted(checked as boolean)}
                  />
                  <label htmlFor="pdpa" className="text-sm">
                    I have read and accept the PDPA terms
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* DPA Consent */}
            <Card className="smf-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Data Processing Agreement (DPA)</span>
                  {dpaAccepted && <CheckIcon className="w-5 h-5 text-green-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="h-64 border rounded-lg p-4">
                  <div className="space-y-4 text-sm text-muted-foreground">
                    <p><strong>Data Processing Activities:</strong></p>
                    <p>We process your data for the following purposes:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Risk assessment and credit evaluation</li>
                      <li>KYC (Know Your Customer) compliance</li>
                      <li>Regulatory reporting and compliance</li>
                      <li>Service delivery and customer support</li>
                    </ul>
                    
                    <p><strong>Data Retention:</strong></p>
                    <p>Your data will be retained for:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Duration of our business relationship</li>
                      <li>Additional 7 years for regulatory compliance</li>
                      <li>Longer period if required by law</li>
                    </ul>
                    
                    <p><strong>Data Transfers:</strong></p>
                    <p>Your data may be transferred to:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Our authorized service providers</li>
                      <li>Regulatory authorities when required</li>
                      <li>Credit bureaus for assessment purposes</li>
                    </ul>
                    
                    <p><strong>Security Measures:</strong></p>
                    <p>We implement appropriate technical and organizational measures to ensure data security and prevent unauthorized access.</p>
                  </div>
                </ScrollArea>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="dpa"
                    checked={dpaAccepted}
                    onCheckedChange={(checked) => setDpaAccepted(checked as boolean)}
                  />
                  <label htmlFor="dpa" className="text-sm">
                    I have read and accept the DPA terms
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center">
            <Button 
              onClick={handleAccept}
              disabled={!canProceed || isSubmitting}
              className="smf-button-primary text-lg px-8 py-4"
            >
              {isSubmitting ? "Processing..." : "Accept & Continue"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}