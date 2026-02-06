import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown, Clock, AlertCircle, CheckCircle, DollarSign } from 'lucide-react';
import { DashboardStats } from '../types';

interface DashboardProps {
  stats: DashboardStats;
}

export function Dashboard({ stats }: DashboardProps) {
  const monthlyData = [
    { month: 'Sep', completed: 38, revenue: 1850000 },
    { month: 'Oct', completed: 42, revenue: 2100000 },
    { month: 'Nov', completed: 45, revenue: 2250000 },
    { month: 'Dec', completed: 51, revenue: 2680000 },
    { month: 'Jan', completed: 49, revenue: 2320000 },
    { month: 'Feb', completed: 47, revenue: 2450000 },
  ];

  const kpiCards = [
    {
      title: 'Orders Completed',
      value: stats.ordersCompleted,
      subtext: 'This month',
      icon: CheckCircle,
      trend: '+12%',
      trendUp: true,
      color: 'text-green-600',
    },
    {
      title: 'Orders In Progress',
      value: stats.ordersInProgress,
      subtext: 'Active now',
      icon: Clock,
      color: 'text-blue-600',
    },
    {
      title: 'Pending Orders',
      value: stats.ordersPending,
      subtext: 'Awaiting assignment',
      icon: AlertCircle,
      color: 'text-amber-600',
    },
    {
      title: 'Monthly Revenue',
      value: `KES ${(stats.monthlyRevenue / 1000000).toFixed(2)}M`,
      subtext: 'Linked to installs',
      icon: DollarSign,
      trend: '+8%',
      trendUp: true,
      color: 'text-emerald-600',
    },
  ];

  const operationalMetrics = [
    {
      label: 'Avg Deployment Time',
      value: `${stats.avgDeploymentTime} hrs`,
      target: '< 4 hrs',
      status: 'good',
    },
    {
      label: 'Rework Rate',
      value: `${stats.reworkPercentage}%`,
      target: '< 5%',
      status: 'good',
    },
    {
      label: 'MTTR',
      value: `${stats.mttr} hrs`,
      target: '< 3 hrs',
      status: 'good',
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Operations Dashboard</h2>
        <p className="text-muted-foreground">Real-time visibility into field operations and installation metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-xs text-muted-foreground">{kpi.subtext}</p>
                {kpi.trend && (
                  <span className={`text-xs font-medium flex items-center ${kpi.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                    {kpi.trendUp ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                    {kpi.trend}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Completed Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="completed" fill="hsl(142.1 76.2% 36.3%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend (KES)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                <Tooltip formatter={(value: number) => `KES ${(value / 1000000).toFixed(2)}M`} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(221.2 83.2% 53.3%)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Operational Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Operational Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {operationalMetrics.map((metric) => (
              <div key={metric.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{metric.label}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    metric.status === 'good' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {metric.status === 'good' ? '✓ On Target' : '⚠ At Risk'}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{metric.value}</span>
                  <span className="text-sm text-muted-foreground">Target: {metric.target}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
