type TDebounceTextChange = {
    ref: React.MutableRefObject<NodeJS.Timeout | null>;
    debounceTime?: number;
    callback: () => void;
};

export function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function debounceTextChange({
    ref,
    debounceTime = 600,
    callback,
}: TDebounceTextChange) {
    // Clear any existing timeout
    if (ref.current) {
        clearTimeout(ref.current);
    }

    // Set a new timeout
    ref.current = setTimeout(() => {
        callback();
        ref.current = null; // Clear the timeout reference
    }, debounceTime); // Debounce delay in milliseconds
}

export function fahrenheitToCelsius(fahrenheit: number): number {
    return ((fahrenheit - 32) * 5) / 9;
}

export function celsiusToFahrenheit(celsius: number): number {
    return (celsius * 9) / 5 + 32;
}

export function generateRandomNumbers(length: number): string {
    let result = '';
    const characters = '0123456789';
    const charactersLength = characters.length;

    for (let i = 0; i < length; i++) {
        result += characters.charAt(
            Math.floor(Math.random() * charactersLength)
        );
    }

    return result;
}
