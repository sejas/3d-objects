export interface InitialConfig {
  letter: string;
  fontFamily: string;
  height: number; // mm
  thickness: number; // mm
}

export interface FullNameConfig {
  text: string;
  fontFamily: string;
  height: number; // mm
  thickness: number; // mm
  offsetX: number; // mm, relative to initial center
  offsetY: number; // mm, relative to initial center
  skipFirstLetter: boolean;
}

export interface NameSignDesign {
  id: string;
  name: string;
  initial: InitialConfig;
  fullName: FullNameConfig;
  createdAt: Date;
  updatedAt: Date;
}

export interface FontOption {
  name: string;
  displayName: string;
  category: "serif" | "script";
  url: string;
}

export type ViewMode = "assembled" | "exploded";
export type BackgroundMode = "light" | "dark";
