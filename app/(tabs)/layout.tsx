import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './types';
import axios from 'axios';
import { collection, addDoc } from 'firebase/firestore';
import { db} from '../firebase'; 
import { getAuth } from 'firebase/auth'; // Assurez-vous d'importer getAuth pour obtenir l'utilisateur connecté

// Type definition for navigation
type NavigationProp = StackNavigationProp<RootStackParamList, 'ChatInterface'>;

type Message= {
  text: string;
  sender: 'user' | 'bot';
  type?: 'file' | 'image';
};
const saveConversationToHistory = async (messages: Message[]) => {
  try {
    const auth = getAuth();
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    const conversationTitle = messages[0]?.text.substring(0, 30) + "...";
    const currentDate = new Date().toLocaleDateString();
    
    const conversationData = {
      userId: userId,
      title: conversationTitle,
      date: currentDate,
      content: JSON.stringify(messages),
    };

    await addDoc(collection(db, 'conversations'), conversationData);
    console.log('Conversation saved to history');
  } catch (error) {
    console.error('Error saving conversation to history:', error);
  }
};

const ChatInterface = ({ route }: { route: any }) => {
  const navigation = useNavigation<NavigationProp>();
  const { messages: initialMessages } = route.params || {};
  const [messages, setMessages] = useState<Message[]>(initialMessages || []);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const sendMessageToAPI = async (inputText: string) => {
    try {
      const API_KEY = "AIzaSyAmLZlUWN-WELQjiTjIFX0Fuo5XuyGIYPU"; // Replace with your actual API key
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
      
      const requestBody = {
        contents: [
          {
            parts: [
              { text: inputText }
            ]
          }
        ]
      };

      const headers = {
        'Content-Type': 'application/json',
      };

      const response = await axios.post(url, requestBody, { headers });

      const botResponse = response.data?.candidates[0].content.parts[0].text || 'Aucune réponse reçue.';
      return botResponse;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 'Erreur inconnue.';
      return errorMessage;
    }
  };

  const handleSendMessage = async () => {
    if (message.trim()) {
      const newMessages: Message[] = [...messages, { text: message, sender: 'user' }];
      setMessages(newMessages);
      setMessage('');
      setLoading(true);

      try {
        const botResponse = await sendMessageToAPI(message);
        setMessages([...newMessages, { text: botResponse, sender: 'bot' }]);
        flatListRef.current?.scrollToEnd({ animated: true });
      } catch {
        setMessages([...newMessages, { text: 'Erreur : Impossible d\'obtenir une réponse de l\'IA', sender: 'bot' }]);
      } finally {
        setLoading(false);
      }
    }
  };
  

  const handlePickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
    if (result.assets && result.assets.length > 0) {
      setMessages([...messages, { text: `Fichier : ${result.assets[0].name}`, sender: 'user', type: 'file' }]);
    }
  };

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert('Permission refusée pour accéder aux images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets) {
      setMessages([...messages, { text: `Image : ${result.assets[0].uri}`, sender: 'user', type: 'image' }]);
    }
  };
  const handleNewConversation = () => {
    setMessage('');
    setMessages([]);
  };

  // Fonction pour sauvegarder la conversation dans Firestore
  const saveConversation = async () => {
    try {
      const auth = getAuth();
      const userId = auth.currentUser?.uid;
      if (!userId) {
        console.log('Utilisateur non connecté.');
        return;
      }
      const firstMessage = messages[0]?.text || 'Conversation';
      const firstTwoWords = firstMessage.split(' ').slice(0, 3).join(' ');
      const date = new Date().toLocaleString();
      const title = `${firstTwoWords} - ${date}`;
      const content = messages.map((msg) => ({
        text: msg.text,  // Le texte du message
        sender: msg.sender,  // L'expéditeur (user ou bot)
      }));      
      const docRef = await addDoc(collection(db, "conversations"), {
        userId: userId,
        title: title,
        content: content,
        date: new Date().toISOString(),
      });
      console.log("Conversation enregistrée avec ID:", docRef.id);
    } catch (e) {
      console.error("Erreur d'enregistrement de conversation :", e);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('HistoryScreen')}>
          <MaterialCommunityIcons name="text-box-outline" size={30} color="#664D66" />
          <Text style={styles.iconText}></Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={handleNewConversation}>
          <MaterialCommunityIcons name="pencil-outline" size={30} color="#664D66" />
          <Text style={styles.iconText}></Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={saveConversation}>
          <MaterialCommunityIcons name="content-save-outline" size={30} color="#664D66" />
          <Text style={styles.iconText}></Text>
        </TouchableOpacity>
      </View>

      <View style={styles.messagesContainer}>
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={({ item }) => (
    <View style={[
      styles.messageBubble, 
      item.sender === 'user' ? styles.userMessage : styles.botMessage
    ]}>
      <Text style={styles.messageText}>{item.text}</Text>
    </View>
  )}
  keyExtractor={(_, index) => index.toString()}
/>

        {loading && <ActivityIndicator size="large" color="#007BFF" />}
      </View>

      <View style={styles.inputContainer}>
        <TouchableOpacity onPress={handlePickImage} style={styles.icon}>
          <MaterialCommunityIcons name="image-outline" size={25} color="#664D66" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handlePickFile} style={styles.icon}>
          <MaterialCommunityIcons name="file-outline" size={25} color="#664D66" />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Posez une question"
          value={message}
          onChangeText={setMessage}
        />
        <TouchableOpacity onPress={handleSendMessage} style={styles.sendButton}>
          <MaterialCommunityIcons name="send" size={20} color="#555" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  buttonsContainer: { flexDirection: 'row', justifyContent: 'space-around', padding: 20, position: 'absolute', top: 20, width: '100%' },
  iconButton: { alignItems: 'center' },
  iconText: { marginTop: 5, fontSize: 14, color: '#454141' },
  messagesContainer: { flex: 1, marginTop: 100, padding: 10, paddingBottom: 60 },
  messageBubble: { padding: 15, borderRadius: 20, marginVertical: 5, maxWidth: '80%' },
  userMessage: { backgroundColor: '#EBD6DC', alignSelf: 'flex-end' },
  botMessage: { backgroundColor: '#e6e6e6', alignSelf: 'flex-start' },
  messageText: { fontSize: 16, color: '#000' },
  inputContainer: {
    backgroundColor: '#f9f9f9', flexDirection: 'row', alignItems: 'center', borderColor: '#ddd',
    borderWidth: 1, borderRadius: 25, paddingHorizontal: 10, width: '90%', position: 'absolute', bottom: 20, alignSelf: 'center',
  },
  input: { flex: 1, height: 50, fontSize: 16, color: '#000', paddingLeft: 10, backgroundColor: '#fff', borderRadius: 20 },
  sendButton: { marginLeft: 10 },
  icon: { marginRight: 5, bottom: -5 },
});

export default ChatInterface;