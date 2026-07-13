export type PriorityCity = {
    name: string;
    state: string;
    coords: [number, number];
    bbox?: [number, number, number, number];
    demo?: boolean;
};
export declare const priorityCities: PriorityCity[];
