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
      
      // Heuristic: determine which panel to update based on prompt context or just alternate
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
    <Card className="h-full border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-primary flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-secondary" />
          Civic Assistant
        </CardTitle>
        <CardDescription>
          Customize and generate your professional e-governance brochure.
        </CardDescription>
      </CardHeader>
      
      <Tabs defaultValue="content" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="content" className="flex items-center gap-2">
            <Layout className="w-4 h-4" /> Content
          </TabsTrigger>
          <TabsTrigger value="visuals" className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4" /> Visuals
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-primary">Portal Mission Statement</label>
            <Textarea 
              placeholder="E.g., Empowering rural communities through mobile-first government access..."
              value={mission}
              onChange={(e) => setMission(e.target.value)}
              className="min-h-[120px]"
            />
            <p className="text-[10px] text-muted-foreground italic">
              AI uses this to rewrite all brochure panels for your specific goal.
            </p>
          </div>
          
          <Button 
            className="w-full bg-primary hover:bg-primary/90 text-white flex items-center gap-2 py-6"
            onClick={handleGenerateContent}
            disabled={loadingContent || !mission.trim()}
          >
            {loadingContent ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate Brochure Copy
          </Button>

          <div className="pt-6 border-t">
            <h4 className="text-sm font-semibold text-primary mb-3">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="text-xs h-auto py-2 px-3 text-left justify-start" onClick={() => toast({title: "Ready for Print", description: "Standard A4 Tri-fold PDF layout prepared."})}>
                <Printer className="w-3 h-3 mr-2" /> PDF Export
              </Button>
              <Button variant="outline" size="sm" className="text-xs h-auto py-2 px-3 text-left justify-start" onClick={() => window.print()}>
                Print View
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="visuals" className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-primary">Visual Asset Guidance</label>
            <p className="text-xs text-muted-foreground">
              Generate suggestions, then click the "Wand" icon to create the actual image using AI.
            </p>
          </div>

          <Button 
            variant="secondary"
            className="w-full flex items-center gap-2 py-6"
            onClick={handleSuggestVisuals}
            disabled={loadingVisuals}
          >
            {loadingVisuals ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
            Suggest Visual Assets
          </Button>

          {visualPrompts.length > 0 && (
            <div className="space-y-3 mt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-secondary">Recommended Assets</h4>
              {visualPrompts.map((prompt, i) => (
                <div key={i} className="p-3 bg-muted/40 rounded-lg border border-border/50 text-xs leading-relaxed group hover:bg-muted transition-colors flex flex-col gap-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="flex-1"><span className="font-bold text-primary mr-1">#{i+1}</span> {prompt}</span>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-7 w-7 bg-primary/10 text-primary hover:bg-primary hover:text-white shrink-0"
                      onClick={() => handleGenerateRealImage(prompt, i)}
                      disabled={generatingImages[i]}
                    >
                      {generatingImages[i] ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
}
