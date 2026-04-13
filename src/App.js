import React from 'react';
import { StatusBar, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider } from './context/AppContext';
import { UserProgressProvider } from './context/UserProgressContext';
import AppNavigator from './navigation/AppNavigator';

// Ignore specific warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <UserProgressProvider>
          <StatusBar barStyle="dark-content" />
          <AppNavigator />
        </UserProgressProvider>
      </AppProvider>
    </GestureHandlerRootView>
  );
};

export default App;
