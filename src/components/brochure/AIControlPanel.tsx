import React, { useState } from 'react';
import { generateBrochureContent } from '@/ai/flows/generate-brochure-content';
import { suggestVisualAssetPrompts } from '@/ai/flows/suggest-visual-asset-prompts';
import { generateImage } from '@/ai/flows/generate-image';
import { BrochureState } from './BrochureTypes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, Image as ImageIcon, Layout, Printer, Loader2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AIControlPanelProps {
  onContentGenerated: (data: Partial<BrochureState>) => void;
  currentData: BrochureState;
}

export function AIControlPanel({ onContentGenerated, currentData }: AIControlPanelProps) {
  const [loadingContent, setLoadingContent] = useState(false);
  const [loadingVisuals, setLoadingVisuals] = useState(false);
  const [generatingImages, setGeneratingImages] = useState<Record<number, boolean>>({});
  const [mission, setMission] = useState(currentData.portalMission);
  const [visualPrompts, setVisualPrompts] = useState<string[]>([]);
  const { toast } = useToast();

  const handleGenerateContent = async () => {
    setLoadingContent(true);
    try {
      const result = await generateBrochureContent({ portalMission: mission });
      onContentGenerated(result as Partial<BrochureState>);
      toast({
        title: "Content Synchronized",
        description: "Your brochure content has been updated based on the mission statement.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "There was an error generating content. Please try again.",
      });
    } finally {
      setLoadingContent(false);
    }
  };

  const handleSuggestVisuals = async () => {
    setLoadingVisuals(true);
    try {
      const result = await suggestVisualAssetPrompts({
        leftPanelContent: currentData.leftPanel.title + ": " + currentData.leftPanel.shortDescription,
        middlePanelContent: currentData.middlePanel.header + " steps and features.",
        rightPanelContent: currentData.rightPanel.largeTitle + ": " + currentData.rightPanel.subtitle,
        colorPalette: "Deep blue, forest green, white backdrop",
        typography: "Modern sans-serif (Inter)",
        iconography: "Rounded, minimal, consistent stroke",
        layoutRules: "3-column grid, balanced spacing",
        imageryStyle: "Professional, bright, civic-focused",
        tone: "Trustworthy and professional",
        negativePrompt: "low resolution, dark lighting, cartoonish"
      });
      setVisualPrompts(result.prompts);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Visual Suggestion Failed",
        description: "Could not generate visual suggestions at this time.",
      });
    } finally {
      setLoadingVisuals(false);
    }
  };

  const handleGenerateRealImage = async (prompt: string, index: number) => {
    setGeneratingImages(prev => ({ ...prev, [index]: true }));
    try {
      const result = await generateImage({ prompt });
      
      if (index === 0) {
        onContentGenerated({ rightPanel: { ...currentData.rightPanel, generatedImage: result.imageUrl } });
      } else {
        onContentGenerated({ leftPanel: { ...currentData.leftPanel, generatedImage: result.imageUrl } });
      }

      toast({
        title: "Image Generated",
        description: "The visual asset has been added to your brochure.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Image Generation Failed",
        description: "The AI model was unable to generate this image.",
      });
    } finally {
      setGeneratingImages(prev => ({ ...prev, [index]: false }));
    }
  };

  return (
    <div className="space-y-8">
      <Tabs defaultValue="content" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1.5 rounded-xl h-14">
          <TabsTrigger value="content" className="flex items-center gap-3 font-black uppercase tracking-widest text-[10px] rounded-lg">
            <Layout className="w-4 h-4" /> Content
          </TabsTrigger>
          <TabsTrigger value="visuals" className="flex items-center gap-3 font-black uppercase tracking-widest text-[10px] rounded-lg">
            <ImageIcon className="w-4 h-4" /> Visuals
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-8 animate-in fade-in duration-500">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#0F172A] opacity-40">Portal Mission Statement</label>
            <Textarea 
              placeholder="E.g., Empowering rural communities through mobile-first government access..."
              value={mission}
              onChange={(e) => setMission(e.target.value)}
              className="min-h-[160px] rounded-2xl border-border/40 p-6 font-medium text-sm focus:ring-secondary/20 transition-all"
            />
          </div>
          
          <Button 
            className="w-full bg-secondary hover:bg-secondary/90 text-white font-black py-8 rounded-2xl uppercase tracking-[0.2em] text-xs shadow-xl shadow-secondary/20 border-none group"
            onClick={handleGenerateContent}
            disabled={loadingContent || !mission.trim()}
          >
            {loadingContent ? <Loader2 className="w-5 h-5 animate-spin mr-3" /> : <Sparkles className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />}
            Rewrite Brochure Copy
          </Button>

          <div className="pt-8 border-t border-border/10 space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#0F172A] opacity-40">Operational Actions</h4>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" className="h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest border-border/40 hover:bg-muted/50" onClick={() => toast({title: "Ready for Print", description: "Standard A4 Tri-fold PDF layout prepared."})}>
                <Printer className="w-4 h-4 mr-3" /> Export PDF
              </Button>
              <Button variant="outline" className="h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest border-border/40 hover:bg-muted/50" onClick={() => window.print()}>
                Print View
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="visuals" className="space-y-8 animate-in fade-in duration-500">
          <div className="p-6 bg-secondary/5 border border-secondary/10 rounded-2xl">
            <p className="text-xs font-medium text-secondary leading-relaxed">
              Generate visual asset suggestions based on your current content, then use the orchestrator to create high-fidelity images.
            </p>
          </div>

          <Button 
            className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white font-black py-8 rounded-2xl uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20 border-none group"
            onClick={handleSuggestVisuals}
            disabled={loadingVisuals}
          >
            {loadingVisuals ? <Loader2 className="w-5 h-5 animate-spin mr-3" /> : <ImageIcon className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />}
            Fetch Visual Concepts
          </Button>

          {visualPrompts.length > 0 && (
            <div className="space-y-4 pt-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#0F172A] opacity-40">Recommended Assets</h4>
              <div className="space-y-3">
                {visualPrompts.map((prompt, i) => (
                  <div key={i} className="p-6 bg-white rounded-2xl border border-border/40 hover:border-secondary/40 transition-all flex flex-col gap-4 group">
                    <div className="flex justify-between items-start gap-4">
                      <span className="text-sm font-bold text-[#0F172A] leading-relaxed">
                        <span className="text-secondary mr-2">#{i+1}</span> {prompt}
                      </span>
                    </div>
                    <Button 
                      className="w-full h-12 bg-secondary/10 hover:bg-secondary text-secondary hover:text-white border-none rounded-xl font-black text-[10px] uppercase tracking-widest transition-all"
                      onClick={() => handleGenerateRealImage(prompt, i)}
                      disabled={generatingImages[i]}
                    >
                      {generatingImages[i] ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Wand2 className="w-4 h-4 mr-2" />}
                      {generatingImages[i] ? 'Generating...' : 'Generate Image'}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
