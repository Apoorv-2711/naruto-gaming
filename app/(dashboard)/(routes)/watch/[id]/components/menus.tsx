import type { ReactElement } from "react";

import {
  Menu,
  Tooltip,
  useCaptionOptions,
  usePlaybackRateOptions,
  useVideoQualityOptions,
  type MenuPlacement,
  type TooltipPlacement,
} from "@vidstack/react";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClosedCaptionsIcon,
  OdometerIcon,
  RadioButtonIcon,
  RadioButtonSelectedIcon,
  NextIcon,
  SettingsIcon,
  SettingsMenuIcon,
  SubtitlesIcon,
  FastForwardIcon,
} from "@vidstack/react/icons";
import { usePlayerExtras, type PlayerPrefs } from "./player-context";

import { buttonClass, tooltipClass } from "./buttons";

export interface SettingsProps {
  placement: MenuPlacement;
  tooltipPlacement: TooltipPlacement;
}

export const menuClass =
  "animate-out fade-out slide-out-to-bottom-2 data-[open]:animate-in data-[open]:fade-in data-[open]:slide-in-from-bottom-4 flex h-[var(--menu-height)] max-h-[400px] min-w-[260px] flex-col overflow-y-auto overscroll-y-contain rounded-md border border-white/10 bg-black/95 p-2.5 font-sans text-[15px] font-medium outline-none backdrop-blur-sm transition-[height] duration-300 will-change-[height] data-[resizing]:overflow-hidden";

export const submenuClass =
  "hidden w-full flex-col items-start justify-center outline-none data-[keyboard]:mt-[3px] data-[open]:inline-block";

export function Settings({ placement, tooltipPlacement }: SettingsProps) {
  return (
    <Menu.Root className="parent">
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Menu.Button className={buttonClass}>
            <SettingsIcon className="h-8 w-8 transform transition-transform duration-200 ease-out group-data-[open]:rotate-90" />
          </Menu.Button>
        </Tooltip.Trigger>
        <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
          Settings
        </Tooltip.Content>
      </Tooltip.Root>
      <Menu.Content className={menuClass} placement={placement}>
        <QualitySubmenu />
        <SpeedSubmenu />
        <CaptionSubmenu />
        <CaptionStyleSubmenu />
        <ToggleSubmenu
          label="Autoplay next"
          prefKey="autoNext"
          icon={NextIcon}
        />
        <ToggleSubmenu
          label="Auto skip intro/outro"
          prefKey="autoSkip"
          icon={FastForwardIcon}
        />
      </Menu.Content>
    </Menu.Root>
  );
}

function CaptionSubmenu() {
  const options = useCaptionOptions(),
    hint = options.selectedTrack?.label ?? "Off";
  return (
    <Menu.Root>
      <SubmenuButton
        label="Captions"
        hint={hint}
        disabled={options.disabled}
        icon={ClosedCaptionsIcon as React.ComponentType}
      />
      <Menu.Content className={submenuClass}>
        <Menu.RadioGroup
          className="w-full flex flex-col"
          value={options.selectedValue}
        >
          {options.map(({ label, value, select }) => (
            <Radio value={value} onSelect={select} key={value}>
              {label}
            </Radio>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

function QualitySubmenu() {
  const options = useVideoQualityOptions(),
    currentQuality = options.selectedQuality?.height,
    hint =
      options.selectedValue !== "auto" && currentQuality
        ? `${currentQuality}p`
        : `Auto${currentQuality ? ` (${currentQuality}p)` : ""}`;
  return (
    <Menu.Root>
      <SubmenuButton
        label="Quality"
        hint={hint}
        disabled={options.disabled}
        icon={SettingsMenuIcon}
      />
      <Menu.Content className={submenuClass}>
        <Menu.RadioGroup
          className="w-full flex flex-col"
          value={options.selectedValue}
        >
          {options.map(({ label, value, bitrateText, select }) => (
            <Radio value={value} onSelect={select} key={value}>
              <span className="text-sm">{label}</span>
              <span className="text-xs text-gray-500">
                {bitrateText ? (
                  <span className="text-gray-500"> | {bitrateText}</span>
                ) : null}
              </span>
            </Radio>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

function SpeedSubmenu() {
  const options = usePlaybackRateOptions(),
    hint =
      options.selectedValue === "1" ? "Normal" : options.selectedValue + "x";
  return (
    <Menu.Root>
      <SubmenuButton
        label="Speed"
        hint={hint}
        disabled={options.disabled}
        icon={OdometerIcon}
      />
      <Menu.Content className="vds-menu-items">
        <Menu.RadioGroup
          className="vds-radio-group"
          value={options.selectedValue}
        >
          {options.map(({ label, value, select }) => (
            <Radio value={value} onSelect={select} key={value}>
              <span className="vds-radio-label">{label}</span>
            </Radio>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

export interface RadioProps extends Menu.RadioProps {}

function Radio({ children, ...props }: RadioProps) {
  return (
    <Menu.Radio
      className="ring-media-focus group relative flex w-full cursor-pointer select-none items-center justify-start rounded-sm p-2.5 outline-none data-[hocus]:bg-white/10 data-[focus]:ring-[3px]"
      {...props}
    >
      <RadioButtonIcon className="h-4 w-4 text-white group-data-[checked]:hidden" />
      <RadioButtonSelectedIcon className="text-media-brand hidden h-4 w-4 group-data-[checked]:block" />
      <span className="ml-2">{children}</span>
    </Menu.Radio>
  );
}

export interface SubmenuButtonProps {
  label: string;
  hint: string;
  disabled?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

function SubmenuButton({
  label,
  hint,
  icon: Icon,
  disabled,
}: SubmenuButtonProps) {
  return (
    <Menu.Button
      className="ring-media-focus parent left-0 z-10 flex w-full cursor-pointer select-none items-center justify-start rounded-sm bg-black/60 p-2.5 outline-none ring-inset data-[open]:sticky data-[open]:-top-2.5 data-[hocus]:bg-white/10 data-[focus]:ring-[3px] aria-disabled:hidden"
      disabled={disabled}
    >
      <ChevronLeftIcon className="parent-data-[open]:block -ml-0.5 mr-1.5 hidden h-[18px] w-[18px]" />
      <div className="contents parent-data-[open]:hidden">
        <Icon className="w-5 h-5" />
      </div>
      <span className="ml-1.5 parent-data-[open]:ml-0">{label}</span>
      <span className="ml-auto text-sm text-white/50">{hint}</span>
      <ChevronRightIcon className="parent-data-[open]:hidden ml-0.5 h-[18px] w-[18px] text-sm text-white/50" />
    </Menu.Button>
  );
}

function ToggleSubmenu({
  label,
  prefKey,
  icon,
}: {
  label: string;
  prefKey: "autoNext" | "autoSkip";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const { prefs, setPrefs } = usePlayerExtras();
  const value = prefs[prefKey] ? "on" : "off";
  return (
    <Menu.Root>
      <SubmenuButton label={label} hint={value === "on" ? "On" : "Off"} icon={icon} />
      <Menu.Content className={submenuClass}>
        <Menu.RadioGroup className="w-full flex flex-col" value={value}>
          {(["on", "off"] as const).map((v) => (
            <Radio
              value={v}
              key={v}
              onSelect={() => setPrefs({ [prefKey]: v === "on" } as Partial<PlayerPrefs>)}
            >
              {v === "on" ? "On" : "Off"}
            </Radio>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

const CAPTION_SIZES = [0.75, 1, 1.25, 1.5, 2];
const CAPTION_COLORS: [string, string][] = [
  ["White", "#ffffff"],
  ["Yellow", "#facc15"],
  ["Cyan", "#22d3ee"],
  ["Green", "#4ade80"],
  ["Pink", "#f472b6"],
];
const CAPTION_BGS: [string, number][] = [
  ["None", 0],
  ["Light", 0.35],
  ["Medium", 0.6],
  ["Solid", 0.9],
];

function CaptionStyleSubmenu() {
  const { prefs, setPrefs } = usePlayerExtras();
  const colorName =
    CAPTION_COLORS.find(([, c]) => c === prefs.captionColor)?.[0] ?? "Custom";
  return (
    <Menu.Root>
      <SubmenuButton
        label="Subtitle style"
        hint={`${Math.round(prefs.captionScale * 100)}% · ${colorName}`}
        icon={SubtitlesIcon}
      />
      <Menu.Content className={submenuClass}>
        <p className="px-2.5 pb-1 pt-2 text-xs uppercase tracking-wider text-white/40">Size</p>
        <Menu.RadioGroup className="w-full flex flex-col" value={String(prefs.captionScale)}>
          {CAPTION_SIZES.map((size) => (
            <Radio value={String(size)} key={size} onSelect={() => setPrefs({ captionScale: size })}>
              {Math.round(size * 100)}%
            </Radio>
          ))}
        </Menu.RadioGroup>
        <p className="px-2.5 pb-1 pt-3 text-xs uppercase tracking-wider text-white/40">Color</p>
        <Menu.RadioGroup className="w-full flex flex-col" value={prefs.captionColor}>
          {CAPTION_COLORS.map(([name, color]) => (
            <Radio value={color} key={color} onSelect={() => setPrefs({ captionColor: color })}>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border border-white/30" style={{ background: color }} />
                {name}
              </span>
            </Radio>
          ))}
        </Menu.RadioGroup>
        <p className="px-2.5 pb-1 pt-3 text-xs uppercase tracking-wider text-white/40">Background</p>
        <Menu.RadioGroup className="w-full flex flex-col" value={String(prefs.captionBg)}>
          {CAPTION_BGS.map(([name, bg]) => (
            <Radio value={String(bg)} key={name} onSelect={() => setPrefs({ captionBg: bg })}>
              {name}
            </Radio>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}
