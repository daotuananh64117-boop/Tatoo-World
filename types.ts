export enum Voice {
    Schedar = 'Schedar',
}

export interface ScriptLine {
    id: number;
    character: string;
    script: string;
    style: string;
    voice: Voice;
    duration: number;
    audioUrl: string | null;
    isLoading: boolean;
}