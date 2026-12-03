import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

import HomeDashboardScreen from '../screens/main/HomeDashboardScreen';
import ResumeUploadScreen from '../screens/main/ResumeUploadScreen';
import JobMatchScreen from '../screens/main/JobMatchScreen';
import HistoryScreen from '../screens/main/HistoryScreen';
import ProfileSettingsScreen from '../screens/main/ProfileSettingsScreen';
import AnalysisReportScreen from '../screens/main/AnalysisReportScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopColor: theme.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconMap = {
            HomeTab: focused ? 'home' : 'home-outline',
            UploadTab: focused ? 'cloud-upload' : 'cloud-upload-outline',
            MatchTab: focused ? 'git-compare' : 'git-compare-outline',
            HistoryTab: focused ? 'time' : 'time-outline',
            ProfileTab: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={iconMap[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeDashboardScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="UploadTab"
        component={ResumeUploadScreen}
        options={{ title: 'Upload' }}
      />
      <Tab.Screen
        name="MatchTab"
        component={JobMatchScreen}
        options={{ title: 'Job Match' }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={HistoryScreen}
        options={{ title: 'History' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileSettingsScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, isRestoring } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  if (!splashDone || isRestoring) {
    return <SplashScreen onFinish={() => setSplashDone(true)} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="AnalysisReport" component={AnalysisReportScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
