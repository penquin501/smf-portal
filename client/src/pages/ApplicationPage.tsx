import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/Header";
import ProgressIndicator from "@/components/ProgressIndicator";
import CompanyInfoStep from "@/components/CompanyInfoStep";
import FinancialDataStep from "@/components/FinancialDataStep";
import BuyerRelationsStep from "@/components/BuyerRelationsStep";
import DocumentsStep from "@/components/DocumentsStep";
import ReviewStep from "@/components/ReviewStep";
import ApplicationSidebar from "@/components/ApplicationSidebar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Application, InsertApplication } from "@shared/schema";

export default function ApplicationPage() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [applicationId, setApplicationId] = useState<string | null>(id || null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing application if ID provided
  const { data: application, isLoading } = useQuery({
    queryKey: ["/api/applications", applicationId],
    enabled: !!applicationId,
  });

  // Create new application mutation
  const createApplicationMutation = useMutation({
    mutationFn: async (data: InsertApplication) => {
      const response = await apiRequest("POST", "/api/applications", data);
      return response.json();
    },
    onSuccess: (newApplication: Application) => {
      setApplicationId(newApplication.id);
      navigate(`/application/${newApplication.id}`, { replace: true });
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      toast({
        title: "Application Created",
        description: "Your loan application has been started successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create application. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Auto-save mutation
  const autoSaveMutation = useMutation({
    mutationFn: async (updates: Partial<InsertApplication>) => {
      if (!applicationId) return;
      const response = await apiRequest("PUT", `/api/applications/${applicationId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications", applicationId] });
      // Show auto-save notification
      const notification = document.getElementById('saveNotification');
      if (notification) {
        notification.classList.remove('translate-y-full');
        setTimeout(() => {
          notification.classList.add('translate-y-full');
        }, 3000);
      }
    },
  });

  // Initialize application data from query
  useEffect(() => {
    if (application) {
      setCurrentStep(application.currentStep || 1);
    }
  }, [application]);

  // Auto-save current step
  const saveProgress = (step: number) => {
    if (applicationId) {
      autoSaveMutation.mutate({ currentStep: step });
    }
  };

  // Navigation functions
  const goToNextStep = () => {
    const nextStep = Math.min(currentStep + 1, 5);
    setCurrentStep(nextStep);
    saveProgress(nextStep);
  };

  const goToPreviousStep = () => {
    const prevStep = Math.max(currentStep - 1, 1);
    setCurrentStep(prevStep);
    saveProgress(prevStep);
  };

  const goToStep = (step: number) => {
    setCurrentStep(step);
    saveProgress(step);
  };

  // Create initial application if needed
  const handleStartApplication = async (companyId: string) => {
    const applicationData: InsertApplication = {
      companyId,
      status: "draft",
      currentStep: 1,
    };
    createApplicationMutation.mutate(applicationData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  const renderCurrentStep = () => {
    const stepProps = {
      applicationId,
      onNext: goToNextStep,
      onPrevious: goToPreviousStep,
      onStartApplication: handleStartApplication,
    };

    switch (currentStep) {
      case 1:
        return <CompanyInfoStep {...stepProps} />;
      case 2:
        return <FinancialDataStep {...stepProps} />;
      case 3:
        return <BuyerRelationsStep {...stepProps} />;
      case 4:
        return <DocumentsStep {...stepProps} />;
      case 5:
        return <ReviewStep {...stepProps} />;
      default:
        return <CompanyInfoStep {...stepProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ProgressIndicator currentStep={currentStep} onStepClick={goToStep} />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <div className="flex-1">
            {renderCurrentStep()}
          </div>
          <div className="w-80">
            <ApplicationSidebar 
              applicationId={applicationId} 
              application={application} 
            />
          </div>
        </div>
      </main>

      {/* Auto-save notification */}
      <div 
        id="saveNotification" 
        className="fixed bottom-4 right-4 transform translate-y-full transition-transform duration-300 ease-in-out"
      >
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-4 flex items-center space-x-3">
          <i className="fas fa-check-circle text-secondary"></i>
          <span className="text-sm font-medium text-gray-900">Progress saved automatically</span>
        </div>
      </div>
    </div>
  );
}
