import CustomText from "@/components/CustomText";
import { Colors } from "@/constants/Colors";
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signOut } from "@react-native-firebase/auth";
import { doc, getDoc, getFirestore, setDoc, updateDoc } from "@react-native-firebase/firestore";
import messaging from '@react-native-firebase/messaging';
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  PermissionsAndroid,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

const RiderAuthScreen = () => {
  // const { theme } = useTheme();
  const auth = getAuth()
  const db = getFirestore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const requestNotificationPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        {
          title: "Notification Permission",
          message: "Please enable notifications to receive delivery orders.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK"
        }
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Required', 'Please enable notifications to receive delivery orders.');
        return false;
      }

      const authStatus = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      const enabled = authStatus === PermissionsAndroid.RESULTS.GRANTED;

      if (!enabled) {
        Alert.alert('Permission Required', 'Please enable notifications to receive delivery orders.');
        return false;
      }

      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  const updateFCMToken = async (uid: string) => {
    try {
      const fcmToken = await registerDeviceAndGetToken();
      if (fcmToken) {
        const riderRef = doc(db, "riders", uid);
        await updateDoc(riderRef, {
          fcmToken: fcmToken
        });
      }
    } catch (error) {
      console.error("Error updating FCM token:", error);
    }
  };

  const registerDeviceAndGetToken = async () => {
    try {
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) return null;

      const token = await messaging().getToken();
      return token;
    } catch (error) {
      console.error("Error getting FCM token:", error);
      return null;
    }
  };

  const handleEmailLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Check if rider document exists
      const riderRef = doc(db, "riders", userCredential.user.uid);
      const riderDoc = await getDoc(riderRef);
      
      if (!riderDoc.exists()) {
        // Sign out the user if no rider document exists
        await signOut(auth);
        Alert.alert("Login Failed", "No rider account found. Please sign up first.");
        return;
      }

      await updateFCMToken(userCredential.user.uid);
      router.replace("/(tabs)")
    } catch (error) {
      console.error("Email sign-in error:", error);
      Alert.alert("Login Failed", "Invalid email or password");
    }
  };

  const handleEmailSignup = async () => {
    try {
      if (password !== confirmPassword) {
        Alert.alert("Error", "Passwords do not match");
        return;
      }
      if (!name || !phoneNumber) {
        Alert.alert("Error", "Please fill in your name and phone number");
        return;
      }
      if (!vehicleType) {
        Alert.alert("Error", "Please select a vehicle type");
        return;
      }
      if (vehicleType.toLowerCase() !== "cycle" && !vehicleNumber) {
        Alert.alert("Error", "Please enter your vehicle number");
        return;
      }

      const user = await createUserWithEmailAndPassword(auth, email, password);

      // checking if the user is not a restaurant or rider
      const userSnap = await getDoc(doc(db, "users", user.user.uid));
      const restaurantSnap = await getDoc(doc(db, "restaurants", user.user.uid));

      if(userSnap.exists() || restaurantSnap.exists()) {
        Alert.alert("Signup Failed", "You can't signup in this app with a user or rider ID");
        signOut(auth)
        return;
      }

      const riderRef = doc(db, "riders", user.user.uid);
      const fcmToken = await registerDeviceAndGetToken();
      
      await setDoc(riderRef, {
        email: user.user.email,
        name: name,
        phoneNumber: phoneNumber,
        vehicleNumber: vehicleNumber || "",
        vehicleType: vehicleType,
        isAvailable: false,
        currentLocation: null,
        rating: 0,
        totalDeliveries: 0,
        createdAt: new Date(),
        fcmToken: fcmToken || null
      });

      router.replace("/(tabs)")
    } catch (error) {
      console.error("Email sign-up error:", error);
      Alert.alert("Signup Failed", "An error occurred during signup");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.authContainer}>
        <CustomText style={styles.title}>
          {isSignup ? "Rider Sign Up" : "Rider Log In"}
        </CustomText>
        {isSignup && (
          <>
            <TextInput 
              placeholder="Full Name" 
              placeholderTextColor="#000000"
              style={styles.input} 
              value={name} 
              onChangeText={setName} 
              selectionColor={Colors['light'].primary} 
            />
          </>
        )}
        <TextInput 
          placeholder="Email" 
          placeholderTextColor="#000000"
          style={styles.input} 
          value={email} 
          onChangeText={setEmail} 
          selectionColor={Colors['light'].primary} 
        />
        {isSignup && (
          <>
            <TextInput 
              placeholder="Phone Number" 
              placeholderTextColor="#000000"
              style={styles.input} 
              value={phoneNumber} 
              onChangeText={setPhoneNumber} 
              keyboardType="phone-pad"
              selectionColor={Colors['light'].primary} 
            />
            <TextInput 
              placeholder="Vehicle Type (Bike/Car/Cycle)" 
              placeholderTextColor="#000000"
              style={styles.input} 
              value={vehicleType} 
              onChangeText={setVehicleType} 
              selectionColor={Colors['light'].primary} 
            />
            {vehicleType.toLowerCase() !== "cycle" && (
              <TextInput 
                placeholder="Vehicle Number" 
                placeholderTextColor="#000000"
                style={styles.input} 
                value={vehicleNumber} 
              onChangeText={setVehicleNumber} 
                selectionColor={Colors['light'].primary} 
              />
            )}
          </>
        )}
        <TextInput
          placeholder="Password"
          placeholderTextColor="#000000"
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={true}
          selectionColor={Colors['light'].primary}
        />
        {isSignup && (
          <TextInput 
            placeholder="Confirm Password" 
            placeholderTextColor="#000000"
            style={styles.input} 
            value={confirmPassword} 
            onChangeText={setConfirmPassword} 
            secureTextEntry={true}
            selectionColor={Colors['light'].primary} 
          />
        )}
        <TouchableOpacity 
          style={[styles.button, {width: "100%", backgroundColor: Colors['light'].primary}]} 
          onPress={isSignup ? handleEmailSignup : handleEmailLogin}
        >
          <CustomText style={{color: "#FFFFFF", fontWeight: "bold"}}>
            {isSignup ? "Sign Up" : "Log In"}
          </CustomText>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, {flexDirection: "row", justifyContent: "center", gap: 5}]} 
          onPress={() => setIsSignup(!isSignup)}
        >
          <CustomText>
            {isSignup ? "Already have an account?" : "Don't have an account?"}
          </CustomText>
          <CustomText style={{color: "#0909FF", fontWeight: "bold"}}>
            {isSignup ? "Log In" : "Sign Up"}
          </CustomText>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default RiderAuthScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    alignItems: 'center',
    justifyContent: 'center'
  },
  authContainer: {
    position: "absolute",
    width: "80%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000000",
    margin: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#000000",
    borderRadius: 5,
    padding: 10,
    margin: 10,
    height: 40,
    width: "100%",
    color: "black",
  },
  button: {
    borderRadius: 10,
    padding: 10,
    margin: 10,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
});
