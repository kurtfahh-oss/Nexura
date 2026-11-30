export interface DesignObject {
  // serialized fabric object envelope; opaque to app code
  [key: string]: unknown;
}

export interface Project {
  id: string;
  name: string;
  category: string;
  width: number;
  height: number;
  thumbnail: string | null;
  canvasData: string | null;
  createdAt: number;
  updatedAt: number;
}

export type CategoryKey =
  | 'youtube'
  | 'gaming'
  | 'logo'
  | 'presentation'
  | 'social'
  | 'businesscard'
  | 'invitation'
  | 'wallpaper';

export interface TemplateDef {
  id: string;
  name: string;
  category: CategoryKey;
  width: number;
  height: number;
  build: (w: number, h: number) => TemplateElement[];
  accent: string;
}

export interface TemplateElement {
  type: 'text' | 'rect' | 'circle' | 'line' | 'image' | 'group';
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  fill?: string;
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  radius?: number;
  angle?: number;
  opacity?: number;
  textAlign?: 'left' | 'center' | 'right';
  originX?: 'left' | 'center';
  originY?: 'top' | 'center';
  stroke?: string;
  strokeWidth?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  src?: string;
  scale?: number;
  children?: TemplateElement[];
}

export interface CategoryDef {
  key: CategoryKey;
  label: string;
  icon: string;
  width: number;
  height: number;
  gradient: string;
}

export type View = 'home' | 'editor' | 'ai';

export interface ColorPalette {
  name: string;
  colors: string[];
}
