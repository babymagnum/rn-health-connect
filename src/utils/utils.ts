type TDebounceTextChange = {
    ref: React.MutableRefObject<NodeJS.Timeout | null>;
    debounceTime?: number;
    callback: () => void;
};

export function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatHealthConnectDate(dateString: string): string {
    const date = new Date(dateString);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, '0');

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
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

export function isValidJSON(response: string): boolean {
    try {
        const parsed = JSON.parse(response);
        // Ensure the parsed result is an object or array
        return typeof parsed === 'object' && parsed !== null;
    } catch {
        return false;
    }
}
