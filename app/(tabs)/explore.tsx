import React, { useState } from 'react';
import { View, Text, FlatList, Dimensions, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './types';

const { width, height } = Dimensions.get('window');

// Liste des paragraphes
const paragraphs = [
  {
    id: '1',
    text: 'Notre application de chatbot offre une communication fluide et en temps réel avec un assistant intelligent. Profitez d’une expérience interactive et intuitive.',
  },
  {
    id: '2',
    text: 'Grâce à une interface conviviale et des interactions personnalisées, l’application améliore l’expérience utilisateur à travers des réponses instantanées.',
  },
  {
    id: '3',
    text: 'Avec notre système de chat intuitif, explorez des fonctionnalités avancées pour répondre efficacement à vos besoins quotidiens.',
  },
];

// Typage des props de navigation avec RootStackParamList
type NavigationProp = StackNavigationProp<RootStackParamList, 'FeaturesSlider'>;

const FeaturesSlider = () => {
  const navigation = useNavigation<NavigationProp>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [favoriteIndex, setFavoriteIndex] = useState<number | null>(null);

  const handleScroll = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const toggleFavorite = (index: number) => {
    setFavoriteIndex(index === favoriteIndex ? null : index);
  };

  return (
    <ImageBackground
      source={require('../../assets/images/bak.jpg')}
      style={styles.container}
     >
      <Text style={styles.headerTitle}>Try Now</Text>
      <FlatList
        data={paragraphs}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        renderItem={({ item, index }) => (
          <View style={styles.wrapper}>
            <View style={styles.card}>
              <TouchableOpacity style={styles.favoriteIcon} onPress={() => toggleFavorite(index)}>
                <FontAwesome
                  name={favoriteIndex === index ? 'star' : 'star-o'}
                  size={24}
                  color={favoriteIndex === index ? '#ffc107' : '#888'}
                />
              </TouchableOpacity>
              <Text style={styles.text}>{item.text}</Text>
            </View>
          </View>
        )}
      />
      <View style={styles.pagination}>
        {paragraphs.map((_, index) => (
          <View
            key={index}
            style={[styles.dot, currentIndex === index ? styles.activeDot : styles.inactiveDot]}
          />
        ))}
      </View>
      <TouchableOpacity
        style={styles.constantButton}
        onPress={() => navigation.navigate('ChatInterface')}>
        <Text style={styles.buttonText}>Start New Conversation</Text>
      </TouchableOpacity>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    resizeMode: 'cover',
  },
  headerTitle: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
    color: 'rgba(105, 84, 99, 0.9)',
  },
  
  wrapper: {
    width: width,
    alignItems: 'center',
    justifyContent: 'center',
    height: height,
  },
  card: {
    width: width * 0.8,
    height: 200,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    bottom:60,
  },
  favoriteIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: '#333',
    marginVertical: 10,
  },
  pagination: {
    position: 'absolute',
    bottom: 100,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#454141',
  },
  inactiveDot: {
    backgroundColor: '#f7f5f5',
    borderColor:'#454141',
  },
  constantButton: {
    position: 'absolute',
    bottom: 40,
    left: width * 0.1,
    width: width * 0.8,
    paddingVertical: 12,
    backgroundColor: '#454141',
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default FeaturesSlider;
