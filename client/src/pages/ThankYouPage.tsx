import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { CheckCircleIcon, DocumentTextIcon, PhoneIcon, EnvelopeIcon, HomeIcon } from "@heroicons/react/24/outline";
import type { BusinessDocument } from "@shared/schema";
import iconPath from "@assets/icon_2_1755142608095.png";
import { useEffect, useState } from "react";

export default function ThankYouPage() {
  const { profileId } = useParams<{ profileId: string }>();
  const [, setLocation] = useLocation();
  const [countdown, setCountdown] = useState(5);

  const { data: profile } = useQuery({
    queryKey: ['/api/supplier-profiles', profileId],
    queryFn: () => apiRequest(`/api/supplier-profiles/${profileId}`)
  });

  const { data: documents } = useQuery({
    queryKey: ['/api/supplier-profiles', profileId, 'documents'],
    queryFn: () => apiRequest(`/api/supplier-profiles/${profileId}/documents`)
  });

  const uploadedCount = documents?.filter((doc: BusinessDocument) => doc.isUploaded).length || 0;
  const requiredDocuments = documents?.filter((doc: BusinessDocument) => doc.isRequired) || [];
  const requiredUploadedCount = requiredDocuments.filter((doc: BusinessDocument) => doc.isUploaded).length;

  // 5-second countdown timer to redirect to landing page
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        if (countdown === 1) {
          setLocation('/');
        } else {
          setCountdown(countdown - 1);
        }
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [countdown, setLocation]);



  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="border-b border-border bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <div className="smf-container">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <img src={iconPath} alt="selfmade" className="h-8" />
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                Application Complete • Redirecting in {countdown}s
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLocation('/')}
                className="text-primary hover:text-secondary"
              >
                <HomeIcon className="w-4 h-4 mr-1" />
                Home
              </Button>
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
                <div className="progress-step completed">3</div>
                <span className="text-sm text-muted-foreground">Documents</span>
              </div>
              <div className="w-12 h-px bg-border"></div>
              <div className="flex items-center space-x-2">
                <div className="progress-step completed">4</div>
                <span className="text-sm font-medium">Complete</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="smf-container py-12">
        <div className="max-w-4xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircleIcon className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Thank You!
            </h1>
            <p className="text-xl text-muted-foreground mb-2">
              Your supplier profile has been submitted successfully
            </p>
            <p className="text-lg text-muted-foreground mb-6">
              Our team will review your application and contact you within 2-3 business days
            </p>
            <div className="flex flex-col items-center space-y-4">
              <div className="text-sm text-muted-foreground bg-green-50 dark:bg-green-900/20 px-4 py-2 rounded-full">
                Automatically redirecting to home page in {countdown} seconds
              </div>
              <Button 
                onClick={() => setLocation('/')}
                className="btn-primary px-6 py-2"
              >
                Return to Home Now
              </Button>
            </div>
          </div>

          {/* Application Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Profile Summary */}
            <Card className="smf-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DocumentTextIcon className="w-5 h-5 text-primary" />
                  <span>Application Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile && (
                  <>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">Company</h3>
                      <p className="text-muted-foreground">{profile.companyName}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">Registration Number</h3>
                      <p className="text-muted-foreground">{profile.registrationNumber}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">Industry</h3>
                      <p className="text-muted-foreground capitalize">{profile.industry.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">Contact Person</h3>
                      <p className="text-muted-foreground">{profile.contactPersonName}</p>
                      <p className="text-muted-foreground text-sm">{profile.contactPersonPosition}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Document Status */}
            <Card className="smf-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DocumentTextIcon className="w-5 h-5 text-primary" />
                  <span>Document Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Documents Uploaded</span>
                  <span className="font-semibold">{uploadedCount} of {documents?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Required Documents</span>
                  <span className="font-semibold text-green-600">
                    {requiredUploadedCount} of {requiredDocuments.length}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all" 
                    style={{ width: `${documents ? (uploadedCount / documents.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {requiredUploadedCount === requiredDocuments.length 
                    ? "✓ All required documents uploaded" 
                    : `${requiredDocuments.length - requiredUploadedCount} required documents missing`
                  }
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Next Steps */}
          <Card className="smf-card mb-8">
            <CardHeader>
              <CardTitle>What Happens Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">1</span>
                  </div>
                  <h3 className="font-semibold mb-2">Review Process</h3>
                  <p className="text-sm text-muted-foreground">
                    Our team will review your application and documents within 1-2 business days
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">2</span>
                  </div>
                  <h3 className="font-semibold mb-2">Assessment</h3>
                  <p className="text-sm text-muted-foreground">
                    We'll conduct a comprehensive assessment of your business profile and creditworthiness
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">3</span>
                  </div>
                  <h3 className="font-semibold mb-2">Contact</h3>
                  <p className="text-sm text-muted-foreground">
                    Our representative will contact you to discuss financing options and next steps
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="smf-card mb-8">
            <CardHeader>
              <CardTitle>Need Assistance?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <PhoneIcon className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-semibold">Phone Support</p>
                    <p className="text-muted-foreground">+1 (555) 123-4567</p>
                    <p className="text-sm text-muted-foreground">Mon-Fri 9AM-6PM</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <EnvelopeIcon className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-semibold">Email Support</p>
                    <p className="text-muted-foreground">support@smf-escf.com</p>
                    <p className="text-sm text-muted-foreground">Response within 24 hours</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reference Number */}
          <Card className="smf-card text-center">
            <CardHeader>
              <CardTitle>Application Reference</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold text-primary mb-2">
                SM-{profileId?.slice(-8).toUpperCase()}
              </div>
              <p className="text-muted-foreground">
                Please save this reference number for your records
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-white/80 dark:bg-gray-900/80 py-8">
        <div className="smf-container">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-lg font-bold text-primary">SMF</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 SMF ESCF Portal. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}