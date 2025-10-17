// App.js - Versión completa
import React, { useState } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import CameraScreen from './components/CameraScreen';
import GalleryScreen from './components/GalleryScreen';
import PhotoPreviewScreenSimple from './components/PhotoPreviewScreenSimple';
import PhotoEditScreen from './components/PhotoEditScreen';
import AlbumsScreen from './components/AlbumsScreen';

const STORAGE_KEY = '@gallery_photos';
const ALBUMS_KEY = '@gallery_albums';

export default function App() {
  const [activeTab, setActiveTab] = useState('gallery');
  // photos: array of objects { id, uri, album, tags, favorite, createdAt }
  const [photos, setPhotos] = useState([]);
  const [albums, setAlbums] = useState([]); // array of album name strings
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [editVisible, setEditVisible] = useState(false);
  const [editPhotoId, setEditPhotoId] = useState(null);

  // Cargar fotos al iniciar
  React.useEffect(() => {
    loadPhotos();
    loadAlbums();
  }, []);

  const loadPhotos = async () => {
    try {
      const storedPhotos = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedPhotos) {
        const parsed = JSON.parse(storedPhotos);
        // If previous versions stored only URIs (strings), normalize to objects
        const normalized = parsed.map(p => {
          if (typeof p === 'string') {
            return {
              id: `${Date.now()}-${Math.round(Math.random()*10000)}`,
              uri: p,
              album: 'Default',
              tags: [],
              favorite: false,
              createdAt: Date.now(),
            };
          }
          return p;
        });
        setPhotos(normalized);
      }
    } catch (error) {
      console.error('Error loading photos:', error);
    }
  };

  const savePhotos = async (newPhotos) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newPhotos));
      setPhotos(newPhotos);
    } catch (error) {
      console.error('Error saving photos:', error);
      Alert.alert('Error', 'No se pudieron guardar las fotos');
    }
  };

  const loadAlbums = async () => {
    try {
      const stored = await AsyncStorage.getItem(ALBUMS_KEY);
      if (stored) setAlbums(JSON.parse(stored));
    } catch (err) {
      console.error('Error loading albums', err);
    }
  };

  const saveAlbums = async (newAlbums) => {
    try {
      await AsyncStorage.setItem(ALBUMS_KEY, JSON.stringify(newAlbums));
      setAlbums(newAlbums);
    } catch (err) {
      console.error('Error saving albums', err);
      Alert.alert('Error', 'No se pudieron guardar los álbumes');
    }
  };

  const createAlbum = (name) => {
    if (!name) return;
    const updated = [...albums, name];
    saveAlbums(updated);
    return name;
  };

  const renameAlbum = (oldName, newName) => {
    const updated = albums.map(a => a === oldName ? newName : a);
    const photosUpdated = photos.map(p => p.album === oldName ? { ...p, album: newName } : p);
    saveAlbums(updated);
    savePhotos(photosUpdated);
  };

  const deleteAlbum = (name) => {
    const updated = albums.filter(a => a !== name);
    const photosUpdated = photos.map(p => p.album === name ? { ...p, album: 'Default' } : p);
    saveAlbums(updated);
    savePhotos(photosUpdated);
  };

  const handlePhotoTaken = (photo) => {
    // Accept either a uri string or a photo object
    const newPhoto = typeof photo === 'string' ? {
      id: `${Date.now()}-${Math.round(Math.random()*10000)}`,
      uri: photo,
      album: 'Camera',
      tags: [],
      favorite: false,
      createdAt: Date.now(),
    } : {
      id: photo.id || `${Date.now()}-${Math.round(Math.random()*10000)}`,
      uri: photo.uri,
      album: photo.album || 'Camera',
      tags: photo.tags || [],
      favorite: photo.favorite || false,
      createdAt: photo.createdAt || Date.now(),
    };

    savePhotos([...photos, newPhoto]);
    setActiveTab('gallery'); // Cambiar a galería después de tomar foto
  };

  const handlePhotoPress = (index) => {
    setPreviewIndex(index);
    setPreviewVisible(true);
  };

  const handleClosePreview = () => {
    setPreviewVisible(false);
  };

  const handleDeletePhoto = (index) => {
    const updatedPhotos = photos.filter((_, i) => i !== index);
    savePhotos(updatedPhotos);
  };

  const handleEditPhoto = (photoId) => {
    setEditPhotoId(photoId);
    setEditVisible(true);
  };

  const handleCloseEdit = () => {
    setEditVisible(false);
    setEditPhotoId(null);
  };

  const handleSaveEditedPhoto = (data) => {
    // data can be a string (uri) or an object { uri, album, tags }
    const updatedPhotos = photos.map(photo => {
      if (photo.id !== editPhotoId) return photo;
      if (typeof data === 'string') return { ...photo, uri: data };
      return {
        ...photo,
        uri: data.uri || photo.uri,
        album: data.album || photo.album,
        tags: data.tags || photo.tags,
      };
    });
    savePhotos(updatedPhotos);
    setEditVisible(false);
    setEditPhotoId(null);
    Alert.alert('Éxito', 'Foto editada y guardada');
  };

  const toggleFavoriteById = (photoId) => {
    const updated = photos.map(p => p.id === photoId ? { ...p, favorite: !p.favorite } : p);
    savePhotos(updated);
  };

  const TabButton = ({ icon, title, isActive, onPress }) => (
    <TouchableOpacity 
      style={styles.tab}
      onPress={onPress}
    >
      <Ionicons 
        name={icon} 
        size={24} 
        color={isActive ? '#007AFF' : '#666'} 
      />
      <Text style={[
        styles.tabText, 
        isActive && styles.activeTabText
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Contenido principal */}
      <View style={styles.content}>
        {activeTab === 'gallery' && (
          <GalleryScreen 
            photos={photos} 
            onPhotosUpdate={savePhotos}
            onPhotoPress={handlePhotoPress}
            onToggleFavorite={toggleFavoriteById}
            albums={albums}
          />
        )}
        {activeTab === 'camera' && (
          <CameraScreen onPhotoTaken={handlePhotoTaken} />
        )}
        {activeTab === 'albums' && (
          <AlbumsScreen
            albums={albums}
            onCreate={(name) => createAlbum(name)}
            onRename={(id, name) => renameAlbum(id, name)}
            onDelete={(id) => deleteAlbum(id)}
          />
        )}
      </View>

      {/* Vista previa de fotos */}
      {previewVisible && (
        <PhotoPreviewScreenSimple
          photos={photos}
          initialIndex={previewIndex}
          onClose={handleClosePreview}
          onDelete={handleDeletePhoto}
          onEdit={handleEditPhoto}
          onToggleFavorite={toggleFavoriteById}
        />
      )}

      {/* Editor de fotos */}
      {editVisible && editPhotoId && (
        <PhotoEditScreen
          photoUri={(photos.find(p => p.id === editPhotoId) || {}).uri}
          onSave={handleSaveEditedPhoto}
          albums={albums}
          onCreateAlbum={createAlbum}
          onCancel={handleCloseEdit}
        />
      )}
      
      {/* Barra de navegación */}
      <View style={styles.tabBar}>
        <TabButton
          icon="images"
          title="Galería"
          isActive={activeTab === 'gallery'}
          onPress={() => setActiveTab('gallery')}
        />
        <TabButton
          icon="albums"
          title="Álbumes"
          isActive={activeTab === 'albums'}
          onPress={() => setActiveTab('albums')}
        />
        <TabButton
          icon="camera"
          title="Cámara"
          isActive={activeTab === 'camera'}
          onPress={() => setActiveTab('camera')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1 },
  tabBar: { 
    flexDirection: 'row', 
    backgroundColor: 'white',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  tab: { 
    flex: 1, 
    alignItems: 'center',
    paddingVertical: 4,
  },
  tabText: { 
    fontSize: 12, 
    marginTop: 4, 
    color: '#666',
    fontWeight: '500'
  },
  activeTabText: { 
    color: '#007AFF', 
    fontWeight: 'bold' 
  }
});
