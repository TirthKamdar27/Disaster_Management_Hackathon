export interface WeatherData {
    latitude: number;
    longitude: number;
    current: {
        temperature_2m: number;
        relative_humidity_2m: number;
        precipitation: number;
        weather_code: number;
        wind_speed_10m: number;
    };
    hourly: {
        time: string[];
        temperature_2m: number[];
        precipitation: number[];
        precipitation_probability: number[];
    };
}
export interface FloodRiskArea {
    id: string;
    coordinates: [number, number][];
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    precipitationLevel: number;
    lastUpdated: string;
}
export interface DisasterAlert {
    id: string;
    type: 'flood' | 'drought' | 'storm' | 'earthquake';
    location: string;
    coordinates: [number, number];
    severity: 'low' | 'medium' | 'high' | 'critical';
    timestamp: string;
    description: string;
}
export interface SupplyRequest {
    id: string;
    location: string;
    coordinates: [number, number];
    items: {
        name: string;
        quantity: number;
        priority: 'low' | 'medium' | 'high' | 'critical';
    }[];
    status: 'pending' | 'in-transit' | 'delivered';
    requestedAt: string;
}
export type OperationalStatus = 'OPERATIONAL' | 'MONITORING' | 'REDUCED' | 'CLOSED';
export type OfficerAvailability = 'AVAILABLE' | 'UNAVAILABLE' | 'REASSIGNED';
export type RestructuringCategory = 'IMMEDIATE_MORATORIUM' | 'EMERGENCY_RESTRUCTURING' | 'DEFERRED_PAYMENT' | 'DIGITAL_ASSISTANCE' | 'NORMAL_REPAYMENT';
export type LoanType = 'HOME_LOAN' | 'MSME_LOAN' | 'AGRICULTURE_LOAN' | 'PERSONAL_LOAN' | 'AUTO_LOAN';
export type RiskLevel = 'NO_RISK' | 'LOW' | 'MEDIUM' | 'HIGH';
export interface AIExplanation {
    floodRisk: string;
    operationalRisk: string;
    businessImpact: string;
    recommendedAction: string;
    reason: string;
    expectedOutcome: string;
    confidenceScore: number;
    rulesApplied: string[];
    regulatoryBasis?: string;
    affectedBranch?: string;
}
export interface Branch {
    id: string;
    name: string;
    district: string;
    address: string;
    coordinates: [number, number];
    managerName: string;
    managerContact: string;
    totalStaff: number;
    capacity: number;
    capacityPercent: number;
    floodRiskScore: number;
    riskLevel: RiskLevel;
    operationalStatus: OperationalStatus;
    servicesAvailable: string[];
    inaccessible: boolean;
    aiRecommendation: string;
    aiExplanation: AIExplanation;
    lastUpdated: string;
}
export interface FieldOfficer {
    id: string;
    name: string;
    employeeId: string;
    role: string;
    specialization: string;
    district: string;
    homeBranch: string;
    currentBranch: string;
    availability: OfficerAvailability;
    canTravel: boolean;
    districtFloodRisk: number;
    contact: string;
    reassignedTo: string | null;
    reassignReason: string | null;
    aiNote: string;
    lastUpdated: string;
}
export interface LoanCustomer {
    id: string;
    name: string;
    accountNumber: string;
    district: string;
    coordinates: [number, number];
    loanType: LoanType;
    outstandingBalance: number;
    emiAmount: number;
    daysToDue: number;
    loanTenureMonths: number;
    riskCategory: string;
    recommendation: RestructuringCategory | null;
    priority: number;
    aiExplanation: AIExplanation | null;
    contact: string;
    lastUpdated: string;
}
export interface BankingAlert {
    id: string;
    type: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    branchId?: string;
    branchName?: string;
    district?: string;
    message: string;
    action: string;
    aiReasoning?: string;
    timestamp: string;
}
export interface DistrictRisk {
    district: string;
    state: string;
    coordinates: [number, number];
    riskLevel: number;
    finalScore: number;
    svmScore: number;
    rainScore: number;
    rainForecastMm: number;
    riskLabel: RiskLevel;
}
export interface BankingDashboardData {
    incidentSeverity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    operationalCapacityPct: number;
    branchStats: {
        total: number;
        operational: number;
        monitoring: number;
        reduced: number;
        closed: number;
    };
    officerStats: {
        total: number;
        available: number;
        unavailable: number;
        reassigned: number;
        utilizationPct: number;
    };
    loanStats: {
        total: number;
        moratorium: number;
        restructuring: number;
        deferred: number;
        digital: number;
        normal: number;
        immediateAction: number;
    };
    kpis: {
        decisionTimeMinutes: number;
        manualEffortReductionPct: number;
        customerCoveragePct: number;
        officerUtilizationPct: number;
        operationalContinuityPct: number;
    };
    estimatedNpaPrevented: number;
    alerts: BankingAlert[];
    districtRisks: DistrictRisk[];
    criticalBranches: Branch[];
    topPriorityCustomers: LoanCustomer[];
    lastUpdated: string;
    bankName: string;
    platformName: string;
}
