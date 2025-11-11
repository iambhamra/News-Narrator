
export enum AppState {
  Idle,
  Summarizing,
  GeneratingAudio,
  Ready,
  Error,
}

export type VoiceOption = {
  name: string;
  value: string;
};
