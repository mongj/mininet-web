import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { MonitorIcon, MoonIcon, SunIcon, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  useAppearance,
  type ThemePreference,
} from '@/components/theme-provider';
import { saveEditorSettings, useEditorSettings } from '@/lib/editor-settings';

const APPEARANCE_OPTIONS: ReadonlyArray<{
  id: ThemePreference;
  label: string;
  Icon: LucideIcon;
}> = [
  { id: 'light', label: 'Light', Icon: SunIcon },
  { id: 'dark', label: 'Dark', Icon: MoonIcon },
  { id: 'system', label: 'System', Icon: MonitorIcon },
];

export function GeneralSettingsPage({
  onResetLayout,
  onClose,
}: {
  onResetLayout: () => void;
  onClose: () => void;
}) {
  const { appearance, setAppearance } = useAppearance();
  const editor = useEditorSettings();

  return (
    <>
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">Appearance</h3>
        <div className="@container">
          <RadioGroup
            aria-label="Appearance"
            value={appearance}
            onValueChange={setAppearance}
            className="grid grid-cols-3 gap-2"
          >
            {APPEARANCE_OPTIONS.map(({ id, label, Icon }) => (
              <Radio.Root
                key={id}
                value={id}
                className="flex cursor-default items-center justify-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm transition-colors outline-none select-none hover:border-foreground/25 focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-foreground/55 data-checked:bg-muted/30 data-checked:hover:border-foreground/55"
              >
                <Icon className="hidden size-4 shrink-0 sm:block" />
                <span>{label}</span>
              </Radio.Root>
            ))}
          </RadioGroup>
        </div>
      </section>

      <Separator />
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">Editor</h3>
        <div className="flex items-start gap-4">
          <div className="grid min-w-0 flex-1 gap-1">
            <Label htmlFor="intellisense" className="font-normal">
              IntelliSense
            </Label>
            <p className="text-xs text-muted-foreground">
              Syntax highlighting, code completions, hover documentation and
              error checking for Python files, including the Mininet API.
            </p>
          </div>
          <Switch
            id="intellisense"
            checked={editor.intellisense}
            onCheckedChange={(checked) =>
              saveEditorSettings({ intellisense: checked })
            }
          />
        </div>
      </section>

      <Separator />
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">Layout</h3>
        <Button
          onClick={() => {
            onResetLayout();
            onClose();
          }}
          type="button"
          variant="outline"
        >
          Reset layout
        </Button>
      </section>
    </>
  );
}
