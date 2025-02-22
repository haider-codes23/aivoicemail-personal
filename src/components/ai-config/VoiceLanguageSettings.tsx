
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Card>
      <CardHeader>
        <CardTitle>Voice & Language</CardTitle>
        <CardDescription>Configure how your AI assistant speaks</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Voice</label>
          <Select value={voice} onValueChange={setVoice}>
            <SelectTrigger>
              <SelectValue placeholder="Select a voice" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Sarah">Sarah (Female)</SelectItem>
              <SelectItem value="Daniel">Daniel (Male)</SelectItem>
              <SelectItem value="Emily">Emily (Female)</SelectItem>
              <SelectItem value="James">James (Male)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Language</label>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger>
              <SelectValue placeholder="Select a language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Spanish">Spanish</SelectItem>
              <SelectItem value="French">French</SelectItem>
              <SelectItem value="German">German</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
