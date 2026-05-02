
'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Globe, FileText, Info, Bell, MapPin, MessageCircle, ArrowRight, ExternalLink, CheckCircle2, Loader2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export function CitizenDashboard() {
  const { toast } = useToast();
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [activeService, setActiveService] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const communityNews = [
    { id: 1, title: 'New E-Governance Portal Live', date: 'Oct 25, 2023', category: 'Announcement' },
    { id: 2, title: 'Health Center Service Hours', date: 'Oct 22, 2023', category: 'Public Service' },
    { id: 3, title: 'Upcoming Town Hall Meeting', date: 'Oct 18, 2023', category: 'Community' },
  ];

  const quickLinks = [
    { name: 'Apply for Permits', icon: FileText, color: 'text-blue-600', description: 'Access services instantly' },
    { name: 'Latest Announcements', icon: Bell, color: 'text-amber-600', description: 'Access services instantly' },
    { name: 'Feedback Hub', icon: MessageCircle, color: 'text-green-600', description: 'Access services instantly' },
    { name: 'Locate Offices', icon: MapPin, color: 'text-purple-600', description: 'Access services instantly' },
  ];

  const handleQuickAction = (name: string) => {
    if (name === 'Apply for Permits' || name === 'Feedback Hub') {
      setActiveService(name);
      setIsServiceModalOpen(true);
    } else {
      toast({
        title: name,
        description: `Accessing the latest community ${name.toLowerCase()}...`,
      });
    }
  };

  const handleSubmitService = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsServiceModalOpen(false);
      toast({
        title: "Submission Received",
        description: `Your ${activeService?.toLowerCase()} has been logged and assigned a tracking ID.`,
      });
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Citizen Portal</h1>
          <p className="text-muted-foreground text-sm">Welcome to your community hub for government services.</p>
        </div>
        <Button 
          onClick={() => {
            toast({ title: "Redirecting", description: "Opening official government portal..." });
            window.open('https://www.google.com/search?q=official+government+portal', '_blank');
          }}
          className="bg-[#107c41] hover:bg-[#0e6b38] flex items-center gap-2 shadow-lg shadow-secondary/20 border-none px-6"
        >
          <Globe className="w-4 h-4" />
          Visit Official Portal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickLinks.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-md" onClick={() => handleQuickAction(link.name)}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Action</span>
              <link.icon className={`w-4 h-4 ${link.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold group-hover:text-primary transition-colors">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-1">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Community Feed</CardTitle>
            <CardDescription>Stay updated with the latest news and announcements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {communityNews.map((news) => (
              <div key={news.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg hover:bg-muted/40 transition-colors cursor-pointer border border-transparent hover:border-border/50" onClick={() => handleQuickAction(news.title)}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/20">
                    <Info className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-primary">{news.title}</h4>
                    <p className="text-[10px] text-muted-foreground">{news.date}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest px-2 py-0 border-primary/20 bg-primary/5">
                  {news.category}
                </Badge>
              </div>
            ))}
            <div className="flex justify-center pt-4">
              <Button variant="ghost" className="text-xs text-muted-foreground hover:text-primary" onClick={() => handleQuickAction("Full Feed")}>
                View All Announcements <ArrowRight className="w-3 h-3 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-secondary/20 bg-secondary/5 shadow-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-secondary/10 rounded-bl-full -mr-4 -mt-4" />
            <CardHeader>
              <CardTitle className="text-sm font-bold text-[#107c41] flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Did you know?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-secondary/80 leading-relaxed">
                You can now request <strong className="text-[#107c41]">Official Documents</strong> online through this portal. No more waiting in long queues at the city hall!
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Helpful Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-between text-xs font-medium h-10 group bg-white hover:bg-muted/50" onClick={() => toast({ title: "Handbook", description: "Downloading Citizen Handbook (PDF)..." })}>
                <span className="flex items-center"><FileText className="w-3.5 h-3.5 mr-3 text-primary" /> Citizen Handbook</span>
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
              <Button variant="outline" className="w-full justify-between text-xs font-medium h-10 group bg-white hover:bg-muted/50" onClick={() => toast({ title: "Privacy Policy", description: "Opening privacy statement..." })}>
                <span className="flex items-center"><Info className="w-3.5 h-3.5 mr-3 text-primary" /> Privacy Policy</span>
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Service Request Modal */}
      <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-secondary" />
              {activeService}
            </DialogTitle>
            <DialogDescription>
              Please fill out the details for your {activeService?.toLowerCase()} below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitService} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject / Type of Request</Label>
              <Input id="subject" placeholder="e.g., Business Permit Renewal" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="details">Additional Details</Label>
              <Textarea id="details" placeholder="Provide any relevant information or context..." className="min-h-[100px]" required />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsServiceModalOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-primary text-white" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
