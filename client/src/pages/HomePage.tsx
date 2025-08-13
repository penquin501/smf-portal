import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/Header";
import { Building2, FileText, Shield, TrendingUp } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Supply Chain Finance Solutions
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Access embedded financing solutions to optimize your working capital. 
            Apply for supplier financing with our streamlined KYC and risk assessment process.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/application">
              <Button size="lg" className="w-full sm:w-auto">
                Start New Application
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader>
              <Building2 className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-lg">Company Registration</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Complete KYC and company information collection with document verification.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-secondary mb-2" />
              <CardTitle className="text-lg">Financial Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Real-time risk scoring based on financial ratios and credit history.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-8 w-8 text-accent mb-2" />
              <CardTitle className="text-lg">Document Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Secure document upload and management with automated processing.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-8 w-8 text-neutral mb-2" />
              <CardTitle className="text-lg">Compliance & Security</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Bank-grade security with full regulatory compliance and audit trails.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Application Process */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Simple Application Process
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { step: 1, title: "Company Info", description: "Basic company details and KYC information" },
              { step: 2, title: "Financial Data", description: "Revenue, banking, and financial ratios" },
              { step: 3, title: "Buyer Relations", description: "Supply chain relationships and invoices" },
              { step: 4, title: "Documents", description: "Upload required compliance documents" },
              { step: 5, title: "Review", description: "Final review and application submission" }
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center text-lg font-semibold mx-auto mb-3">
                  {item.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
