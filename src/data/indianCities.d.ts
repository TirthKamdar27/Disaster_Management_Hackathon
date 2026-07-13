export declare const indianCities: {
    name: string;
    state: string;
    coords: number[];
    population: number;
    riskLevel: string;
}[];
export declare const getCitiesByRiskLevel: (riskLevel: string) => {
    name: string;
    state: string;
    coords: number[];
    population: number;
    riskLevel: string;
}[];
export declare const getCitiesByState: (state: string) => {
    name: string;
    state: string;
    coords: number[];
    population: number;
    riskLevel: string;
}[];
export declare const getHighRiskCities: () => {
    name: string;
    state: string;
    coords: number[];
    population: number;
    riskLevel: string;
}[];
