import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  People as PeopleIcon,
  CalendarToday as CalendarIcon,
  Inventory as InventoryIcon,
  AccountBalance as FinanceIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import axios from 'axios';

interface DashboardStats {
  overview: {
    totalPatients: number;
    totalEmployees: number;
    totalAppointments: number;
    todayAppointments: number;
    monthlyAppointments: number;
    lowStockItems: number;
    pendingTransactions: number;
  };
  financial: {
    monthlyIncome: number;
    monthlyExpense: number;
    yearlyIncome: number;
    yearlyExpense: number;
    monthlyProfit: number;
    yearlyProfit: number;
  };
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/dashboard/overview');
      setStats(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!stats) return null;

  const StatCard = ({ title, value, icon, color }: any) => (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value.toLocaleString()}
            </Typography>
          </Box>
          <Box color={color} fontSize="3rem">
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const appointmentData = [
    { name: 'Mon', appointments: 12 },
    { name: 'Tue', appointments: 19 },
    { name: 'Wed', appointments: 15 },
    { name: 'Thu', appointments: 22 },
    { name: 'Fri', appointments: 18 },
    { name: 'Sat', appointments: 8 },
    { name: 'Sun', appointments: 5 },
  ];

  const financialData = [
    { name: 'Jan', income: 45000, expense: 32000 },
    { name: 'Feb', income: 52000, expense: 38000 },
    { name: 'Mar', income: 48000, expense: 35000 },
    { name: 'Apr', income: 61000, expense: 42000 },
    { name: 'May', income: 55000, expense: 39000 },
    { name: 'Jun', income: 67000, expense: 45000 },
  ];

  const departmentData = [
    { name: 'Internal Medicine', value: 35, color: '#8884d8' },
    { name: 'Surgery', value: 25, color: '#82ca9d' },
    { name: 'Pediatrics', value: 20, color: '#ffc658' },
    { name: 'Emergency', value: 15, color: '#ff7300' },
    { name: 'Others', value: 5, color: '#00ff00' },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        {/* Overview Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Patients"
            value={stats.overview.totalPatients}
            icon={<PeopleIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Appointments"
            value={stats.overview.todayAppointments}
            icon={<CalendarIcon />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Low Stock Items"
            value={stats.overview.lowStockItems}
            icon={<WarningIcon />}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Profit"
            value={`Rp ${stats.financial.monthlyProfit.toLocaleString()}`}
            icon={<TrendingUpIcon />}
            color="info.main"
          />
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Weekly Appointments
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={appointmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="appointments" stroke="#1976d2" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Department Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Financial Overview
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={financialData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="income" fill="#4caf50" name="Income" />
                <Bar dataKey="expense" fill="#f44336" name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Financial Summary */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Financial Summary
              </Typography>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography>Income:</Typography>
                <Typography color="success.main">
                  Rp {stats.financial.monthlyIncome.toLocaleString()}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography>Expense:</Typography>
                <Typography color="error.main">
                  Rp {stats.financial.monthlyExpense.toLocaleString()}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="h6">Profit:</Typography>
                <Typography 
                  variant="h6" 
                  color={stats.financial.monthlyProfit >= 0 ? "success.main" : "error.main"}
                >
                  Rp {stats.financial.monthlyProfit.toLocaleString()}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Status
              </Typography>
              <Box display="flex" alignItems="center" mb={1}>
                <Typography>Pending Transactions:</Typography>
                <Typography color="warning.main" sx={{ ml: 1 }}>
                  {stats.overview.pendingTransactions}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" mb={1}>
                <Typography>Low Stock Items:</Typography>
                <Typography color="warning.main" sx={{ ml: 1 }}>
                  {stats.overview.lowStockItems}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <Typography>Total Employees:</Typography>
                <Typography color="primary.main" sx={{ ml: 1 }}>
                  {stats.overview.totalEmployees}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;