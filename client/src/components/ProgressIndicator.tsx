import { Check } from "lucide-react";

interface ProgressIndicatorProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const steps = [
  { number: 1, title: "Company Info" },
  { number: 2, title: "Financial Data" },
  { number: 3, title: "Buyer Relations" },
  { number: 4, title: "Documents" },
  { number: 5, title: "Review" },
];

export default function ProgressIndicator({ currentStep, onStepClick }: ProgressIndicatorProps) {
  const progressPercentage = (currentStep / steps.length) * 100;

  const getStepStatus = (stepNumber: number) => {
    if (stepNumber < currentStep) return "completed";
    if (stepNumber === currentStep) return "current";
    return "upcoming";
  };

  const getStepClasses = (stepNumber: number) => {
    const status = getStepStatus(stepNumber);
    
    switch (status) {
      case "completed":
        return "w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold";
      case "current":
        return "w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold";
      case "upcoming":
        return "w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-semibold";
      default:
        return "w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-semibold";
    }
  };

  const getTextClasses = (stepNumber: number) => {
    const status = getStepStatus(stepNumber);
    
    switch (status) {
      case "completed":
      case "current":
        return "ml-2 text-sm font-medium text-primary";
      case "upcoming":
        return "ml-2 text-sm font-medium text-gray-500";
      default:
        return "ml-2 text-sm font-medium text-gray-500";
    }
  };

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            {steps.map((step) => {
              const status = getStepStatus(step.number);
              const isClickable = onStepClick && step.number <= currentStep;
              
              return (
                <div 
                  key={step.number}
                  className={`flex items-center ${isClickable ? 'cursor-pointer hover:opacity-80' : ''}`}
                  onClick={() => isClickable && onStepClick(step.number)}
                >
                  <div className={getStepClasses(step.number)}>
                    {status === "completed" ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      step.number
                    )}
                  </div>
                  <span className={getTextClasses(step.number)}>{step.title}</span>
                </div>
              );
            })}
          </div>
          <div className="text-sm text-gray-500">
            Step {currentStep} of {steps.length} • <span className="text-secondary">Auto-saved</span>{" "}
            <Check className="inline h-3 w-3 text-secondary ml-1" />
          </div>
        </div>
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
