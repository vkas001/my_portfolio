import type { ComponentType, LazyExoticComponent } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { WidgetPlacement, WidgetSettings, WidgetSettingValue } from '@/styles/theme';

export type { WidgetPlacement, WidgetSettings, WidgetSettingValue };

export type AppId =
  | 'about' | 'skills' | 'projects' | 'experience' | 'education' | 'hobbies' | 'blogs' | 'contact' | 'settings' | 'widgets' | 'auth' | 'editor';

/** Which portfolio section an admin editor window manages. */
export type EditorSection = 'profile' | 'skills' | 'projects' | 'experience' | 'education' | 'hobbies' | 'blogs';

/** Per-window payload passed through launchApp into the app module. */
export interface WindowData {
  section?: EditorSection;
  itemId?: string;
  /** Editor windows only: the content window docked beside them via the "+"
   *  action, plus that window's pre-tile rect so closing the editor can
   *  restore it to its original size/position. */
  dock?: { contentId: string; rect: { x: number; y: number; w: number; h: number } };
}

export interface AppDef {
  id: AppId;
  name: string;
  icon: LucideIcon;             // lucide icon component for tiles, menus, lists
  color: string;                // accent tint for icon tile
  component: LazyExoticComponent<ComponentType> | ComponentType;
  defaultSize: { w: number; h: number };
  minSize?: { w: number; h: number };
  /** Open covering the whole workspace instead of `defaultSize` (the editor:
   *  a full-width form surface, so a small floating tab leaves the screen
   *  half empty). Ignored when a caller passes an explicit `rect` — the
   *  dock/tile flow still gets its explicit halves. Un-maximizing (double
   *  click / titlebar button) restores `defaultSize`. */
  openMaximized?: boolean;
  singleInstance?: boolean;
  resizable?: boolean;
  description?: string;
  /** System apps launch from shell chrome (e.g. StartMenu rows) and stay
   *  out of the app grid. */
  system?: boolean;
  /** Admin-only apps are hidden from every launcher (desktop, menus,
   *  spotlight, taskbar lists) for guests; the app itself also guards. */
  adminOnly?: boolean;
}

export interface WindowState {
  id: string;                   // `${appId}#${instance}`
  appId: AppId;
  x: number; y: number;
  w: number; h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  isFullScreen: boolean;        // green dot: zoomed size (a normal tab, 1.5x its rect)
  prevRect?: { x: number; y: number; w: number; h: number };
  /** Pre-clamp geometry remembered while the viewport was too small; restored
   *  when it grows back. Cleared on any user move/resize. */
  clampSource?: { x: number; y: number; w: number; h: number };
  data?: WindowData;
}

export type WidgetVariant = 'small' | 'medium' | 'large' | 'wide' | 'tall';

export interface WidgetProps {
  settings: WidgetSettings;
}

export interface WidgetSettingOption {
  value: string | number;
  label: string;
}

export interface WidgetSettingField {
  key: string;
  label: string;
  description?: string;
  type: 'text' | 'toggle' | 'select';
  defaultValue: WidgetSettingValue;
  placeholder?: string;
  maxLength?: number;
  options?: WidgetSettingOption[];
}

export interface WidgetMeta {
  id: string;
  name: string;
  description: string;
  component: LazyExoticComponent<ComponentType<WidgetProps>> | ComponentType<WidgetProps>;
  variants: Partial<Record<WidgetVariant, { w: number; h: number }>>;
  defaultVariant: WidgetVariant;
  settings?: WidgetSettingField[];
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: number;
  read: boolean;
}
