import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SplashScreen } from './src/screens/splash/SplashScreen';

export default function App() {
  const [isSplashFinished, setIsSplashFinished] = useState(false);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {!isSplashFinished ? (
        <SplashScreen onFinish={() => setIsSplashFinished(true)} />
      ) : (
        <RootNavigator />
      )}
    </SafeAreaProvider>
  );
}
