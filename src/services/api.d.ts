declare const api: import("axios").AxiosInstance;
export declare const weatherApi: {
    getCurrentWeather: (cityId: string) => Promise<import("axios").AxiosResponse<any, any>>;
    getWeatherSummary: () => Promise<import("axios").AxiosResponse<any, any>>;
    getBulkWeather: (cities: any[]) => Promise<import("axios").AxiosResponse<any, any>>;
};
export declare const alertsApi: {
    getAllAlerts: (params?: any) => Promise<import("axios").AxiosResponse<any, any>>;
    createAlert: (alertData: any) => Promise<import("axios").AxiosResponse<any, any>>;
    updateAlert: (id: string, updates: any) => Promise<import("axios").AxiosResponse<any, any>>;
    deleteAlert: (id: string) => Promise<import("axios").AxiosResponse<any, any>>;
    getAlertStats: () => Promise<import("axios").AxiosResponse<any, any>>;
    getLiveFeed: () => Promise<import("axios").AxiosResponse<any, any>>;
};
export declare const supplyApi: {
    getAllRequests: (params?: any) => Promise<import("axios").AxiosResponse<any, any>>;
    createRequest: (requestData: any) => Promise<import("axios").AxiosResponse<any, any>>;
    updateRequest: (id: string, updates: any) => Promise<import("axios").AxiosResponse<any, any>>;
    getSupplyStats: () => Promise<import("axios").AxiosResponse<any, any>>;
};
export declare const logisticsApi: {
    getAllRoutes: (params?: any) => Promise<import("axios").AxiosResponse<any, any>>;
    createRoute: (routeData: any) => Promise<import("axios").AxiosResponse<any, any>>;
    updateRoute: (id: string, updates: any) => Promise<import("axios").AxiosResponse<any, any>>;
    getOptimizationSuggestions: () => Promise<import("axios").AxiosResponse<any, any>>;
};
export declare const analyticsApi: {
    getOverview: (timeRange?: string) => Promise<import("axios").AxiosResponse<any, any>>;
    getResponseTrends: (timeRange?: string) => Promise<import("axios").AxiosResponse<any, any>>;
    getPredictions: () => Promise<import("axios").AxiosResponse<any, any>>;
};
export declare const floodApi: {
    startScan: (batchSize?: number) => Promise<import("axios").AxiosResponse<any, any>>;
    analyzeLocation: (latitude: number, longitude: number, cityName?: string) => Promise<import("axios").AxiosResponse<any, any>>;
    getSentinelTargets: () => Promise<import("axios").AxiosResponse<any, any>>;
};
export declare const bankingApi: {
    getDashboard: () => Promise<import("axios").AxiosResponse<any, any>>;
    getBranches: (params?: Record<string, string>) => Promise<import("axios").AxiosResponse<any, any>>;
    getBranch: (id: string) => Promise<import("axios").AxiosResponse<any, any>>;
    getDistrictRisks: () => Promise<import("axios").AxiosResponse<any, any>>;
    getOfficers: (params?: Record<string, string>) => Promise<import("axios").AxiosResponse<any, any>>;
    reassignOfficer: (body: {
        officerId: string;
        targetBranchId: string;
        reason?: string;
    }) => Promise<import("axios").AxiosResponse<any, any>>;
    getCustomers: (params?: Record<string, string>) => Promise<import("axios").AxiosResponse<any, any>>;
    getRestructuring: (body?: {
        customerIds?: string[];
        maxPriority?: number;
    }) => Promise<import("axios").AxiosResponse<any, any>>;
    getAlerts: () => Promise<import("axios").AxiosResponse<any, any>>;
    getImpact: () => Promise<import("axios").AxiosResponse<any, any>>;
};
export default api;
