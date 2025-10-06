import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from './firebase'; // your firebase.js

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen({ navigation }) {
  const [userInfo, setUserInfo] = useState(null);

  // Use **only expoClientId** for Expo Go
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    expoClientId: "815363616791-1vcm9vl8iem82amc1sji0cnmchtpa7n6.apps.googleusercontent.com", // Web client ID
    redirectUri: "https://auth.expo.io/Brayden_Pillay/WeatherApp", // must match your console
    scopes: ["profile", "email"],
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);

      signInWithCredential(auth, credential)
        .then((userCredential) => {
          const user = userCredential.user;
          setUserInfo(user);
          Alert.alert("Login Successful", `Welcome ${user.displayName}`);
          navigation.replace("Weather");
        })
        .catch((error) => {
          console.error("Firebase login error:", error);
          Alert.alert("Login Failed", error.message);
        });
    }
  }, [response]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌦️ Welcome to WeatherApp</Text>
      {!userInfo && (
        <Button
          disabled={!request}
          title="Login with Google"
          onPress={() => promptAsync()}
          color="#DB4437"
        />
      )}
      {userInfo && (
        <Text style={styles.welcomeText}>Logged in as {userInfo.displayName}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#87CEEB" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#fff", textAlign: 'center' },
  welcomeText: { fontSize: 18, color: "#fff", marginTop: 20, textAlign: 'center' },
});
