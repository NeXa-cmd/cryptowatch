
import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, FlatList, TouchableOpacity,
  ActivityIndicator, SafeAreaView, Alert, TextInput
} from 'react-native';
// Import des modules externes (Module 4 & 5)
import axios from 'axios'; //
import AsyncStorage from '@react-native-async-storage/async-storage'; // [cite: 233]
// Clé pour le stockage local
const FAVORITES_KEY = '@my_favorites_ids';
export default function App() {
  // --- ÉTATS (STATE) ---
  const [users, setUsers] = useState([]); // Données API
  const [favorites, setFavorites] = useState([]); // Liste des ID favoris
  const [isLoading, setIsLoading] = useState(true); // Indicateur de chargement [cite: 207]
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false); // Filtrage favoris
  const [newUserName, setNewUserName] = useState(''); // Nom du nouvel utilisateur
  // --- CYCLE DE VIE (EFFECTS) ---
  useEffect(() => {
    loadData();
  }, []); // [] = S'exécute une seule fois au montage
  // --- LOGIQUE MÉTIER ---
  // 1. Fonction pour charger les données (API + Storage)
  const loadData = async () => {
    setIsLoading(true);
    try {
      // A. Appel API avec Axios (Module 4) [cite: 192]
      const response = await axios.get('https://jsonplaceholder.typicode.com/users');
      setUsers(response.data);
      // B. Chargement des favoris locaux (Module 5) [cite: 256]
      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs)); // Conversion JSON -> Tableau
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de charger les données");
      console.error(error);
    } finally {
      setIsLoading(false); // Arrêt du chargement quoi qu'il arrive
    }
  };

  // 2. Gestion des Favoris (Ajout/Retrait + Persistance)
  const toggleFavorite = async (userId) => {
    try {
      let newFavorites;
      if (favorites.includes(userId)) {
        // Si déjà favori, on le retire
        newFavorites = favorites.filter(id => id !== userId);
      } else {
        // Sinon, on l'ajoute
        newFavorites = [...favorites, userId];
      }
      // Mise à jour du State (Interface réactive)
      setFavorites(newFavorites);
      // Mise à jour du Storage (Persistance) [cite: 250]
      // JSON.stringify est obligatoire car AsyncStorage ne stocke que des Strings
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error("Erreur de sauvegarde", error);
    }
  };

  // 3. Effacer tout
  const clearAll = async () => {
    try {
      await AsyncStorage.removeItem(FAVORITES_KEY);
      setFavorites([]);
      Alert.alert("Succès", "Tous les favoris ont été effacés");
    } catch (error) {
      console.error("Erreur d'effacement", error);
    }
  };

  // 4. Ajouter un utilisateur (POST)
  const addUser = async () => {
    if (!newUserName.trim()) {
      Alert.alert("Erreur", "Veuillez entrer un nom");
      return;
    }
    try {
      const response = await axios.post('https://jsonplaceholder.typicode.com/users', {
        name: newUserName,
        email: `${newUserName.toLowerCase().replace(' ', '.')}@example.com`
      });
      // Générer un ID unique côté client pour éviter les doublons
      const uniqueId = Date.now();
      const newUser = {
        ...response.data,
        id: uniqueId
      };
      // Ajouter le nouvel utilisateur à la liste
      setUsers([newUser, ...users]);
      setNewUserName('');
      Alert.alert("Succès", `Utilisateur ajouté avec l'ID: ${uniqueId}`);
    } catch (error) {
      Alert.alert("Erreur", "Impossible d'ajouter l'utilisateur");
      console.error(error);
    }
  };
  // --- RENDU GRAPHIQUE (RENDER) ---
  // Composant pour un item de la liste
  const renderItem = ({ item }) => {
    const isFav = favorites.includes(item.id);
    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>
        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[styles.favButton, isFav ? styles.favActive : styles.favInactive]}
        >
          <Text style={styles.favText}>{isFav ? "★" : "☆"}</Text>
        </TouchableOpacity>
      </View>
    );

  };

  // Données filtrées
  const displayedUsers = showOnlyFavorites 
    ? users.filter(user => favorites.includes(user.id))
    : users;

  // Affichage principal
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mon Répertoire API</Text>
      
      {/* Formulaire d'ajout */}
      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nom du nouvel utilisateur"
          value={newUserName}
          onChangeText={setNewUserName}
        />
        <TouchableOpacity style={styles.addButton} onPress={addUser}>
          <Text style={styles.buttonText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      {/* Boutons de contrôle */}
      <View style={styles.controlButtons}>
        <TouchableOpacity 
          style={[styles.filterButton, showOnlyFavorites && styles.filterActive]} 
          onPress={() => setShowOnlyFavorites(!showOnlyFavorites)}
        >
          <Text style={styles.buttonText}>
            {showOnlyFavorites ? '✓ Favoris uniquement' : 'Tous les utilisateurs'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.clearButton} onPress={clearAll}>
          <Text style={styles.buttonText}>Effacer tout</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        // Affichage du spinner pendant le chargement [cite: 218]
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Chargement des contacts...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aucun utilisateur à afficher</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}
// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 40 },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 16 },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2, // Ombre Android
    shadowColor: '#000', // Ombre iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  name: { fontSize: 16, fontWeight: 'bold', color: '#333' },

  email: { fontSize: 14, color: '#666', marginTop: 4 },
  favButton: { padding: 10, borderRadius: 20 },
  favActive: { backgroundColor: '#fff3cd' }, // Jaune clair
  favInactive: { backgroundColor: '#f0f0f0' }, // Gris clair
  favText: { fontSize: 24, color: '#f1c40f' },
  formContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
  },
  controlButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterActive: {
    backgroundColor: '#1976D2',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#f44336',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
});