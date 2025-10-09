import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Patient {
  _id: string;
  patientId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email?: string;
  address: {
    street: string;
    city: string;
    province: string;
    postalCode: string;
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  bloodType?: string;
  medicalHistory: Array<{
    condition: string;
    diagnosisDate: string;
    status: string;
    notes: string;
  }>;
  allergies: Array<{
    allergen: string;
    severity: string;
    notes: string;
  }>;
  isActive: boolean;
  createdAt: string;
}

const PatientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (id) {
      fetchPatient();
    }
  }, [id]);

  const fetchPatient = async () => {
    try {
      const response = await axios.get(`/api/patients/${id}`);
      setPatient(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch patient details');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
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

  if (!patient) {
    return <Alert severity="error">Patient not found</Alert>;
  }

  const TabPanel = ({ children, value, index }: any) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/patients')}
          sx={{ mr: 2 }}
        >
          Back to Patients
        </Button>
        <Typography variant="h4">{patient.fullName}</Typography>
        <Chip
          label={patient.isActive ? 'Active' : 'Inactive'}
          color={patient.isActive ? 'success' : 'default'}
          sx={{ ml: 2 }}
        />
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Tabs value={activeTab} onChange={handleTabChange}>
                <Tab label="Personal Info" />
                <Tab label="Medical History" />
                <Tab label="Allergies" />
                <Tab label="Appointments" />
              </Tabs>

              <TabPanel value={activeTab} index={0}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Patient ID
                    </Typography>
                    <Typography variant="body1">{patient.patientId}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Full Name
                    </Typography>
                    <Typography variant="body1">{patient.fullName}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Date of Birth
                    </Typography>
                    <Typography variant="body1">
                      {new Date(patient.dateOfBirth).toLocaleDateString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Gender
                    </Typography>
                    <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                      {patient.gender}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Phone
                    </Typography>
                    <Typography variant="body1">{patient.phone}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Email
                    </Typography>
                    <Typography variant="body1">{patient.email || 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Address
                    </Typography>
                    <Typography variant="body1">
                      {patient.address.street}, {patient.address.city}, {patient.address.province} {patient.address.postalCode}
                    </Typography>
                  </Grid>
                  {patient.bloodType && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="textSecondary">
                        Blood Type
                      </Typography>
                      <Typography variant="body1">{patient.bloodType}</Typography>
                    </Grid>
                  )}
                </Grid>
              </TabPanel>

              <TabPanel value={activeTab} index={1}>
                {patient.medicalHistory.length > 0 ? (
                  <Box>
                    {patient.medicalHistory.map((history, index) => (
                      <Card key={index} sx={{ mb: 2 }}>
                        <CardContent>
                          <Typography variant="h6">{history.condition}</Typography>
                          <Typography variant="body2" color="textSecondary">
                            Diagnosed: {new Date(history.diagnosisDate).toLocaleDateString()}
                          </Typography>
                          <Chip
                            label={history.status}
                            color={history.status === 'active' ? 'error' : 'default'}
                            size="small"
                            sx={{ mt: 1 }}
                          />
                          {history.notes && (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              {history.notes}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                ) : (
                  <Typography color="textSecondary">No medical history recorded</Typography>
                )}
              </TabPanel>

              <TabPanel value={activeTab} index={2}>
                {patient.allergies.length > 0 ? (
                  <Box>
                    {patient.allergies.map((allergy, index) => (
                      <Card key={index} sx={{ mb: 2 }}>
                        <CardContent>
                          <Typography variant="h6">{allergy.allergen}</Typography>
                          <Chip
                            label={allergy.severity}
                            color={
                              allergy.severity === 'severe' ? 'error' :
                              allergy.severity === 'moderate' ? 'warning' : 'success'
                            }
                            size="small"
                            sx={{ mt: 1 }}
                          />
                          {allergy.notes && (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              {allergy.notes}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                ) : (
                  <Typography color="textSecondary">No allergies recorded</Typography>
                )}
              </TabPanel>

              <TabPanel value={activeTab} index={3}>
                <Typography color="textSecondary">Appointment history would be displayed here</Typography>
              </TabPanel>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Emergency Contact
              </Typography>
              {patient.emergencyContact ? (
                <Box>
                  <Typography variant="body1">{patient.emergencyContact.name}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {patient.emergencyContact.relationship}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {patient.emergencyContact.phone}
                  </Typography>
                </Box>
              ) : (
                <Typography color="textSecondary">No emergency contact provided</Typography>
              )}
            </CardContent>
          </Card>

          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Button
                fullWidth
                variant="contained"
                startIcon={<EditIcon />}
                sx={{ mb: 1 }}
              >
                Edit Patient
              </Button>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate('/appointments/new')}
              >
                Schedule Appointment
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PatientDetail;