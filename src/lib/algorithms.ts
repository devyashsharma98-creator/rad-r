/**
 * Algorithm Utilities
 * Reusable algorithms for data operations
 */

/**
 * Generic binary search
 * Time complexity: O(log n)
 * @returns index of element, or -1 if not found
 */
export function binarySearch<T>(
    arr: T[],
    target: T,
    compareFn: (a: T, b: T) => number
): number {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const cmp = compareFn(arr[mid], target);

        if (cmp === 0) return mid;
        if (cmp < 0) left = mid + 1;
        else right = mid - 1;
    }

    return -1;
}

/**
 * Find insertion point for sorted array
 * Time complexity: O(log n)
 */
export function bisectLeft<T>(
    arr: T[],
    target: T,
    compareFn: (a: T, b: T) => number
): number {
    let left = 0;
    let right = arr.length;

    while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (compareFn(arr[mid], target) < 0) left = mid + 1;
        else right = mid;
    }

    return left;
}

/**
 * Debounce function
 * Delays execution until after wait milliseconds since last call
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
    fn: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return function (this: unknown, ...args: Parameters<T>) {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), wait);
    };
}

/**
 * Throttle function
 * Limits execution to once per wait milliseconds
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
    fn: T,
    wait: number
): (...args: Parameters<T>) => void {
    let lastCall = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return function (this: unknown, ...args: Parameters<T>) {
        const now = Date.now();
        const remaining = wait - (now - lastCall);

        if (remaining <= 0) {
            if (timeoutId) {
                clearTimeout(timeoutId);
                timeoutId = null;
            }
            lastCall = now;
            fn.apply(this, args);
        } else if (!timeoutId) {
            timeoutId = setTimeout(() => {
                lastCall = Date.now();
                timeoutId = null;
                fn.apply(this, args);
            }, remaining);
        }
    };
}

/**
 * Memoization utility
 * Caches function results based on arguments
 */
export function memoize<T extends (...args: unknown[]) => unknown>(
    fn: T,
    keyFn?: (...args: Parameters<T>) => string
): T {
    const cache = new Map<string, ReturnType<T>>();

    return function (this: unknown, ...args: Parameters<T>) {
        const key = keyFn ? keyFn(...args) : JSON.stringify(args);

        if (cache.has(key)) {
            return cache.get(key)!;
        }

        const result = fn.apply(this, args) as ReturnType<T>;
        cache.set(key, result);
        return result;
    } as T;
}

/**
 * Group array by key
 * Time complexity: O(n)
 */
export function groupBy<T, K extends string | number>(
    arr: T[],
    keyFn: (item: T) => K
): Record<K, T[]> {
    return arr.reduce((acc, item) => {
        const key = keyFn(item);
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
    }, {} as Record<K, T[]>);
}

/**
 * Partition array based on predicate
 * Returns [matching, nonMatching]
 */
export function partition<T>(
    arr: T[],
    predicate: (item: T) => boolean
): [T[], T[]] {
    const matching: T[] = [];
    const nonMatching: T[] = [];

    for (const item of arr) {
        if (predicate(item)) {
            matching.push(item);
        } else {
            nonMatching.push(item);
        }
    }

    return [matching, nonMatching];
}
