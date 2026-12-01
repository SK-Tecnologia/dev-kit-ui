/**
 * @param {{call: Function & {request: Function}, screen: string,
 *   fallback?: {get(key): *, set?(key, value): *}, methods?: {load?: string, save?: string, restore?: string}}} opts
 * @returns {{get(key: string): Promise<*>, set(key: string, value: *, opts?: {scope?: 'user'|'global'}): Promise<void>,
 *   remove(key: string, opts?: {scope?: 'user'|'global'}): Promise<void>, canShare(): Promise<boolean>,
 *   origin(key: string): Promise<'U'|'G'|null>, reload(): void}}
 */
export function createServerStore(opts: {
    call: Function & {
        request: Function;
    };
    screen: string;
    fallback?: {
        get(key: any): any;
        set?(key: any, value: any): any;
    };
    methods?: {
        load?: string;
        save?: string;
        restore?: string;
    };
}): {
    get(key: string): Promise<any>;
    set(key: string, value: any, opts?: {
        scope?: "user" | "global";
    }): Promise<void>;
    remove(key: string, opts?: {
        scope?: "user" | "global";
    }): Promise<void>;
    canShare(): Promise<boolean>;
    origin(key: string): Promise<"U" | "G" | null>;
    reload(): void;
};
