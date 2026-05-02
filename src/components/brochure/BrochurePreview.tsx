import React from 'react';
import Image from 'next/image';
import { BrochureState } from './BrochureTypes';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { QRGenerator } from './QRGenerator';
import { CheckCircle2, Globe, Shield, Users, Laptop, FileText, Bell, MessageSquare, Key } from 'lucide-react';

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
        
        {/* Left Panel: The Inside Fold */}
        <div className="brochure-panel flex-1 min-h-[700px] p-8 bg-gradient-to-b from-white to-muted border-r border-border flex flex-col">
          <h2 className="text-2xl font-bold text-primary mb-6 leading-tight">
            {data.leftPanel.title}
          </h2>
          <p className="text-sm text-muted-foreground mb-8">
            {data.leftPanel.shortDescription}
          </p>
          
          <div className="relative w-full h-40 mb-8 rounded-lg overflow-hidden border border-border">
            <Image 
              src={data.leftPanel.generatedImage || uiImage || '/placeholder.svg'} 
              alt="UI Mockup" 
              fill 
              className="object-cover transition-opacity duration-500" 
              data-ai-hint="dashboard interface" 
            />
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-bold text-secondary uppercase tracking-widest mb-4">Benefits for Everyone</h3>
            <div className="space-y-4">
              {data.leftPanel.benefitsForEveryone.map((benefit, i) => (
                <div key={i} className="flex gap-3">
                  <div className="mt-1 bg-secondary/10 p-1 rounded-full">
                    <CheckCircle2 className="w-4 h-4 text-secondary" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-primary">{benefit.category}</h4>
                    <p className="text-[11px] text-muted-foreground">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto relative w-full h-32 rounded-lg overflow-hidden border border-border">
             {peopleImage && <Image src={peopleImage} alt="Civic Interaction" fill className="object-cover" data-ai-hint="diverse people" />}
          </div>
        </div>

        {/* Middle Panel: Information Center */}
        <div className="brochure-panel flex-1 min-h-[700px] p-8 bg-white border-r border-border flex flex-col">
          <h2 className="text-xl font-bold text-primary mb-6 text-center border-b pb-4">
            {data.middlePanel.header}
          </h2>
          
          <div className="grid grid-cols-1 gap-3 mb-10">
            {data.middlePanel.keyFeatures.map((feature, i) => (
              <div key={i} className="flex items-center gap-3 bg-muted/30 p-2 rounded-md">
                <div className="p-1.5 bg-primary/5 rounded-full">
                  {i === 0 && <Laptop className="w-4 h-4 text-primary" />}
                  {i === 1 && <Bell className="w-4 h-4 text-primary" />}
                  {i === 2 && <FileText className="w-4 h-4 text-primary" />}
                  {i === 3 && <MessageSquare className="w-4 h-4 text-primary" />}
                  {i === 4 && <Shield className="w-4 h-4 text-primary" />}
                </div>
                <span className="text-xs font-medium text-foreground">{feature}</span>
              </div>
            ))}
          </div>

          <h3 className="text-sm font-bold text-secondary uppercase tracking-widest mb-6 text-center">How It Works</h3>
          <div className="space-y-6 relative mb-10">
            {data.middlePanel.howItWorksSteps.map((step, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-secondary text-white text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5 shadow-sm">
                  {i + 1}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-primary">{step.step}</h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-6 border-t">
            <QRGenerator contactInfo={data.contactInfo} />
          </div>
        </div>

        {/* Right Panel: The Cover */}
        <div className="brochure-panel flex-1 min-h-[700px] relative bg-primary text-white overflow-hidden flex flex-col">
          <div className="absolute inset-0 opacity-20">
            <Image 
              src={data.rightPanel.generatedImage || govImage || '/placeholder.svg'} 
              alt="Cover BG" 
              fill 
              className="object-cover transition-opacity duration-500" 
              data-ai-hint="government building" 
            />
          </div>
          
          <div className="relative z-10 p-10 pt-20 flex flex-col items-center text-center">
            <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl mb-8 border border-white/20">
              <Globe className="w-12 h-12 text-secondary" />
            </div>
            <h1 className="text-4xl font-extrabold mb-4 leading-tight tracking-tight">
              {data.rightPanel.largeTitle}
            </h1>
            <p className="text-lg font-light text-white/90 leading-snug px-4">
              {data.rightPanel.subtitle}
            </p>
          </div>

          <div className="mt-auto relative z-10 px-8 pb-12 w-full">
            <div className="bg-white rounded-xl shadow-xl p-4 mb-8 transform -rotate-2">
              <div className="relative w-full h-40 bg-muted rounded overflow-hidden">
                <Image 
                  src={data.rightPanel.generatedImage || uiImage || '/placeholder.svg'} 
                  alt="Portal Preview" 
                  fill 
                  className="object-cover" 
                  data-ai-hint="portal interface" 
                />
              </div>
              <div className="mt-3 flex justify-between px-2">
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary/20" />
                  <div className="w-2 h-2 rounded-full bg-primary/20" />
                  <div className="w-2 h-2 rounded-full bg-primary/20" />
                </div>
                <div className="w-12 h-2 bg-primary/10 rounded-full" />
              </div>
            </div>

            <div className="flex justify-between items-center bg-secondary/90 backdrop-blur-sm p-4 rounded-lg shadow-lg">
              {data.rightPanel.bottomIconsLabels.map((label, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  {i === 0 && <Shield className="w-4 h-4 text-white" />}
                  {i === 1 && <Users className="w-4 h-4 text-white" />}
                  {i === 2 && <Key className="w-4 h-4 text-white" />}
                  <span className="text-[9px] font-bold uppercase tracking-tighter">{label}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/20 rounded-bl-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/10 rounded-tr-full blur-3xl" />
        </div>
      </div>
    </div>
  );
}
