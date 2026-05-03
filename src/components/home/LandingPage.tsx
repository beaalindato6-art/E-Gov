'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Globe, 
  Shield, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  FileText, 
  Zap, 
  Accessibility,
  Menu,
  X,
  Sparkles
} from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface LandingPageProps {
  onSignInClick: () => void;
}

export function LandingPage({ onSignInClick }: LandingPageProps) {
  const govImage = PlaceHolderImages.find(img => img.id === 'gov-building')?.imageUrl;
  const uiImage = PlaceHolderImages.find(img => img.id === 'ui-mockup')?.imageUrl;

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-body text-[#0F172A]">
      {/* Navigation */}
      <nav className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 px-6 lg:px-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1E5A8E] flex items-center justify-center shadow-lg">
            <Globe className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-black text-[#1E5A8E] tracking-tighter uppercase">E-Gov Portal</h1>
        </div>
        
        <div className="hidden md:flex items-center gap-10">
          <a href="#services" className="text-xs font-black uppercase tracking-widest text-gray-400 hover:text-[#1E5A8E] transition-colors">Services</a>
          <a href="#transparency" className="text-xs font-black uppercase tracking-widest text-gray-400 hover:text-[#1E5A8E] transition-colors">Transparency</a>
          <a href="#about" className="text-xs font-black uppercase tracking-widest text-gray-400 hover:text-[#1E5A8E] transition-colors">About</a>
          <Button 
            onClick={onSignInClick}
            className="bg-[#1E5A8E] hover:bg-[#154167] text-white text-[10px] font-black uppercase tracking-widest px-8 h-12 rounded-xl shadow-xl shadow-[#1E5A8E]/20"
          >
            Personnel Node
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6 lg:px-20 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-10 animate-in fade-in slide-in-from-left duration-700">
            <div className="inline-flex items-center gap-2 bg-[#E8F3FA] text-[#1E5A8E] px-4 py-2 rounded-full">
              <Sparkles className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Next-Gen Civic Infrastructure</span>
            </div>
            <h1 className="text-6xl lg:text-7xl font-black text-[#1E5A8E] leading-none tracking-tighter">
              Modernizing <br /> <span className="text-[#4FB0AE]">Civic Trust</span>
            </h1>
            <p className="text-lg text-gray-500 font-medium leading-relaxed max-w-lg">
              Empowering communities through a transparent, high-fidelity digital platform for municipal services, real-time project tracking, and secure document processing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                onClick={onSignInClick}
                className="h-16 px-10 bg-[#1E5A8E] hover:bg-[#154167] text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-[#1E5A8E]/30"
              >
                Access Resident Hub <ArrowRight className="ml-3 w-4 h-4" />
              </Button>
              <Button 
                variant="outline"
                className="h-16 px-10 border-gray-200 text-gray-600 text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-gray-50"
              >
                View Transparency Report
              </Button>
            </div>
          </div>
          
          <div className="relative animate-in fade-in zoom-in duration-1000">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#1E5A8E]/20 to-transparent rounded-[3rem] -rotate-3" />
            <div className="relative rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(30,90,142,0.3)] border-8 border-white">
              {govImage && (
                <Image 
                  src={govImage} 
                  alt="Municipal Building" 
                  width={800} 
                  height={600} 
                  className="object-cover h-[500px]"
                />
              )}
            </div>
            {/* Floating UI Elements */}
            <Card className="absolute -bottom-10 -left-10 w-64 border-none shadow-2xl rounded-3xl p-6 bg-white animate-bounce-slow">
              <CardContent className="p-0 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#4FB0AE]/10 flex items-center justify-center text-[#4FB0AE]">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Services</p>
                    <p className="text-lg font-black text-[#1E5A8E]">99.9% Uptime</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-32 bg-white px-6 lg:px-20">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center space-y-4">
            <h2 className="text-xs font-black text-[#4FB0AE] uppercase tracking-[0.4em]">Our Capabilities</h2>
            <h3 className="text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Authorized Civic Services</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { 
                title: "Digital Permits", 
                desc: "Apply and track business and construction permits securely from your residential node.", 
                icon: FileText,
                color: "bg-blue-50 text-blue-600"
              },
              { 
                title: "Civil Registry", 
                desc: "Request birth, marriage, and death certificates with automated verification.", 
                icon: Shield,
                color: "bg-emerald-50 text-emerald-600"
              },
              { 
                title: "Civic Reports", 
                desc: "Direct feedback channel for municipal issues, waste management, and infrastructure.", 
                icon: Zap,
                color: "bg-amber-50 text-amber-600"
              }
            ].map((service, i) => (
              <Card key={i} className="border-none shadow-xl rounded-[2.5rem] p-10 hover:-translate-y-2 transition-all duration-500">
                <CardContent className="p-0 space-y-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${service.color}`}>
                    <service.icon className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-black text-[#1E5A8E]">{service.title}</h4>
                  <p className="text-sm text-gray-500 font-medium leading-relaxed">{service.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-[#1E5A8E] text-white px-6 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-20">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Globe className="w-8 h-8 text-white" />
              <h1 className="text-2xl font-black tracking-tighter uppercase">E-Gov</h1>
            </div>
            <p className="text-sm text-white/60 leading-relaxed font-medium">
              The official municipal portal for digital governance, transparency, and resident empowerment.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40">Authorized Nodes</h4>
            <div className="flex flex-col gap-4 text-sm font-bold">
              <button onClick={onSignInClick} className="text-left hover:text-[#4FB0AE] transition-colors">Personnel Login</button>
              <button onClick={onSignInClick} className="text-left hover:text-[#4FB0AE] transition-colors">Resident Registration</button>
              <a href="#" className="hover:text-[#4FB0AE] transition-colors">Privacy Policy</a>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40">Secure Connection</h4>
            <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4">
              <Shield className="w-6 h-6 text-[#4FB0AE]" />
              <span className="text-[10px] font-black uppercase tracking-widest leading-none">256-Bit SSL <br /> <span className="text-white/40">Verified Municipal Access</span></span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
