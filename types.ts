export interface Color {
  hex: string;
  name: string;
}

export type InputType = 'mood' | 'image';

export interface SavedPalette {
  id: number; // Using timestamp as a simple unique ID
  name: string; // User-defined name for the palette
  colors: Color[];
  createdAt: string; // ISO string for the date
}

export type FilterType = 'none' | 'grayscale' | 'sepia' | 'invert';