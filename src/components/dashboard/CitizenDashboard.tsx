'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  MoreVertical, 
  CreditCard, 
  Volume2, 
  Type, 
  Contrast, 
  Globe, 
  Bell, 
  ArrowRight,
  ShieldCheck,
  MapPin,
  ClipboardList
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer 
} from 'recharts';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const BUDGET_DATA = [
  { name: 'Education', value: 30, color: '#1E5A8E' },
  { name: 'Public Safety', value: 25, color: '#2C7A7B' },
  { name: 'Infrastructure', value: 20, color: '#4FB0AE' },
  { name: 'Healthcare', value: 15, color: '#BDE4E4' },
  { name: 'Administration', value: 10, color: '#E2E8F0' },
];

export function CitizenDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const myRequestsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return collection(db, 'users', user.uid, 'requests');
  }, [db, user?.uid]);
  const { data: requests } = useCollection(myRequestsQuery);

  const announcements = [
    { title: "Town Hall Meeting on Budget: Tuesday at 6 PM", date: "Today" },
    { title: "New Recycling Guidelines in effect", date: "2 days ago" },
    { title: "Municipal Vaccination Program Expansion", date: "3 days ago" },
    { title: "Upcoming Power Maintenance", date: "4 days ago" },
  ];

  const bills = [
    { title: "Real Property Tax (Amilyar)", amount: "₱4,500" },
    { title: "Water Utility Bill", amount: "₱750" },
    { title: "Business Permit Renewal Fee", amount: "₱12,800" },
  ];

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 md:space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="relative w-full">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Search for municipal services..." 
          className="w-full h-14 md:h-16 pl-16 pr-8 rounded-full border-none shadow-sm bg-white text-base md:text-lg font-medium focus-visible:ring-primary/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        
        <div className="lg:col-span-4 space-y-6 md:space-y-8">
          <section>
            <h2 className="text-xl font-black text-[#0F172A] mb-4 md:mb-6 tracking-tight px-2">Your Services</h2>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
              <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-[10px] md:text-sm font-black uppercase tracking-widest">Active Applications</CardTitle>
                <MoreVertical className="h-4 w-4 opacity-60" />
              </CardHeader>
              <CardContent className="p-0">
                {!requests || requests.length === 0 ? (
                  <div className="p-10 text-center text-muted-foreground text-xs font-bold uppercase tracking-widest opacity-40">
                    No active applications
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {requests.slice(0, 3).map((req) => (
                      <div key={req.id} className="p-4 md:p-6 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-bold text-gray-800">
                              {req.type}: <span className={cn(
                                "ml-1",
                                req.status === 'Approved' ? 'text-green-600' : 
                                req.status === 'Pending' ? 'text-amber-600' : 'text-primary'
                              )}>
                                {req.status === 'Pending' ? 'Under Review' : req.status}
                              </span>
                            </p>
                            <p className="text-[10px] text-muted-foreground font-bold mt-1 uppercase tracking-tighter">
                              {req.subject}
                            </p>
                          </div>
                        </div>
                        {req.status === 'Pending' && (
                          <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#1E5A8E] w-[60%] transition-all" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-[10px] md:text-sm font-black uppercase tracking-widest">Secure Payments</CardTitle>
              <MoreVertical className="h-4 w-4 opacity-60" />
            </CardHeader>
            <CardContent className="p-4 md:p-6">
              <div className="space-y-6">
                {bills.map((bill, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 shrink-0 rounded-full bg-gray-50 flex items-center justify-center">
                        <CreditCard className="w-4 h-4 text-primary/40" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-700">{bill.title}</p>
                        <p className="text-sm font-black text-primary">{bill.amount}</p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      className="w-full sm:w-auto bg-[#4FB0AE] hover:bg-[#3D8A88] text-white font-black text-[10px] uppercase tracking-widest h-8 px-4 rounded-md shadow-sm"
                      onClick={() => toast({ title: "Connecting", description: "Securely connecting to treasury..." })}
                    >
                      Pay Now
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6 md:space-y-8">
          <section>
            <h2 className="text-xl font-black text-[#0F172A] mb-4 md:mb-6 tracking-tight px-2">Civic Transparency</h2>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
              <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-[10px] md:text-sm font-black uppercase tracking-widest">Project Map</CardTitle>
              </CardHeader>
              <CardContent className="p-0 h-[250px] md:h-[300px] relative bg-[#D8F0FA]/30">
                <div className="absolute inset-0 p-4 md:p-6 flex flex-col items-center justify-center">
                   <div className="relative w-full h-full border-2 border-dashed border-primary/10 rounded-xl overflow-hidden">
                      <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-[#4FB0AE] rounded-full shadow-lg animate-pulse" />
                      <div className="absolute top-10 left-4 md:left-10 bg-white shadow-lg rounded-xl p-3 border border-border/50 max-w-[140px]">
                        <p className="text-[9px] font-black text-gray-800 leading-tight">Road Concreting:</p>
                        <p className="text-[9px] text-[#4FB0AE] font-bold">85% Complete</p>
                      </div>
                   </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-[10px] md:text-sm font-black uppercase tracking-widest">Budget Allocation</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center p-6 md:p-8">
              <div className="h-[180px] md:h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={BUDGET_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={60}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {BUDGET_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 w-full mt-4">
                {BUDGET_DATA.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-[9px] md:text-[10px] font-bold text-gray-600 uppercase tracking-tight truncate">{item.name}: {item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6 md:space-y-8">
          <section>
            <h2 className="text-xl font-black text-[#0F172A] mb-4 md:mb-6 tracking-tight px-2">Quick Access</h2>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-[#2C7A7B] text-white">
              <CardHeader className="py-4 px-6 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-[10px] md:text-sm font-black uppercase tracking-widest">Apply for Services</CardTitle>
              </CardHeader>
              <CardContent className="p-4 md:p-6 space-y-3">
                {['Business Permit', 'Birth Certificate', 'Cedula'].map((item) => (
                  <button key={item} className="w-full text-left text-xs md:text-sm font-bold py-3 border-b border-white/10 hover:text-white/80 transition-all flex justify-between items-center group">
                    {item} <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all" />
                  </button>
                ))}
              </CardContent>
            </Card>
          </section>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6">
              <CardTitle className="text-[10px] md:text-sm font-black uppercase tracking-widest">Accessibility Suite</CardTitle>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
               <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6">
                 {[
                   { label: 'Audio', icon: Volume2 },
                   { label: 'Resize', icon: Type },
                   { label: 'Contrast', icon: Contrast },
                   { label: 'Globe', icon: Globe },
                 ].map((tool, i) => (
                   <button key={i} className="flex flex-col items-center gap-2 group">
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-gray-100 flex items-center justify-center group-hover:bg-primary/5 transition-all">
                        <tool.icon className="h-5 w-5 text-gray-800" />
                      </div>
                      <span className="text-[8px] md:text-[9px] font-black text-center text-gray-500 uppercase tracking-tighter leading-tight">
                        {tool.label}
                      </span>
                   </button>
                 ))}
               </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <footer className="pt-8 pb-6 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 px-2">
        <div className="flex items-center gap-6 opacity-40">
           <ShieldCheck className="h-5 w-5" />
           <Globe className="h-5 w-5" />
           <Bell className="h-5 w-5" />
        </div>
        <div className="flex flex-wrap justify-center gap-4 md:gap-8 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <button className="hover:text-primary transition-colors">Emergency</button>
          <button className="hover:text-primary transition-colors">Charter</button>
          <button className="hover:text-primary transition-colors">Privacy</button>
        </div>
      </footer>
    </div>
  );
}
