import React, { useState } from 'react';
import { Text, View, StyleSheet, TextInput, TouchableOpacity, ImageBackground, Alert, ActivityIndicator } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './types';
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from '../firebase'; // Importez auth depuis firebase.js
import { FirebaseError } from 'firebase/app';

type NvigationProp = StackNavigationProp<RootStackParamList, 'App'>;

const App = () => {
  const navigation = useNavigation<NvigationProp>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert("Erreur", "Adresse email invalide.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert("Succès", "Connexion réussie !");
      navigation.navigate("FeaturesSlider", undefined); // Rediriger vers l'écran principal
    } catch (error: unknown) {
      console.error("Erreur lors de la connexion :", error);
      if (error instanceof FirebaseError) {
        if (error.code === "auth/invalid-credential") {
          Alert.alert("Erreur", "Informations d'identification invalides.");
        } else if (error.code === "auth/user-not-found") {
          Alert.alert("Erreur", "Utilisateur non trouvé.");
        } else if (error.code === "auth/wrong-password") {
          Alert.alert("Erreur", "Mot de passe incorrect.");
        } else {
          Alert.alert("Erreur", `Erreur inconnue : ${error.message}`);
        }
      } else {
        Alert.alert("Erreur", "Une erreur inconnue est survenue.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/bak.jpg')} // Remplacez par le chemin correct
      style={styles.image}
      resizeMode="cover">
      <View style={styles.container}>
        <View style={styles.cardContainer}>
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="account-lock" size={30} color="#454141" />
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Entrez votre email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Entrez votre mot de passe"
                secureTextEntry={true}
                value={password}
                onChangeText={setPassword}
              />
            </View>
            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}>
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Log In</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.link}>Forgot password?</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    flex: 1,
    justifyContent: 'center',
  },
  cardContainer: {
    width: '90%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'absolute',
    top: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'hsla(320, 1.40%, 57.80%, 0.30)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderWidth: 5,
    borderColor: '#fff',
    zIndex: 1,
  },
  card: {
    width: '90%',
    height: 400,
    padding: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(250, 247, 247, 0.9)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    marginTop: 20,
    zIndex: 0,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: '#555',
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
  },
  button: {
    backgroundColor: '#454141',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 10,
    color: '#007BFF',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});

export default App;
