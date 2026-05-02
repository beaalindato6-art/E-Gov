'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Search, 
  MoreVertical, 
  CheckCircle2, 
  Clock, 
  FileText, 
  MapPin, 
  Volume2, 
  Type, 
  Contrast, 
  Globe, 
  Bell, 
  ArrowRight,
  ShieldCheck,
  CreditCard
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
    { title: "Recent Updating Town Propated", date: "3 days ago" },
  ];

  const bills = [
    { title: "Property Tax due", amount: "$450" },
    { title: "Water Bill due", amount: "$75" },
    { title: "Water Bill due", amount: "$8" },
  ];

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Search Header */}
      <div className="relative w-full">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Search for services, documents, or data..." 
          className="w-full h-16 pl-16 pr-8 rounded-full border-none shadow-sm bg-white text-lg font-medium focus-visible:ring-primary/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Services & Payments */}
        <div className="lg:col-span-4 space-y-8">
          <section>
            <h2 className="text-xl font-black text-[#0F172A] mb-6 tracking-tight px-2">Your Services at a Glance</h2>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
              <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-black uppercase tracking-widest">My Applications</CardTitle>
                <MoreVertical className="h-4 w-4 opacity-60" />
              </CardHeader>
              <CardContent className="p-0">
                {!requests || requests.length === 0 ? (
                  <div className="p-10 text-center text-muted-foreground text-xs font-bold uppercase tracking-widest opacity-40">
                    No active applications
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {requests.map((req) => (
                      <div key={req.id} className="p-6 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-bold text-gray-800">
                              {req.subject}: <span className={cn(
                                "ml-1",
                                req.status === 'Approved' ? 'text-green-600' : 
                                req.status === 'Pending' ? 'text-amber-600' : 'text-primary'
                              )}>
                                {req.status === 'Pending' ? 'Under Review' : req.status}
                                {req.status === 'Approved' && ' ✅'}
                              </span>
                            </p>
                            {req.status === 'Pending' && (
                              <p className="text-[10px] text-muted-foreground font-bold mt-1 uppercase tracking-tighter">
                                [60% Complete Bar]
                              </p>
                            )}
                          </div>
                        </div>
                        {req.status === 'Pending' && (
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#1E5A8E] w-[60%] transition-all" />
                          </div>
                        )}
                        {req.status === 'Approved' && (
                          <p className="text-[10px] text-gray-400 font-medium italic">Document issued on municipal portal.</p>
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
              <CardTitle className="text-sm font-black uppercase tracking-widest">Make a Payment</CardTitle>
              <MoreVertical className="h-4 w-4 opacity-60" />
            </CardHeader>
            <CardContent className="p-6">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Common Financial Transactions</h4>
              <div className="space-y-6">
                {bills.map((bill, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center">
                        <CreditCard className="w-4 h-4 text-primary/40" />
                      </div>
                      <span className="text-sm font-bold text-gray-700">{bill.title}: <span className="text-primary">{bill.amount}</span></span>
                    </div>
                    <Button 
                      size="sm" 
                      className="bg-[#4FB0AE] hover:bg-[#3D8A88] text-white font-black text-[10px] uppercase tracking-widest h-8 px-4 rounded-md shadow-sm"
                      onClick={() => toast({ title: "Redirecting to Payment Gateway", description: "Securely connecting to municipal treasury..." })}
                    >
                      Pay Now
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Map & Budget */}
        <div className="lg:col-span-4 space-y-8">
          <section>
            <h2 className="text-xl font-black text-[#0F172A] mb-6 tracking-tight px-2">City Transparency Indicators</h2>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
              <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-black uppercase tracking-widest">Project Status</CardTitle>
                <MoreVertical className="h-4 w-4 opacity-60" />
              </CardHeader>
              <CardContent className="p-0 h-[300px] relative bg-[#D8F0FA]/30">
                {/* Stylized Map View */}
                <div className="absolute inset-0 p-6 flex flex-col items-center justify-center">
                   <div className="relative w-full h-full border-2 border-dashed border-primary/10 rounded-xl overflow-hidden">
                      {/* District Labels & Markers */}
                      <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-[#4FB0AE] rounded-full shadow-lg animate-pulse" />
                      <div className="absolute bottom-1/3 right-1/4 w-3 h-3 bg-[#1E5A8E] rounded-full shadow-lg" />
                      <div className="absolute top-1/2 right-1/2 w-3 h-3 bg-[#4FB0AE] rounded-full shadow-lg" />
                      
                      <div className="absolute top-10 left-10 bg-white shadow-xl rounded-xl p-4 border border-border/50 max-w-[180px] animate-in zoom-in duration-500">
                        <p className="text-[10px] font-black text-gray-800 leading-tight">Road Repair on Main St:</p>
                        <p className="text-[10px] text-[#4FB0AE] font-bold">80% Complete</p>
                      </div>

                      <div className="absolute bottom-10 right-10 bg-white shadow-xl rounded-xl p-4 border border-border/50 max-w-[180px]">
                        <p className="text-[10px] font-black text-gray-800 leading-tight">New Park Construction:</p>
                        <p className="text-[10px] text-[#1E5A8E] font-bold">Scheduled</p>
                      </div>
                   </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-black uppercase tracking-widest">Budget Allocation</CardTitle>
              <MoreVertical className="h-4 w-4 opacity-60" />
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center p-8">
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={BUDGET_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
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
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 w-full mt-6">
                {BUDGET_DATA.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-tight">{item.name}: {item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Quick Actions & News */}
        <div className="lg:col-span-4 space-y-8">
          <section>
            <h2 className="text-xl font-black text-[#0F172A] mb-6 tracking-tight px-2">Quick Actions & Announcements</h2>
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-[#2C7A7B] text-white">
              <CardHeader className="py-4 px-6 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-black uppercase tracking-widest">Apply for Service</CardTitle>
                <MoreVertical className="h-4 w-4 opacity-60" />
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <button className="w-full text-left text-sm font-bold py-2 border-b border-white/10 hover:text-white/80 transition-all flex justify-between items-center group">
                  Apply for Business License <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </button>
                <button className="w-full text-left text-sm font-bold py-2 border-b border-white/10 hover:text-white/80 transition-all flex justify-between items-center group">
                  Request Birth Certificate <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </button>
                <button className="w-full text-left text-sm font-bold py-2 hover:text-white/80 transition-all flex justify-between items-center group">
                  Report a Pothole <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </button>
              </CardContent>
            </Card>
          </section>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-[#1E5A8E] text-white py-4 px-6 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-black uppercase tracking-widest">Accessibility Tools</CardTitle>
              <MoreVertical className="h-4 w-4 opacity-60" />
            </CardHeader>
            <CardContent className="p-8">
               <div className="grid grid-cols-4 gap-6">
                 {[
                   { label: 'Text-to-Speech', icon: Volume2 },
                   { label: 'Adjust Font Size', icon: Type },
                   { label: 'High Contrast Mode', icon: Contrast },
                   { label: 'Select Language', icon: Globe },
                 ].map((tool, i) => (
                   <button key={i} className="flex flex-col items-center gap-2 group">
                      <div className="w-12 h-12 rounded-full border border-gray-100 flex items-center justify-center group-hover:bg-primary/5 group-hover:border-primary/20 transition-all">
                        <tool.icon className="h-5 w-5 text-gray-800" />
                      </div>
                      <span className="text-[9px] font-black text-center text-gray-500 uppercase tracking-tighter leading-tight max-w-[60px]">
                        {tool.label}
                      </span>
                   </button>
                 ))}
               </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-[#2C7A7B] text-white">
            <CardHeader className="py-4 px-6 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-black uppercase tracking-widest">City Announcements</CardTitle>
              <MoreVertical className="h-4 w-4 opacity-60" />
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {announcements.map((news, i) => (
                <div key={i} className="space-y-1 group cursor-pointer">
                  <h4 className="text-sm font-bold leading-tight group-hover:underline underline-offset-4">{news.title}</h4>
                  <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">{news.date}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer Navigation (as seen in screenshot) */}
      <footer className="pt-12 pb-6 border-t border-gray-100 flex items-center justify-between px-2">
        <div className="flex items-center gap-6 opacity-40">
           <ShieldCheck className="h-5 w-5" />
           <Globe className="h-5 w-5" />
           <Bell className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <button className="hover:text-primary transition-colors">Contact Support</button>
          <button className="hover:text-primary transition-colors">Terms of Service</button>
        </div>
      </footer>
    </div>
  );
}
