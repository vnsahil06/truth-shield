import { useState } from "react";
import { Shield, Upload, ExternalLink, X } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface CybercrimeReportModalProps {
  open: boolean;
  onClose: () => void;
}

const CybercrimeReportModal = ({ open, onClose }: CybercrimeReportModalProps) => {
  const [description, setDescription] = useState("");
  const [evidence, setEvidence] = useState<File | null>(null);
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!description.trim()) {
      toast({ title: "Description required", description: "Please describe the incident.", variant: "destructive" });
      return;
    }
    toast({ title: "Report Submitted", description: "Your cybercrime report has been recorded. Thank you." });
    setDescription("");
    setEvidence(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Shield className="w-5 h-5 text-destructive" />
            Report Cyber Crime
          </DialogTitle>
          <DialogDescription>
            Report suspected fake or AI-generated media used for malicious purposes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Description</label>
            <Textarea
              placeholder="Describe the incident, including relevant URLs or context…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-secondary border-border min-h-[100px]"
            />
          </div>

          {/* Evidence Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Upload Evidence (optional)</label>
            <label className="flex items-center gap-2 cursor-pointer px-4 py-3 rounded-lg border border-dashed border-border hover:border-primary/50 transition-colors bg-secondary/30">
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {evidence ? evidence.name : "Click to upload evidence"}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setEvidence(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {/* Official Link */}
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Official Cybercrime Reporting Portal (India)
          </a>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button onClick={handleSubmit} className="flex-1">Submit Report</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CybercrimeReportModal;
