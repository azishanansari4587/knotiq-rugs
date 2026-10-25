"use client";

import { Toaster } from "sonner";

export const ToastProvider = () => {
    return (
        <Toaster
            richColors
            position="top-right"
            closeButton
            theme="system"
            toastOptions={{
                duration: 4000,
            }}
        />
    );
};
