
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Globe, FileText, Info, Bell, MapPin, MessageCircle, ArrowRight, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export function CitizenDashboard() {
  const { toast } = useToast();
  
  const communityNews = [
    { id: 1, title: 'New E-Governance Portal Live', date: 'Oct 25, 2023', category: 'Announcement' },
    { id: 2, title: 'Health Center Service Hours', date: 'Oct 22, 2023', category: 'Public Service' },
    { id: 3, title: 'Upcoming Town Hall Meeting', date: 'Oct 18, 2023', category: 'Community' },
  ];

  const quickLinks = [
    { name: 'Apply for Permits', icon: FileText, color: 'text-blue-600' },
    { name: 'Latest Announcements', icon: Bell, color: 'text-amber-600' },
    { name: 'Feedback Hub', icon: MessageCircle, color: 'text-green-600' },
    { name: 'Locate Offices', icon: MapPin, color: 'text-purple-600' },
  ];

  const handleAction = (name: string) => {
    toast({
      title: name,
      description: "Redirecting to the official city portal services...",
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Citizen Portal</h1>
          <p className="text-muted-foreground text-sm">Welcome to your community hub for government services.</p>
        </div>
        <Button 
          onClick={() => window.open('https://www.google.com/search?q=e-governance+services', '_blank')}
          className="bg-secondary hover:bg-secondary/90 flex items-center gap-2 shadow-lg shadow-secondary/20 border-none"
        >
          <Globe className="w-4 h-4" />
          Visit Official Portal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickLinks.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer" onClick={() => handleAction(link.name)}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Action
              </CardTitle>
              <link.icon className={`w-4 h-4 ${link.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold group-hover:text-primary transition-colors">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                Access services instantly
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
              <div key={news.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg hover:bg-muted/40 transition-colors cursor-pointer" onClick={() => handleAction(news.title)}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <Info className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-primary">{news.title}</h4>
                    <p className="text-[10px] text-muted-foreground">{news.date}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest px-2 py-0">
                  {news.category}
                </Badge>
              </div>
            ))}
            <Button variant="ghost" className="w-full text-xs text-muted-foreground hover:text-primary" onClick={() => handleAction("Full Feed")}>
              View All Announcements <ArrowRight className="w-3 h-3 ml-2" />
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-secondary/20 bg-secondary/5 shadow-none">
            <CardHeader>
              <CardTitle className="text-sm font-bold text-secondary flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Did you know?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-secondary/80 leading-relaxed">
                You can now request <strong>Official Documents</strong> online through this portal. No more waiting in long queues at the city hall!
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Helpful Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-between text-xs font-medium h-9 group" onClick={() => handleAction("Handbook")}>
                <span className="flex items-center"><FileText className="w-3.5 h-3.5 mr-2 text-primary" /> Citizen Handbook</span>
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
              <Button variant="outline" className="w-full justify-between text-xs font-medium h-9 group" onClick={() => handleAction("Privacy")}>
                <span className="flex items-center"><Info className="w-3.5 h-3.5 mr-2 text-primary" /> Privacy Policy</span>
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
