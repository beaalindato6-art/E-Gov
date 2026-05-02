import React from 'react';
import Image from 'next/image';
import { BrochureState } from './BrochureTypes';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { QRGenerator } from './QRGenerator';
import { 
  Users, 
  User,
  FileText, 
  Megaphone,
  MessageSquare, 
  ShieldCheck, 
  Laptop,
  CheckCircle2,
  Globe,
  Phone,
  Mail,
  MapPin,
  Search,
  Accessibility,
  CloudUpload,
  ArrowRight
} from 'lucide-react';

interface BrochurePreviewProps {
  data: BrochureState;
}

export function BrochurePreview({ data }: BrochurePreviewProps) {
  const govImage = PlaceHolderImages.find(img => img.id === 'gov-building')?.imageUrl;
  const peopleImage = PlaceHolderImages.find(img => img.id === 'diverse-people')?.imageUrl;
  const uiImage = PlaceHolderImages.find(img => img.id === 'ui-mockup')?.imageUrl;

  return (
    <div className="brochure-container w-full max-w-[1200px] mx-auto p-4 lg:p-12 overflow-x-auto">
      <div className="flex flex-col lg:flex-row gap-0 bg-white shadow-2xl rounded-none overflow-hidden min-w-[1000px] border border-border">
        
        {/* Left Panel: Inside Fold */}
        <div className="brochure-panel flex-1 min-h-[850px] p-8 bg-white border-r border-border flex flex-col">
          <div className="mb-10">
            <h2 className="text-3xl font-extrabold text-primary mb-2 leading-tight">
              Building a <span className="text-secondary">Smart</span>, Transparent, and <span className="text-secondary">People-Centered</span> Local Government
            </h2>
            <div className="w-16 h-1 bg-secondary mb-6" />
            <p className="text-sm text-foreground/80 leading-relaxed">
              {data.leftPanel.shortDescription}
            </p>
          </div>
          
          <div className="relative w-full h-48 mb-10 group">
            <div className="absolute inset-0 bg-primary/5 rounded-lg -rotate-2 transform group-hover:rotate-0 transition-transform duration-300" />
            <div className="relative w-full h-full rounded-lg overflow-hidden border border-border shadow-md">
              <Image 
                src={data.leftPanel.generatedImage || uiImage || '/placeholder.svg'} 
                alt="UI Mockup" 
                fill 
                className="object-cover" 
                data-ai-hint="dashboard interface" 
              />
            </div>
            <div className="absolute -bottom-3 -right-3 w-8 h-8 bg-secondary rounded-full flex items-center justify-center shadow-lg border-2 border-white">
              <CheckCircle2 className="w-4 h-4 text-white" />
            </div>
          </div>

          <div className="mb-10">
            <h3 className="text-sm font-black text-primary border-b-2 border-secondary/20 pb-2 mb-6 tracking-wider uppercase">Benefits for Everyone</h3>
            <div className="space-y-6">
              {data.leftPanel.benefitsForEveryone.map((benefit, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center shadow-sm">
                    {i === 0 && <Users className="w-5 h-5 text-white" />}
                    {i === 1 && <User className="w-5 h-5 text-white" />}
                    {i === 2 && <Globe className="w-5 h-5 text-white" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-secondary uppercase tracking-tight mb-1">{benefit.category}</h4>
                    <p className="text-[11px] text-foreground/70 leading-relaxed font-medium">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto relative w-full h-40 rounded-lg overflow-hidden border border-border grayscale hover:grayscale-0 transition-all duration-500">
             {peopleImage && <Image src={peopleImage} alt="Civic Interaction" fill className="object-cover" data-ai-hint="diverse people" />}
             <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent opacity-80" />
          </div>
        </div>

        {/* Middle Panel: Information Center */}
        <div className="brochure-panel flex-1 min-h-[850px] p-8 bg-muted/20 border-r border-border flex flex-col">
          <h2 className="text-xl font-black text-primary mb-8 tracking-tighter uppercase">
            {data.middlePanel.header}
          </h2>
          
          <div className="space-y-8 mb-12">
            {data.middlePanel.keyFeatures.map((feature, i) => {
              const isGreen = i === 1 || i === 3;
              const accentColor = isGreen ? 'text-secondary' : 'text-primary';
              const bgColor = isGreen ? 'bg-secondary' : 'bg-primary';
              
              return (
                <div key={i} className="flex gap-5">
                  <div className={`shrink-0 w-12 h-12 rounded-full ${bgColor} flex items-center justify-center shadow-md`}>
                    {i === 0 && <FileText className="w-6 h-6 text-white" />}
                    {i === 1 && <Megaphone className="w-6 h-6 text-white" />}
                    {i === 2 && <FileText className="w-6 h-6 text-white" />}
                    {i === 3 && <MessageSquare className="w-6 h-6 text-white" />}
                    {i === 4 && <ShieldCheck className="w-6 h-6 text-white" />}
                  </div>
                  <div>
                    <h4 className={`text-[13px] font-black uppercase mb-1 ${accentColor}`}>{feature.name}</h4>
                    <p className="text-[11px] text-primary/80 leading-snug font-medium">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full h-px bg-primary/10 mb-8 border-t border-dashed border-primary/20" />

          <h3 className="text-xl font-black text-primary mb-8 tracking-tighter uppercase">How It Works</h3>
          <div className="flex justify-between items-start mb-12 relative px-2">
            {data.middlePanel.howItWorksSteps.map((step, i) => {
              const isGreen = i === 1 || i === 3;
              const bgColor = isGreen ? 'bg-secondary' : 'bg-primary';
              
              return (
                <div key={i} className="flex flex-col items-center text-center w-1/4 relative">
                  <div className={`w-14 h-14 rounded-full ${bgColor} flex items-center justify-center mb-4 shadow-lg border-2 border-white relative z-10`}>
                    {i === 0 && <User className="w-7 h-7 text-white" />}
                    {i === 1 && <FileText className="w-7 h-7 text-white" />}
                    {i === 2 && <CloudUpload className="w-7 h-7 text-white" />}
                    {i === 3 && <CheckCircle2 className="w-7 h-7 text-white" />}
                  </div>
                  
                  {/* Step Badge */}
                  <div className="w-5 h-5 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-black mb-2 ring-2 ring-white shadow-sm">
                    {i + 1}
                  </div>

                  <h4 className="text-[10px] font-black text-primary leading-tight uppercase mb-1">{step.step}</h4>
                  <p className="text-[8px] text-primary/60 font-bold leading-tight px-1 max-w-[80px]">
                    {step.description}
                  </p>

                  {/* Connecting Arrow */}
                  {i < data.middlePanel.howItWorksSteps.length - 1 && (
                    <div className="absolute top-7 -right-4 translate-x-1/2 z-0">
                      <ArrowRight className="w-4 h-4 text-primary/20" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-auto bg-primary text-white p-6 rounded-xl shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-bl-full -mr-12 -mt-12 group-hover:scale-110 transition-transform duration-700" />
            <div className="flex items-center gap-4 relative z-10">
              <div className="flex-1 space-y-4">
                <h4 className="text-sm font-black uppercase tracking-[0.2em]">Connect with us</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                      <Globe className="w-3 h-3 text-secondary" />
                    </div>
                    <span className="text-[10px] font-black tracking-tight">{data.contactInfo.website}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                      <Mail className="w-3 h-3 text-secondary" />
                    </div>
                    <span className="text-[10px] font-black tracking-tight">{data.contactInfo.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                      <Phone className="w-3 h-3 text-secondary" />
                    </div>
                    <span className="text-[10px] font-black tracking-tight">{data.contactInfo.phone}</span>
                  </div>
                </div>
              </div>
              <div className="bg-white p-2 rounded-lg shadow-inner">
                <QRGenerator contactInfo={data.contactInfo.website} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Cover */}
        <div className="brochure-panel flex-1 min-h-[850px] relative bg-primary text-white overflow-hidden flex flex-col">
          <div className="absolute inset-0 opacity-40">
            <Image 
              src={data.rightPanel.generatedImage || govImage || '/placeholder.svg'} 
              alt="Cover BG" 
              fill 
              className="object-cover" 
              data-ai-hint="government building" 
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-primary via-primary/80 to-primary" />
          
          <div className="relative z-10 p-10 pt-24 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center mb-10 border border-white/20 shadow-2xl">
              <Globe className="w-12 h-12 text-secondary" />
            </div>
            <h1 className="text-5xl font-black mb-6 leading-none tracking-tighter">
              E-GOVERNANCE <span className="text-secondary">PORTAL</span>
            </h1>
            <div className="w-24 h-1 bg-white/30 mb-8" />
            <p className="text-xs font-black uppercase tracking-[0.3em] text-white/80 max-w-[300px] leading-relaxed">
              {data.rightPanel.subtitle}
            </p>
          </div>

          <div className="mt-auto relative z-10 px-8 pb-12 w-full">
            <div className="bg-white p-1 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform -rotate-2 mb-12">
              <div className="relative w-full h-48 bg-muted rounded-xl overflow-hidden">
                <Image 
                  src={data.rightPanel.generatedImage || uiImage || '/placeholder.svg'} 
                  alt="Portal Preview" 
                  fill 
                  className="object-cover" 
                  data-ai-hint="portal interface" 
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {data.rightPanel.bottomIcons.map((item, i) => (
                <div key={i} className="flex flex-col items-center text-center gap-2 group cursor-default">
                  <div className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-secondary/20 transition-colors">
                    {i === 0 && <Search className="w-5 h-5 text-white" />}
                    {i === 1 && <Accessibility className="w-5 h-5 text-white" />}
                    {i === 2 && <ShieldCheck className="w-5 h-5 text-white" />}
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-tight mb-1">{item.label}</h4>
                    <p className="text-[8px] text-white/50 leading-tight font-medium px-1">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/20 rounded-bl-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-foreground/5 rounded-tr-full blur-[100px]" />
        </div>
      </div>
    </div>
  );
}
