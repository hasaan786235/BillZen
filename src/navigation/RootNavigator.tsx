import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { BottomTabNavigator } from './BottomTabNavigator';
import {
  CreateInvoiceScreen,
  InvoiceDetailScreen,
  AddCustomerScreen,
  CustomerDetailScreen,
  CustomerLedgerScreen,
  BusinessProfileScreen,
} from '../screens';
import { Colors } from '../constants/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const BillZenNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.card,
    text: Colors.text,
    border: Colors.border,
  },
};

export const RootNavigator: React.FC = () => {
  return (
    <NavigationContainer theme={BillZenNavigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
        <Stack.Screen
          name="CreateInvoice"
          component={CreateInvoiceScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} />
        <Stack.Screen
          name="CreateCustomer"
          component={AddCustomerScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="CustomerDetail" component={CustomerDetailScreen} />
        <Stack.Screen name="CustomerLedger" component={CustomerLedgerScreen} />
        <Stack.Screen name="BusinessProfileEdit" component={BusinessProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
