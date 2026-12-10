// Continue from 1:30:45

import {
    createContext,
    useContext,
    useRef,
    useState,
    useCallback
} from "react";
import type { ReactNode } from "react";
import { useTerminalDimensions } from "@opentui/react";
import type { ToastOptions, ToastVariant } from "./types";
import { DEFAULT_DURATION } from "./types";

export type ToastContextValue = {
    show: (options: ToastOptions) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);


// Custom hook so that children can access the value of the context
export function useToast(): ToastContextValue {
    const value = useContext(ToastContext);
    if (!value) { //If a component outside of the provider tries to access the context value, it shows error.
        throw new Error("useToast must be used within a ToastProvider");
    }
    return value;
}

type ToastProviderProps = {
    children: ReactNode;
};

export function ToastProvider({ children }: ToastProviderProps) {
    const [currentToast, setcurrentToast] = useState<ToastOptions | null>(null);
    const timeoutHandleRef = useRef<NodeJS.Timeout | null>(null);

    const clearCurrentTimeout = useCallback(() => {
        if (timeoutHandleRef.current) {
            clearTimeout(timeoutHandleRef.current);
            timeoutHandleRef.current = null;
        }
    }, []);

    const show = useCallback((options: ToastOptions) => {
        const duration = options.duration ?? DEFAULT_DURATION;  // ?? preserves 0 which || doesn't 

        clearCurrentTimeout(); //Clear any active timeout if present

        setcurrentToast({
            variant: options.variant ?? "info",
            ...options,
            duration
        });
        timeoutHandleRef.current = setTimeout(() => {
            setcurrentToast(null);
        }, duration).unref();
    }, [clearCurrentTimeout]);

    const value: ToastContextValue = {
        show
    };

    return (
        <ToastContext.Provider value={value}>
            {children}
            <Toast currentToast={currentToast} />
        </ToastContext.Provider>
    )
};

type ToastProps = {
    currentToast: ToastOptions | null,
};


//The actual UI component to render the toast notification
function Toast({ currentToast }: ToastProps) {
    const { width } = useTerminalDimensions();
    if (!currentToast) {
        return null;
    }


    const variantColors:Record<ToastVariant, string> = {
        success:"#82E0AA",
        error:"#E74C5E",
        info: "#56D6C2"
    };

    const borderColor = currentToast.variant ? variantColors[currentToast.variant] : variantColors.info;
    return (
        <box
            position="absolute"
            justifyContent="center"
            alignItems="flex-start"
            top={2}
            right={2}
            width={Math.max(1, Math.min(60,width-6))}
            paddingLeft={2}
            paddingRight={2}
            paddingTop={1}
            paddingBottom={1}
            backgroundColor="#1A1A2A"
            borderColor={borderColor}
            border={["left","right"]}
            // TODO : add a split border
        >
            <box flexDirection="column" gap={1} width="100%">
                <text fg="#E1E1E1" wrapMode="word" width="100%">{currentToast.message}</text>
            </box>
        </box>
    )
}