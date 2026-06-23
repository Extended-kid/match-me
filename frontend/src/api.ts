interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
}

declare global {
    interface ImportMeta {
        readonly env: ImportMetaEnv;
    }
}

export const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000/api";
