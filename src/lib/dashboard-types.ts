export type AIRecommendation = {
  stadiumSummary: string;
  aiPrediction: string;
  aiReasoning: string;
  recommendedActions: string[];
  priority: 'Critical' | 'High' | 'Elevated' | 'Standard';
  confidenceScore: number;
};

export type StatisticItem = {
  label: string;
  value: number;
  suffix?: string;
  status: string;
  delta: string;
  icon: 'users' | 'density' | 'volunteers' | 'medical' | 'security' | 'transport';
  variant: 'primary' | 'success' | 'warning' | 'danger';
};

export type TrendPoint = {
  time: string;
  crowdIndex: number;
  throughput: number;
};

export type ZoneStatus = {
  area: string;
  occupancy: number;
  status: 'safe' | 'watch' | 'critical';
  note: string;
};

export type WatchlistItem = {
  zone: string;
  status: 'Normal' | 'Watch' | 'Escalate';
  owner: string;
  eta: string;
  action: string;
};

export type StadiumZone = {
  name: string;
  crowdPercent: number;
  status: 'green' | 'yellow' | 'red';
  x: number;
  y: number;
  width: number;
  height: number;
  note: string;
};

export type IncidentItem = {
  time: string;
  title: string;
  severity: 'Low' | 'Medium' | 'High';
  status: 'Resolved' | 'Monitoring' | 'Active';
};

export type VolunteerSummary = {
  onDuty: number;
  deployed: number;
  standby: number;
  nextShift: string;
};

export type WeatherSummary = {
  condition: string;
  temperature: string;
  humidity: string;
  wind: string;
  advisory: string;
};

export type DashboardSnapshot = {
  hero: AIRecommendation;
  statistics: StatisticItem[];
  trends: TrendPoint[];
  zones: ZoneStatus[];
  watchlist: WatchlistItem[];
  stadiumZones: StadiumZone[];
  incidents: IncidentItem[];
  volunteers: VolunteerSummary;
  weather: WeatherSummary;
  aiContext: string;
};
