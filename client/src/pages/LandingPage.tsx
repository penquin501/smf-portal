import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { BuildingOffice2Icon, CurrencyDollarIcon, ClockIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";

export default function LandingPage() {
  const [, setLocation] = useLocation();

  const handleRegister = () => {
    setLocation("/consent");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="border-b border-border bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <div className="smf-container">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="text-xl font-bold text-primary">SMF</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Embedded Supply Chain Finance
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="smf-container text-center">
          <h1 className="smf-title mb-6">
            Welcome to SMF ESCF Portal
          </h1>
          <p className="smf-subtitle mb-8 max-w-3xl mx-auto">
            Streamline your supply chain financing with our embedded solution. 
            Register now to access flexible financing options tailored for your business needs.
          </p>
          <Button 
            onClick={handleRegister}
            className="smf-button-primary text-lg px-8 py-4"
          >
            Register Now
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white/50 dark:bg-gray-800/50">
        <div className="smf-container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose SMF ESCF?
            </h2>
            <p className="text-lg text-muted-foreground">
              Experience the benefits of our comprehensive supply chain finance solution
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="smf-card text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <CurrencyDollarIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Competitive Rates</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Access financing at competitive rates tailored to your business profile and supply chain relationships.
                </p>
              </CardContent>
            </Card>

            <Card className="smf-card text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <ClockIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Quick Processing</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Streamlined application process with fast approval times to keep your business moving forward.
                </p>
              </CardContent>
            </Card>

            <Card className="smf-card text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BuildingOffice2Icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Business Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Seamlessly integrate with your existing business operations and supplier relationships.
                </p>
              </CardContent>
            </Card>

            <Card className="smf-card text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <ShieldCheckIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Secure & Compliant</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Bank-grade security with full compliance to industry standards and regulations.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Application Process */}
      <section className="py-16">
        <div className="smf-container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Simple Application Process
            </h2>
            <p className="text-lg text-muted-foreground">
              Get started in just a few simple steps
            </p>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-center space-y-8 md:space-y-0 md:space-x-8">
            <div className="flex flex-col items-center text-center max-w-xs">
              <div className="progress-step completed mb-4">1</div>
              <h3 className="text-lg font-semibold mb-2">Accept Consent</h3>
              <p className="text-muted-foreground">Review and accept our PDPA and DPA terms</p>
            </div>
            
            <div className="hidden md:block w-8 h-px bg-border"></div>
            
            <div className="flex flex-col items-center text-center max-w-xs">
              <div className="progress-step pending mb-4">2</div>
              <h3 className="text-lg font-semibold mb-2">Complete Profile</h3>
              <p className="text-muted-foreground">Fill in your supplier profile information</p>
            </div>
            
            <div className="hidden md:block w-8 h-px bg-border"></div>
            
            <div className="flex flex-col items-center text-center max-w-xs">
              <div className="progress-step pending mb-4">3</div>
              <h3 className="text-lg font-semibold mb-2">Upload Documents</h3>
              <p className="text-muted-foreground">Submit required business documents</p>
            </div>
            
            <div className="hidden md:block w-8 h-px bg-border"></div>
            
            <div className="flex flex-col items-center text-center max-w-xs">
              <div className="progress-step pending mb-4">4</div>
              <h3 className="text-lg font-semibold mb-2">Get Started</h3>
              <p className="text-muted-foreground">Access your supply chain finance solutions</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary/5 dark:bg-primary/10">
        <div className="smf-container text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of suppliers who trust SMF for their financing needs
          </p>
          <Button 
            onClick={handleRegister}
            className="smf-button-primary text-lg px-8 py-4"
          >
            Begin Registration
          </Button>
        </div>
      </section>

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