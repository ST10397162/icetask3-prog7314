import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, TextInput, Button, ActivityIndicator, FlatList, Alert } from 'react-native';
import * as Location from 'expo-location';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { getAuth, GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { auth } from './firebase'; // your firebase.js

WebBrowser.maybeCompleteAuthSession(); // required for expo-auth-session

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  const API_KEY = "zpka_ffa671bdb6824efe98b6e00991628303_870fc4a2";


  // ----------------- Weather Functions -----------------
  const fetchWeatherByCity = async (cityName) => {
    if (!cityName) return;
    setLoading(true);
    setWeather(null);
    setForecast([]);

    try {
      const locationRes = await fetch(
        `https://dataservice.accuweather.com/locations/v1/cities/search?apikey=${API_KEY}&q=${cityName}`
      );
      const locationData = await locationRes.json();

      if (!locationData || locationData.length === 0) {
        setWeather("City not found.");
        setLoading(false);
        return;
      }

      const locationKey = locationData[0].Key;
      await fetchWeatherData(locationKey, locationData[0].LocalizedName);
    } catch (error) {
      setWeather("Error fetching weather.");
      console.error(error);
      setLoading(false);
    }
  };

  const fetchWeatherData = async (locationKey, cityName) => {
    try {
      const weatherRes = await fetch(
        `https://dataservice.accuweather.com/currentconditions/v1/${locationKey}?apikey=${API_KEY}`
      );
      const weatherData = await weatherRes.json();

      if (weatherData && weatherData[0]) {
        setWeather(`${cityName}: ${weatherData[0].WeatherText}, ${weatherData[0].Temperature.Metric.Value}°C`);
      } else {
        setWeather("Weather data not available.");
      }

      const forecastRes = await fetch(
        `https://dataservice.accuweather.com/forecasts/v1/daily/5day/${locationKey}?apikey=${API_KEY}&metric=true`
      );
      const forecastData = await forecastRes.json();

      if (forecastData && forecastData.DailyForecasts) {
        setForecast(forecastData.DailyForecasts);
      }
    } catch (error) {
      setWeather("Error fetching weather.");
      console.error(error);
    }
    setLoading(false);
  };

  const fetchWeatherByLocation = async () => {
    setLoading(true);
    setWeather(null);
    setForecast([]);

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "Location permission is required to get your current weather.");
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const locationRes = await fetch(
        `https://dataservice.accuweather.com/locations/v1/cities/geoposition/search?apikey=${API_KEY}&q=${latitude},${longitude}`
      );
      const locationData = await locationRes.json();

      await fetchWeatherData(locationData.Key, locationData.LocalizedName);
    } catch (error) {
      setWeather("Error fetching location weather.");
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌦️ Weather App</Text>

      {!userInfo ? (
        <Button
          disabled={!request}
          title="Login with Google"
          onPress={() => promptAsync()}
          color="#DB4437"
        />
      ) : (
        <Text style={{ color:'#fff', marginBottom:10 }}>Welcome, {userInfo.displayName}</Text>
      )}

      <TextInput
        style={styles.input}
        placeholder="Enter city..."
        value={city}
        onChangeText={setCity}
      />

      <Button title="Search" onPress={() => fetchWeatherByCity(city)} />
      <View style={{ height: 10 }} />
      <Button title="Use My Location" onPress={fetchWeatherByLocation} color="#FFAA00" />

      {loading && <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} />}

      {weather && (
        <View style={styles.weatherBox}>
          <Text style={styles.weatherText}>{weather}</Text>
        </View>
      )}

      {forecast.length > 0 && (
        <FlatList
          style={{ marginTop: 20, width: '100%' }}
          data={forecast}
          keyExtractor={(item) => item.Date}
          renderItem={({ item }) => (
            <View style={styles.forecastBox}>
              <Text style={styles.forecastDate}>{new Date(item.Date).toDateString()}</Text>
              <Text style={styles.forecastText}>
                {item.Day.IconPhrase}, {item.Temperature.Minimum.Value}°C - {item.Temperature.Maximum.Value}°C
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#87CEEB', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, color: '#fff' },
  input: { height: 40, borderColor: '#fff', borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, marginBottom: 10, width: '100%', backgroundColor: '#fff' },
  weatherBox: { marginTop: 20, padding: 15, backgroundColor: '#ffffffa0', borderRadius: 10 },
  weatherText: { fontSize: 18, fontWeight: '600' },
  forecastBox: { padding: 10, marginBottom: 10, backgroundColor: '#ffffffa0', borderRadius: 8 },
  forecastDate: { fontSize: 16, fontWeight: 'bold' },
  forecastText: { fontSize: 14 },
});
