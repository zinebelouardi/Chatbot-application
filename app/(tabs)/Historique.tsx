import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Share,
  Modal,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { db } from '../firebase';
import { getAuth } from 'firebase/auth';
import {
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { RootStackParamList } from './types';
import { doc, deleteDoc } from "firebase/firestore";

type Conversation = {
  id: string;
  title: string;
  date: string;
  content: string;
};

const CustomAlert = ({
  visible,
  onClose,
  onShare,
  onDelete,
}: {
  visible: boolean;
  onClose: () => void;
  onShare: () => void;
  onDelete: () => void;
}) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <Text style={styles.modalTitle}>Options</Text>
        <TouchableOpacity style={styles.modalButton} onPress={onClose}>
          <Text style={styles.modalButtonText}>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.modalButton} onPress={onShare}>
          <Text style={styles.modalButtonText}>Partager</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.modalButton} onPress={onDelete}>
          <Text style={[styles.modalButtonText, { color: 'red' }]}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

type NavigationProp = StackNavigationProp<RootStackParamList, 'HistoryScreen'>;

const HistoryScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  const [history, setHistory] = useState<Conversation[]>([]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Conversation | null>(null);

  const handleOpenModal = (item: Conversation) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const handleShare = async () => {
    setModalVisible(false);
    if (selectedItem) {
      try {
        await Share.share({
          message: selectedItem.content,
        });
      } catch (error) {
        console.error('Erreur lors du partage :', error);
      }
    }
  };

  
const handleDelete = async () => {
  if (selectedItem) {
    try {
      // Delete the selected item from the Firestore database
      const docRef = doc(db, "conversations", selectedItem.id); // Replace "conversations" with your collection name
      await deleteDoc(docRef);

      // Update the local state by removing the deleted item
      setHistory(history.filter((item) => item.id !== selectedItem.id));

      console.log(`Document with ID ${selectedItem.id} deleted successfully.`);
    } catch (error) {
      console.error("Error deleting document: ", error);
    }
  }
  setModalVisible(false); // Close the modal after deletion
};

  const loadHistory = async () => {
    try {
      const auth = getAuth();
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      const q = query(
        collection(db, 'conversations'),
        where('userId', '==', userId)
      );
      const querySnapshot = await getDocs(q);

      // Vérifiez si des données sont récupérées
      if (querySnapshot.empty) {
        console.log('Aucune conversation trouvée.');
        return;
      }

      const loadedHistory: Conversation[] = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Conversation[];

      setHistory(loadedHistory);
    } catch (error) {
      console.error("Erreur lors du chargement de l'historique :", error);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const renderItem = ({ item }: { item: Conversation }) => (
    <View style={styles.historyItemContainer}>
      <View style={styles.historyItemHeader}>
        <TouchableOpacity
          style={styles.historyItem}
          onPress={() =>
            navigation.navigate('ChatInterface', { messages: item.content } as any)
          }
        >
          <Text style={styles.historyTitle}>{item.title}</Text>
          <Text style={styles.historyDate}>{item.date}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.moreButton} onPress={() => handleOpenModal(item)}>
          <MaterialIcons name="more-vert" size={24} color="#000" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Historique des Conversations</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.navigate('App');
          }
        }}
      >
        <Text style={styles.backButtonText}>Retour</Text>
      </TouchableOpacity>
      <CustomAlert
        visible={isModalVisible}
        onClose={() => setModalVisible(false)}
        onShare={handleShare}
        onDelete={handleDelete}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  historyItemContainer: {
    marginBottom: 12,
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    padding: 15,
    borderRadius: 8,
  },
  historyItem: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  historyDate: {
    fontSize: 14,
    color: '#666',
  },
  moreButton: {
    borderRadius: 10,
    padding: 5,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
  },
  backButton: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#444',
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '70%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  modalButton: {
    width: '100%',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    color: '#000',
  },
});

export default HistoryScreen;
