import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/theme';

import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { ForgotOtpScreen } from '../screens/auth/ForgotOtpScreen';

import { DashboardScreen } from '../screens/main/DashboardScreen';
import { EmployeesScreen } from '../screens/main/EmployeesScreen';
import { EmployeeDetailScreen } from '../screens/main/EmployeeDetailScreen';
import { AddEmployeeScreen } from '../screens/main/AddEmployeeScreen';
import { BranchesScreen } from '../screens/main/BranchesScreen';
import { AttendanceScreen } from '../screens/main/AttendanceScreen';
import { RegularizationScreen } from '../screens/main/RegularizationScreen';
import { LeavesScreen } from '../screens/main/LeavesScreen';
import { ApplyLeaveScreen } from '../screens/main/ApplyLeaveScreen';
import { LoansScreen } from '../screens/main/LoansScreen';
import { TasksScreen } from '../screens/main/TasksScreen';
import { PayrollScreen } from '../screens/main/PayrollScreen';
import { PayslipScreen } from '../screens/main/PayslipScreen';
import { HolidaysScreen } from '../screens/main/HolidaysScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { SettingsScreen } from '../screens/main/SettingsScreen';

const Stack = createNativeStackNavigator();
const HomeStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Dashboard" component={DashboardScreen} />
      <HomeStack.Screen name="Employees" component={EmployeesScreen} />
      <HomeStack.Screen name="Branches" component={BranchesScreen} />
      <HomeStack.Screen name="Regularization" component={RegularizationScreen} />
      <HomeStack.Screen name="Loans" component={LoansScreen} />
      <HomeStack.Screen name="Tasks" component={TasksScreen} />
      <HomeStack.Screen name="Payroll" component={PayrollScreen} />
      <HomeStack.Screen name="Holidays" component={HolidaysScreen} />
      <HomeStack.Screen name="Profile" component={ProfileScreen} />
    </HomeStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.royalBlue,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
          borderTopColor: COLORS.border,
          backgroundColor: '#FFFFFF',
        },
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            HomeTab: 'home',
            AttendanceTab: 'location',
            LeavesTab: 'calendar',
            SettingsTab: 'settings',
          };
          return <Ionicons name={map[route.name] || 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ title: 'Home' }} />
      <Tab.Screen name="AttendanceTab" component={AttendanceScreen} options={{ title: 'Attendance' }} />
      <Tab.Screen name="LeavesTab" component={LeavesScreen} options={{ title: 'Leaves' }} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}

export const AppNavigator: React.FC = () => {
  const { token, isRestoring } = useAuth();

  if (isRestoring) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!token ? (
          <>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="ForgotOtp" component={ForgotOtpScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="EmployeeDetail" component={EmployeeDetailScreen} />
            <Stack.Screen name="AddEmployee" component={AddEmployeeScreen} />
            <Stack.Screen name="ApplyLeave" component={ApplyLeaveScreen} />
            <Stack.Screen name="Payslip" component={PayslipScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
