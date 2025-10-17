import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

export default function CameraScreen({ onPhotoTaken }) {
  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permiso denegado', 'Necesitamos permiso para usar la cámara');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const photo = {
          id: `${Date.now()}-${Math.round(Math.random() * 10000)}`,
          uri: asset.uri,
          album: 'Camera',
          tags: [],
          favorite: false,
          createdAt: Date.now(),
        };
        onPhotoTaken(photo);
      }
    } catch (error) {
      console.error('Camera error', error);
      Alert.alert('Error', 'No se pudo tomar la foto');
    }
  };

  const pickFromLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const photo = {
          id: `${Date.now()}-${Math.round(Math.random() * 10000)}`,
          uri: asset.uri,
          album: 'Imported',
          tags: [],
          favorite: false,
          createdAt: Date.now(),
        };
        onPhotoTaken(photo);
      }
    } catch (error) {
      console.error('Library pick error', error);
      Alert.alert('Error', 'No se pudo seleccionar la foto');
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.galleryButton} onPress={pickFromLibrary}>
        <Ionicons name="images-outline" size={22} color="#007AFF" />
        <Text style={styles.galleryText}>Galería</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Cámara</Text>

      <TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
        <Ionicons name="camera-outline" size={24} color="white" />
        <Text style={styles.captureText}>Tomar Foto</Text>
      </TouchableOpacity>

      {/* Barra inferior blanca sin íconos */}
      <View style={styles.bottomBar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    position: 'absolute',
    top: 90,
    fontSize: 26,
    fontWeight: '700',
    color: '#222',
  },
  galleryButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  galleryText: {
    marginLeft: 5,
    color: '#007AFF',
    fontWeight: '600',
  },
  captureButton: {
    position: 'absolute',
    bottom: 120,
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 35,
    borderRadius: 50,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
  },
  captureText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 70,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
  },
});
