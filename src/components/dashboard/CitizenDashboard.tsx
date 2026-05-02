
'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Globe, FileText, Info, Bell, MapPin, MessageCircle, ArrowRight, ExternalLink, CheckCircle2, Loader2, X, FileCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CitizenDashboard() {
  const { toast } = useToast();
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [activeService, setActiveService] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestType, setRequestType] = useState<string>("");
  
  const communityNews = [
    { id: 1, title: 'New E-Governance Portal Live', date: 'Oct 25, 2023', category: 'Announcement' },
    { id: 2, title: 'Health Center Service Hours', date: 'Oct 22, 2023', category: 'Public Service' },
    { id: 3, title: 'Upcoming Town Hall Meeting', date: 'Oct 18, 2023', category: 'Community' },
  ];

  const quickLinks = [
    { name: 'Apply for Permits', icon: FileText, color: 'text-blue-600', description: 'Access services instantly' },
    { name: 'Request Certificates', icon: FileCheck, color: 'text-indigo-600', description: 'Convenient online documents' },
    { name: 'Latest Announcements', icon: Bell, color: 'text-amber-600', description: 'Stay informed on news' },
    { name: 'Feedback Hub', icon: MessageCircle, color: 'text-green-600', description: 'Share your thoughts' },
    { name: 'Locate Offices', icon: MapPin, color: 'text-purple-600', description: 'Find nearby centers' },
  ];

  const permitTypes = [
    "Business Permit Renewal",
    "New Business Permit",
    "Building Permit",
    "Occupancy Permit",
    "Sanitary Permit",
    "Fire Safety Certificate",
    "Zoning Clearance"
  ];

  const certificateTypes = [
    "Barangay Clearance",
    "Community Tax Certificate (Cedula)",
    "Certificate of Indigency",
    "Certificate of Residency",
    "Birth Certificate (CTC)",
    "Marriage Certificate (CTC)",
    "Death Certificate (CTC)"
  ];

  const feedbackTypes = [
    "General Inquiry",
    "Service Complaint",
    "Staff Commendation",
    "Website Technical Issue",
    "Community Suggestion"
  ];

  const handleQuickAction = (name: string) => {
    if (name === 'Apply for Permits' || name === 'Feedback Hub' || name === 'Request Certificates') {
      setActiveService(name);
      setRequestType(""); // Reset selection
      setIsServiceModalOpen(true);
    } else {
      toast({
        title: name,
        description: `Accessing the latest community ${name.toLowerCase()}...`,
      });
    }
  };

  const getDropdownOptions = () => {
    if (activeService === 'Apply for Permits') return permitTypes;
    if (activeService === 'Request Certificates') return certificateTypes;
    return feedbackTypes;
  };

  const handleSubmitService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestType) {
      toast({
        variant: "destructive",
        title: "Selection Required",
        description: "Please select a request type from the dropdown.",
      });
      return;
    }

    setIsSubmitting(true);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setIsServiceModalOpen(false);
      toast({
        title: "Submission Received",
        description: `Your ${requestType} request has been logged and assigned a tracking ID.`,
      });
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-primary tracking-tight">Citizen Portal</h1>
          <p className="text-muted-foreground text-sm mt-1">Welcome to your community hub for government services.</p>
        </div>
        <Button 
          onClick={() => {
            toast({ title: "Redirecting", description: "Opening official government portal..." });
            window.open('https://www.google.com/search?q=official+government+portal', '_blank');
          }}
          className="bg-secondary hover:bg-secondary/90 flex items-center gap-2 shadow-lg shadow-secondary/20 border-none px-6 py-6 text-sm font-bold"
        >
          <Globe className="w-4 h-4" />
          Visit Official Portal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {quickLinks.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-md border-border/40" onClick={() => handleQuickAction(link.name)}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-50">Action</span>
              <link.icon className={`w-5 h-5 ${link.color} opacity-80`} />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold group-hover:text-primary transition-colors leading-tight">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-tight">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-border/40 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl font-bold text-primary">Community Feed</CardTitle>
            <CardDescription className="text-sm">Stay updated with the latest news and announcements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {communityNews.map((news) => (
              <div key={news.id} className="flex items-center justify-between p-5 bg-muted/20 rounded-xl hover:bg-muted/40 transition-colors cursor-pointer border border-transparent hover:border-border/30 group" onClick={() => handleQuickAction(news.title)}>
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/10 group-hover:scale-110 transition-transform">
                    <Info className="w-5 h-5 text-primary opacity-60" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-primary group-hover:text-secondary transition-colors">{news.title}</h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{news.date}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest px-3 py-0.5 border-primary/10 bg-primary/5">
                  {news.category}
                </Badge>
              </div>
            ))}
            <div className="flex justify-center pt-6">
              <Button 
                variant="ghost" 
                className="text-xs text-muted-foreground hover:text-primary hover:bg-transparent font-bold flex items-center gap-2" 
                onClick={() => toast({ title: "Full Feed", description: "Accessing the latest community full feed..." })}
              >
                View All Announcements <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-secondary/20 bg-secondary/5 shadow-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/10 rounded-bl-full -mr-6 -mt-6 group-hover:scale-110 transition-transform" />
            <CardHeader>
              <CardTitle className="text-sm font-black text-secondary flex items-center gap-2 tracking-tight">
                <Globe className="w-4 h-4" />
                Did you know?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[13px] text-secondary/80 leading-relaxed font-medium">
                You can now request <strong className="text-secondary font-black">Official Documents</strong> online through this portal. No more waiting in long queues at the city hall!
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-black uppercase tracking-widest opacity-70">Helpful Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-2">
              <Button 
                variant="outline" 
                className="w-full justify-between text-xs font-bold h-12 group bg-white border-border/40 hover:bg-muted/30" 
                onClick={() => toast({ title: "Handbook", description: "Downloading Citizen Handbook (PDF)..." })}
              >
                <span className="flex items-center"><FileText className="w-4 h-4 mr-3 text-primary opacity-60" /> Citizen Handbook</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-between text-xs font-bold h-12 group bg-white border-border/40 hover:bg-muted/30" 
                onClick={() => toast({ title: "Privacy Policy", description: "Opening privacy statement..." })}
              >
                <span className="flex items-center"><Info className="w-4 h-4 mr-3 text-primary opacity-60" /> Privacy Policy</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold text-primary">
              <CheckCircle2 className="w-6 h-6 text-secondary" />
              {activeService}
            </DialogTitle>
            <DialogDescription className="text-sm">
              Please fill out the details for your {activeService?.toLowerCase()} below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitService} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="requestType" className="text-sm font-bold">Subject / Type of Request</Label>
              <Select onValueChange={setRequestType} value={requestType} required>
                <SelectTrigger id="requestType" className="h-11">
                  <SelectValue placeholder="Select type of request" />
                </SelectTrigger>
                <SelectContent>
                  {getDropdownOptions().map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="details" className="text-sm font-bold">Additional Details</Label>
              <Textarea id="details" placeholder="Provide any relevant information or context..." className="min-h-[120px]" required />
            </div>
            <DialogFooter className="pt-4 gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsServiceModalOpen(false)} className="font-bold">Cancel</Button>
              <Button type="submit" className="bg-primary text-white font-bold h-11 px-8" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
