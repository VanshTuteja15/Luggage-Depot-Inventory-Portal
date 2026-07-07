import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "@clerk/clerk-expo";
import { StatusBar } from "expo-status-bar";
import { colors } from "../theme/colors";

import WelcomeScreen from "../screens/WelcomeScreen";
import SignInScreen from "../screens/SignInScreen";
import SignUpScreen from "../screens/SignUpScreen";
import EmployeeFormScreen from "../screens/EmployeeFormScreen";
import SuccessScreen from "../screens/SuccessScreen";
import DashboardScreen from "../screens/DashboardScreen";
import ProductListScreen from "../screens/ProductListScreen";
import ScanScreen from "../screens/ScanScreen";

export type RootStackParamList = {
  Welcome: undefined;
  SignIn: undefined;
  SignUp: undefined;
  EmployeeForm: undefined;
  Success: { title: string; message: string; nextScreen: keyof RootStackParamList };
  Dashboard: undefined;
  ProductList: undefined;
  Scan: { productId?: string } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: colors.card },
  headerTintColor: colors.text,
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.background },
};

export function AppNavigator() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) return null; // could render a splash screen here

  return (
    <NavigationContainer>
      <StatusBar style={isSignedIn ? "dark" : "light"} />
      <Stack.Navigator screenOptions={screenOptions}>
        {isSignedIn ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: "Luggage Depot" }} />
            <Stack.Screen name="ProductList" component={ProductListScreen} options={{ title: "Products" }} />
            <Stack.Screen name="Scan" component={ScanScreen} options={{ title: "Scan & Adjust", headerShown: false }} />
            <Stack.Screen name="EmployeeForm" component={EmployeeFormScreen} options={{ title: "Add Employee" }} />
            <Stack.Screen name="Success" component={SuccessScreen} options={{ headerShown: false }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: "Sign In" }} />
            <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: "Sign Up" }} />
            <Stack.Screen name="EmployeeForm" component={EmployeeFormScreen} options={{ title: "Add Employee" }} />
            <Stack.Screen name="Success" component={SuccessScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
