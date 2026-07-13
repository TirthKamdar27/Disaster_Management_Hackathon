import React from "react";
type DashboardProps = {
    onNavigate: (section: string) => void;
    onRiskUpdate: (data: Record<string, number>) => void;
};
declare const Dashboard: React.FC<DashboardProps>;
export default Dashboard;
