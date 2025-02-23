
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface VoiceLanguageSettingsProps {
  voice: string;
  setVoice: (value: string) => void;
  language: string;
  setLanguage: (value: string) => void;
}

export function VoiceLanguageSettings({
  voice,
  setVoice,
  language,
  setLanguage,
}: VoiceLanguageSettingsProps) {
  return (
    <div className="space-y-3 md:space-y-4">
      <div className="space-y-2">
        <label className="text-xs md:text-sm font-medium">Voice</label>
        <Select value={voice} onValueChange={setVoice}>
          <SelectTrigger className="w-full h-8 md:h-10 text-xs md:text-sm">
            <SelectValue placeholder="Select a voice" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Sarah" className="text-xs md:text-sm">Sarah (Female)</SelectItem>
            <SelectItem value="Daniel" className="text-xs md:text-sm">Daniel (Male)</SelectItem>
            <SelectItem value="Emily" className="text-xs md:text-sm">Emily (Female)</SelectItem>
            <SelectItem value="James" className="text-xs md:text-sm">James (Male)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-xs md:text-sm font-medium">Language</label>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-full h-8 md:h-10 text-xs md:text-sm">
            <SelectValue placeholder="Select a language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="English" className="text-xs md:text-sm">English</SelectItem>
            <SelectItem value="Spanish" className="text-xs md:text-sm">Spanish</SelectItem>
            <SelectItem value="French" className="text-xs md:text-sm">French</SelectItem>
            <SelectItem value="German" className="text-xs md:text-sm">German</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
