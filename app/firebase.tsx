import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, getDocs } from 'firebase/firestore'; // Version complète de Firestore

// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCS7YhIEMyrP9tSrLnDh6Wx_-vq7ODKcBg",
  authDomain: "my-firebase-d14ae.firebaseapp.com",
  databaseURL: "https://my-firebase-d14ae-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "my-firebase-d14ae",
  storageBucket: "my-firebase-d14ae.appspot.com",
  messagingSenderId: "116969452380",
  appId: "1:116969452380:web:26791d57d36995709dc799",
  measurementId: "G-JRQTP3EVY0",
};

// Initialisation Firebase
const app = initializeApp(firebaseConfig);

// Services Firebase
const auth = getAuth(app);
const db = getFirestore(app);

// Fonction pour récupérer les données
export async function getLogin() {
  try {
    const loginCollection = collection(db, 'login'); // Assurez-vous que la collection "login" existe dans Firestore.
    const snapshot = await getDocs(loginCollection);
    
    if (snapshot.empty) {
      console.log('Aucun document trouvé dans la collection login.');
      return [];
    }

    const loginData = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    console.log('Données de connexion récupérées:', loginData);
    return loginData;
  } catch (error) {
    console.error('Erreur lors de la récupération des données:', error);
    throw error;
  }
}

// Export des modules
export { auth, db };
export default firebaseConfig;
