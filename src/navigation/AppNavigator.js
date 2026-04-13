import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useApp } from '../context/AppContext';
import { lightColors, darkColors } from '../theme/colors';

// Auth Screens
import SignInScreen from '../screens/auth/SignInScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ProfileSetupScreen from '../screens/auth/ProfileSetupScreen';

// Onboarding Screens
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import SkillInputScreen from '../screens/onboarding/SkillInputScreen';
import GoalOutcomeScreen from '../screens/onboarding/GoalOutcomeScreen';
import SkillLevelScreen from '../screens/onboarding/SkillLevelScreen';
import LearningPreferenceScreen from '../screens/onboarding/LearningPreferenceScreen';
import TimeCommitmentScreen from '../screens/onboarding/TimeCommitmentScreen';
import Why21DaysScreen from '../screens/onboarding/Why21DayScreen';

// Main Screens
import DailyMasteryDashboard from '../screens/onboarding/dashboard/DailyMasteryDashboard';
import NeuroSyncDashboard from '../screens/onboarding/dashboard/NeuroSyncDashboard';
import AICoachScreen from '../screens/AICoachScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import CompletionScreen from '../screens/CompletionScreen';
import RecoveryModeScreen from '../screens/RecoveryModeScreen';

// Marketplace Screens
import MarketplaceHomeScreen from '../screens/marketplace/MarketplaceHomeScreen';
import SkillListingScreen from '../screens/marketplace/SkillListingScreen';
import CreateListingScreen from '../screens/marketplace/CreateListingScreen';
import BookingScreen from '../screens/marketplace/BookingScreen';
import ExpertProfileScreen from '../screens/marketplace/ExpertProfileScreen';

// Earnings Screens
import EarningsDashboard from '../screens/earnings/EarningsDashboard';

// Profile Screens
import MyProfileScreen from '../screens/profile/MyProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import MySkillsScreen from '../screens/profile/MySkillsScreen';
import MyListingsScreen from '../screens/profile/MyListingsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack
const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
    </Stack.Navigator>
  );
};

// Onboarding Stack
const OnboardingNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="SkillInput" component={SkillInputScreen} />
      <Stack.Screen name="GoalOutcome" component={GoalOutcomeScreen} />
      <Stack.Screen name="SkillLevel" component={SkillLevelScreen} />
      <Stack.Screen name="LearningPreference" component={LearningPreferenceScreen} />
      <Stack.Screen name="TimeCommitment" component={TimeCommitmentScreen} />
      <Stack.Screen name="Why21Days" component={Why21DaysScreen} />
    </Stack.Navigator>
  );
};

// Marketplace Stack
const MarketplaceNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { elevation: 0, shadowOpacity: 0 },
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen 
        name="MarketplaceHome" 
        component={MarketplaceHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="SkillListing" 
        component={SkillListingScreen}
        options={{ title: 'Skill Details' }}
      />
      <Stack.Screen 
        name="CreateListing" 
        component={CreateListingScreen}
        options={{ title: 'Create Listing' }}
      />
      <Stack.Screen 
        name="Booking" 
        component={BookingScreen}
        options={{ title: 'Book Session' }}
      />
      <Stack.Screen 
        name="ExpertProfile" 
        component={ExpertProfileScreen}
        options={{ title: 'Expert Profile' }}
      />
    </Stack.Navigator>
  );
};

// Profile Stack
const ProfileNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { elevation: 0, shadowOpacity: 0 },
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen 
        name="MyProfile" 
        component={MyProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ title: 'Edit Profile' }}
      />
      <Stack.Screen 
        name="MySkills" 
        component={MySkillsScreen}
        options={{ title: 'My Skills' }}
      />
      <Stack.Screen 
        name="MyListings" 
        component={MyListingsScreen}
        options={{ title: 'My Listings' }}
      />
    </Stack.Navigator>
  );
};

// Main Tab Navigator
const MainTabNavigator = () => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;

  console.log('📱 MainTabNavigator - rendering with theme:', theme);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        lazy: false,
      }}
    >
      <Tab.Screen
        name="Learn"
        component={DailyMasteryDashboard}
        options={{
          tabBarLabel: 'Learn',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22 }}>🎯</Text>,
        }}
      />
      <Tab.Screen
        name="Marketplace"
        component={MarketplaceNavigator}
        options={{
          tabBarLabel: 'Market',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22 }}>🛒</Text>,
        }}
      />
      <Tab.Screen
        name="Earnings"
        component={EarningsDashboard}
        options={{
          tabBarLabel: 'Earnings',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22 }}>💰</Text>,
        }}
      />
      <Tab.Screen
        name="NeuroSync"
        component={NeuroSyncDashboard}
        options={{
          tabBarLabel: 'NeuroSync',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22 }}>🧠</Text>,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22 }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  );
};

// Root Navigator
const AppNavigator = () => {
  const { isOnboarded } = useApp();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isOnboarded ? (
          <>
            <Stack.Screen name="Auth" component={AuthNavigator} />
            <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="Onboarding"
              component={OnboardingNavigator}
              options={{ 
                headerShown: false,
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="AICoach"
              component={AICoachScreen}
              options={{ 
                headerShown: true,
                title: 'AI Coach',
              }}
            />
            <Stack.Screen
              name="Analytics"
              component={AnalyticsScreen}
              options={{ 
                headerShown: true,
                title: 'Analytics',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="Completion"
              component={CompletionScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen
              name="Recovery"
              component={RecoveryModeScreen}
              options={{ presentation: 'modal' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;