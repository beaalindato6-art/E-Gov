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
  Sparkles,
  BookOpen
} from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { BrochurePreview } from '@/components/brochure/BrochurePreview';
import { initialBrochureState } from '@/components/brochure/BrochureTypes';

interface LandingPageProps {
  onSignInClick: () => void;
}

export function LandingPage({ onSignInClick }: LandingPageProps) {
  const govImage = PlaceHolderImages.find(img => img.id === 'gov-building')?.imageUrl;

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-body text-[#0F172A]">
      {/* Navigation */}
      <nav className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 px-6 lg:px-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1E5A8E] flex items-center justify-center shadow-lg">
            <Globe className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-lg md:text-xl font-black text-[#1E5A8E] tracking-tighter uppercase">E-Gov Portal</h1>
        </div>
        
        <div className="flex items-center gap-4 md:gap-10">
          <a href="#brochure" className="hidden lg:block text-xs font-black uppercase tracking-widest text-gray-400 hover:text-[#1E5A8E] transition-colors">Brochure</a>
          <Button 
            onClick={onSignInClick}
            className="bg-[#1E5A8E] hover:bg-[#154167] text-white text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] px-4 md:px-8 h-10 md:h-12 rounded-xl shadow-lg shadow-[#1E5A8E]/20"
          >
            PERSONNEL NODE
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-12 md:pt-20 pb-20 md:pb-32 px-6 lg:px-20 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="space-y-6 md:space-y-10 animate-in fade-in slide-in-from-left duration-700 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 bg-[#E8F3FA] text-[#1E5A8E] px-4 py-2 rounded-full">
              <Sparkles className="w-4 h-4" />
              <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]">Next-Gen Civic Hub</span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-[#1E5A8E] leading-none tracking-tighter">
              Modernizing <br /> <span className="text-[#4FB0AE]">Civic Trust</span>
            </h1>
            <p className="text-base md:text-lg text-gray-500 font-medium leading-relaxed max-w-lg">
              Empowering communities through a transparent, high-fidelity digital platform for municipal services, real-time project tracking, and secure document processing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                onClick={onSignInClick}
                className="h-14 md:h-16 px-8 md:px-10 bg-[#1E5A8E] hover:bg-[#154167] text-white text-[10px] md:text-xs font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl border-none transition-all hover:-translate-y-1"
              >
                PERSONNEL NODE <ArrowRight className="ml-3 w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="relative animate-in fade-in zoom-in duration-1000 order-1 lg:order-2">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#1E5A8E]/20 to-transparent rounded-[2rem] md:rounded-[3rem] -rotate-3" />
            <div className="relative rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl border-4 md:border-8 border-white">
              {govImage && (
                <Image 
                  src={govImage} 
                  alt="Municipal Building" 
                  width={800} 
                  height={600} 
                  className="object-cover h-[300px] md:h-[500px] w-full"
                />
              )}
            </div>
            <Card className="absolute -bottom-6 -left-6 md:-bottom-10 md:-left-10 w-48 md:w-64 border-none shadow-2xl rounded-2xl md:rounded-3xl p-4 md:p-6 bg-white hidden sm:block">
              <CardContent className="p-0 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 shrink-0 rounded-full bg-[#4FB0AE]/10 flex items-center justify-center text-[#4FB0AE]">
                    <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest truncate">Active Services</p>
                    <p className="text-base md:text-lg font-black text-[#1E5A8E]">99.9% Uptime</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Brochure Section */}
      <section id="brochure" className="py-20 md:py-32 bg-[#F4F7F9] px-6 lg:px-20 border-y border-gray-100">
        <div className="max-w-7xl mx-auto space-y-12 md:space-y-20">
          <div className="text-center space-y-4 md:space-y-6">
            <div className="mx-auto w-12 h-12 md:w-16 md:h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg mb-2 md:mb-4">
               <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-[#1E5A8E]" />
            </div>
            <h2 className="text-[9px] md:text-[10px] font-black text-[#4FB0AE] uppercase tracking-[0.4em]">Transparency & Outreach</h2>
            <h3 className="text-3xl md:text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Information Brochure</h3>
            <p className="text-xs md:text-sm text-gray-500 font-medium max-w-2xl mx-auto">
              Our outreach system ensures every citizen is informed. Below is a preview of the official municipal brochure generated through our secure node.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl p-4 md:p-12 overflow-hidden border border-white">
             <div className="scale-[0.5] sm:scale-[0.7] md:scale-[0.85] lg:scale-[0.9] origin-top transition-transform duration-500 hover:scale-[0.95] py-20">
               <BrochurePreview data={initialBrochureState} />
             </div>
          </div>
        </div>
      </section>

      {/* Transparency section */}
      <section id="transparency" className="py-16 md:py-24 bg-white px-6 lg:px-20 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center text-center gap-6 md:gap-8">
            <h2 className="text-3xl md:text-5xl font-black text-[#1E5A8E] tracking-[0.3em] md:tracking-[0.4em] uppercase opacity-90">
              TRANSPARENCY
            </h2>
            <div className="w-16 md:w-24 h-1 bg-[#4FB0AE] rounded-full" />
            <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] md:text-xs">A Core Principle of Digital Governance</p>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 md:py-32 bg-white px-6 lg:px-20 border-t border-gray-50">
        <div className="max-w-7xl mx-auto space-y-12 md:space-y-20">
          <div className="text-center space-y-4">
            <h2 className="text-[9px] md:text-[10px] font-black text-[#4FB0AE] uppercase tracking-[0.4em]">Our Capabilities</h2>
            <h3 className="text-3xl md:text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Authorized Civic Services</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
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
              <Card key={i} className="border-none shadow-xl rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-10 hover:-translate-y-2 transition-all duration-500">
                <CardContent className="p-0 space-y-6">
                  <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center ${service.color}`}>
                    <service.icon className="w-7 h-7 md:w-8 md:h-8" />
                  </div>
                  <h4 className="text-lg md:text-xl font-black text-[#1E5A8E]">{service.title}</h4>
                  <p className="text-xs md:text-sm text-gray-500 font-medium leading-relaxed">{service.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 md:py-20 bg-[#1E5A8E] text-white px-6 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-20">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Globe className="w-8 h-8 text-white" />
              <h1 className="text-xl md:text-2xl font-black tracking-tighter uppercase">E-Gov Portal</h1>
            </div>
            <p className="text-xs md:text-sm text-white/60 leading-relaxed font-medium">
              Official municipal portal for digital governance, transparency, and resident empowerment.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white/40">Authorized Nodes</h4>
            <div className="flex flex-col gap-3 md:gap-4 text-xs md:text-sm font-bold">
              <button onClick={onSignInClick} className="text-left hover:text-[#4FB0AE] transition-colors">Personnel Node</button>
              <button onClick={onSignInClick} className="text-left hover:text-[#4FB0AE] transition-colors">Resident Identity</button>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white/40">Secure Node</h4>
            <div className="p-5 md:p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4">
              <Shield className="w-5 h-5 md:w-6 md:h-6 text-[#4FB0AE] shrink-0" />
              <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest leading-tight">256-Bit SSL <br /> <span className="text-white/40">Verified Municipal Access</span></span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
