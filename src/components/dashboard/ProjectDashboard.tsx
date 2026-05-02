'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  FileText, Users, Clock, CheckCircle2, Search, 
  MapPin, Newspaper, Settings, LayoutDashboard, 
  Eye, Calendar, Shield, LogOut, ChevronRight, 
  Smile, ClipboardList, Zap, Map as MapIcon, Layers, Info
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const BUDGET_DATA = [
  { name: 'Budget Status', value: 65, color: '#1E5A8E' },
  { name: 'Allocated', value: 20, color: '#4FB0AE' },
  { name: 'Raid. Progress', value: 15, color: '#BDE4E4' },
];

export function ProjectDashboard({ viewMode = 'analytics' }: { viewMode?: 'analytics' | 'requests' }) {
  if (viewMode === 'requests') {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-6">Service Request Ledger</h1>
        {/* Simplified request list for context */}
        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold">Business Permit Application</h3>
                <p className="text-sm text-muted-foreground">User: Maria Garcia</p>
              </div>
              <Badge>Pending</Badge>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Overview Heading */}
      <div className="flex items-center gap-2 mb-2">
        <h2 className="text-3xl font-bold text-[#1E5A8E]">Overview</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Row 1: Left - Budget Status */}
        <div className="md:col-span-4">
          <Card className="dashboard-card h-full">
            <CardHeader className="pb-0">
              <CardTitle className="text-lg font-bold text-gray-800">Current Budget Status</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="h-[220px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={BUDGET_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {BUDGET_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-black text-[#1E5A8E]">65%</span>
                  <span className="text-[10px] uppercase font-bold text-gray-400">allocated</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 w-full mt-4">
                {BUDGET_DATA.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-bold text-gray-600">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 1: Middle/Right - Satisfaction & Active Apps */}
        <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-[#4FB0AE] text-white border-none rounded-2xl p-8 flex items-center justify-between shadow-sm">
            <div className="space-y-2">
              <h3 className="text-lg font-bold">Citizen Request Satisfaction</h3>
              <div className="flex items-center gap-4">
                <Smile className="w-12 h-12 opacity-80" />
                <span className="text-5xl font-black">92%</span>
              </div>
            </div>
          </Card>
          
          <Card className="bg-[#86C99D] text-white border-none rounded-2xl p-8 flex items-center justify-between shadow-sm">
            <div className="space-y-2">
              <h3 className="text-lg font-bold">Active Applications</h3>
              <div className="flex items-center gap-4">
                <ClipboardList className="w-12 h-12 opacity-80" />
                <span className="text-5xl font-black">14</span>
              </div>
            </div>
          </Card>

          {/* Map Section */}
          <div className="md:col-span-2 relative">
            <Card className="dashboard-card overflow-hidden h-[400px] border border-[#BDE4E4]/30">
              <div className="absolute inset-0 bg-[#D8F0FA] opacity-50" />
              {/* Simplified Map Visualization */}
              <div className="absolute inset-0 p-8 flex items-center justify-center">
                <div className="relative w-full h-full border-2 border-dashed border-[#1E5A8E]/20 rounded-3xl flex items-center justify-center">
                  {/* Districts */}
                  <div className="absolute top-10 left-10 w-40 h-32 bg-[#A8D9F2] rounded-[40%] flex items-center justify-center border-2 border-white/50">
                    <span className="text-xs font-bold text-[#1E5A8E]/60 uppercase">Dist. 1</span>
                  </div>
                  <div className="absolute top-4 right-20 w-32 h-40 bg-[#C2E8BA] rounded-[50%] flex items-center justify-center border-2 border-white/50">
                    <span className="text-xs font-bold text-[#1E5A8E]/60 uppercase">Dist. 2</span>
                    <Badge className="absolute -top-2 bg-white text-green-600 border-green-100 flex gap-1 items-center px-2 py-0">
                      <CheckCircle2 className="w-3 h-3" /> Services
                    </Badge>
                  </div>
                  <div className="absolute bottom-10 right-10 w-48 h-36 bg-[#B5C9EB] rounded-[30%] flex items-center justify-center border-2 border-white/50">
                    <span className="text-xs font-bold text-[#1E5A8E]/60 uppercase">Dist. 3</span>
                    <div className="absolute -bottom-2 -left-2 bg-white rounded-lg px-2 py-1 shadow-sm flex items-center gap-2 border">
                      <Badge variant="outline" className="text-[10px] p-0 border-none"><MapPin className="w-3 h-3 text-[#1E5A8E]" /> Gubat</Badge>
                    </div>
                  </div>
                  
                  {/* Markers */}
                  <div className="z-10 bg-white shadow-xl rounded-full px-4 py-2 flex items-center gap-2 border">
                    <div className="w-6 h-6 rounded-full bg-[#4FB0AE] flex items-center justify-center text-white"><LayoutDashboard className="w-3 h-3" /></div>
                    <span className="text-[10px] font-bold uppercase tracking-tight">Open projects</span>
                  </div>
                </div>
              </div>
              
              {/* Map UI Controls */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <Button variant="secondary" size="icon" className="w-8 h-8 rounded-md shadow-sm"><Layers className="w-4 h-4" /></Button>
                <Button variant="secondary" size="icon" className="w-8 h-8 rounded-md shadow-sm"><Users className="w-4 h-4" /></Button>
              </div>
              <div className="absolute bottom-4 right-4 flex flex-col gap-1">
                <Button variant="secondary" size="icon" className="w-6 h-6 rounded-md shadow-sm text-xs">+</Button>
                <Button variant="secondary" size="icon" className="w-6 h-6 rounded-md shadow-sm text-xs">-</Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Row 2: Left - Application Tracking */}
        <div className="md:col-span-8">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-gray-800">Track Your Application</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#BDE4E4] flex items-center justify-center"><FileText className="w-5 h-5 text-[#4FB0AE]" /></div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-gray-700">Business Permit (Maria G.)</span>
                      <span className="text-xs text-gray-400">Processing...</span>
                    </div>
                    <div className="relative pt-2">
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#4FB0AE] w-[65%]" />
                      </div>
                      <div className="absolute top-[-10px] left-[65%] -translate-x-1/2 w-4 h-4 rounded-full bg-white border-4 border-[#4FB0AE]" />
                    </div>
                    <div className="flex justify-between mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      <span>Low</span>
                      <span>Progress</span>
                      <span>High</span>
                    </div>
                  </div>
                </div>

                <div className="w-full flex justify-center mt-4">
                   <div className="flex items-center gap-6">
                      <div className="w-24 h-24 relative opacity-40">
                         {/* Building placeholder as per screenshot */}
                         <div className="absolute inset-x-0 bottom-0 h-16 bg-[#1E5A8E] rounded-t-lg" />
                         <div className="absolute left-1/2 -translate-x-1/2 bottom-16 w-8 h-8 bg-[#1E5A8E] rounded-full flex items-center justify-center">
                            <Clock className="w-4 h-4 text-white" />
                         </div>
                      </div>
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Right - Recent Updates & Quick Services */}
        <div className="md:col-span-4 space-y-6">
          <Card className="dashboard-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold text-gray-800">Recent Transparency Updates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { title: 'Road Repair Project Status (Dist. 2)', sub: 'Updated 1 hr ago', icon: MapPin, color: 'bg-blue-50 text-blue-600' },
                { title: 'City Council Meeting Minutes', sub: 'Published today', icon: FileText, color: 'bg-indigo-50 text-indigo-600' },
                { title: 'Budget Allocation Report Q1', sub: 'Available', icon: Shield, color: 'bg-green-50 text-green-600' }
              ].map((update, i) => (
                <div key={i} className="flex gap-4 group cursor-pointer">
                  <div className={cn("shrink-0 w-10 h-10 rounded-lg flex items-center justify-center", update.color)}>
                    <update.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 border-b border-gray-50 pb-2 group-last:border-none">
                    <h4 className="text-xs font-bold text-gray-800 leading-tight">{update.title}</h4>
                    <p className="text-[10px] text-gray-400 font-medium mt-1">{update.sub}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="dashboard-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold text-gray-800">Quick Access Services</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'Pay Property Tax', icon: Zap },
                { label: 'Report a Streetlight Issue', icon: Info },
                { label: 'Register for Vaccination', icon: Shield },
                { label: 'Download Permits', icon: FileText }
              ].map((service, i) => (
                <Button key={i} variant="secondary" className="w-full justify-start gap-4 h-11 bg-[#E8F3FA] hover:bg-[#D1E9F6] text-[#1E5A8E] font-bold rounded-xl border-none">
                  <div className="w-7 h-7 rounded-full bg-[#1E5A8E] flex items-center justify-center text-white">
                    <service.icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs">{service.label}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
