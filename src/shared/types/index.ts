export type PoleType =
  | 'anchor'
  | 'intermediate'
  | 'angle'
  | 'transposition'
  | 'branch';

export type PoleMaterial =
  | 'wood'
  | 'concrete'
  | 'steel'
  | 'reinforced_concrete';

export type PoleCondition =
  | 'good'
  | 'needs_repair'
  | 'critical'
  | 'unknown';

export interface PolePhoto {
  id: number;               // <--- ИСПРАВЛЕНО: было string
  imageUrl: string;
  fileName: string;
  poleType: PoleType;
  material: PoleMaterial;
  condition: PoleCondition;
  confidence: number;
  latitude?: number | null; // <--- Добавлено | null на случай, если бэкенд шлет null
  longitude?: number | null;
  comment?: string | null;
  uploadedAt: string;
  uploadedBy: number;       // <--- ИСПРАВЛЕНО: было string
}

export interface User {
  id: number;               // <--- ИСПРАВЛЕНО: было string
  email: string;
  name: string;
}