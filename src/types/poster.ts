export interface PhotoTransform {
  offsetX: number;
  offsetY: number;
  zoom: number;
}

export interface LoadedPhoto {
  image: HTMLImageElement;
  objectUrl: string;
  fileName: string;
  naturalWidth: number;
  naturalHeight: number;
}

export type EventPhase = 'upcoming' | 'ongoing' | 'concluded';

export interface EventCountdownState {
  phase: EventPhase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}
