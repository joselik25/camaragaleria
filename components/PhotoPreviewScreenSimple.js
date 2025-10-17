import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  StatusBar,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function PhotoPreviewScreenSimple({ 
  photos, 
  initialIndex, 
  onClose, 
  onDelete,
  onEdit,
  onToggleFavorite,
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const currentPhoto = photos[currentIndex];

  // Función para navegar entre fotos
  const navigateToPhoto = (direction) => {
    if (direction === 'prev' && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setScale(1); // Reset scale
    } else if (direction === 'next' && currentIndex < photos.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setScale(1); // Reset scale
    }
  };

  // Función para eliminar foto actual
  const handleDelete = () => {
    Alert.alert(
      'Eliminar foto',
      '¿Estás seguro de que quieres eliminar esta foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            onDelete(currentIndex);
            if (photos.length === 1) {
              onClose();
            } else if (currentIndex >= photos.length - 1) {
              setCurrentIndex(currentIndex - 1);
            }
          },
        },
      ]
    );
  };

  // Función para hacer zoom
  const handleZoom = () => {
    if (scale === 1) {
      setScale(2);
      setScrollEnabled(false);
    } else {
      setScale(1);
      setScrollEnabled(true);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* Header con controles */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={24} color="white" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>
          {currentIndex + 1} de {photos.length}
        </Text>
        
        <View style={styles.headerRightButtons}>
          <TouchableOpacity 
            style={styles.headerButton} 
            onPress={() => onEdit(currentPhoto.id)}
          >
            <Ionicons name="create" size={24} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.headerButton} onPress={handleDelete}>
            <Ionicons name="trash" size={24} color="white" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.headerButton, { marginLeft: 8 }]} onPress={() => onToggleFavorite && onToggleFavorite(currentPhoto.id)}>
            <Ionicons name={currentPhoto.favorite ? 'heart' : 'heart-outline'} size={20} color={currentPhoto.favorite ? '#FF2D55' : 'white'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Contenedor principal de la imagen */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        maximumZoomScale={3}
        minimumZoomScale={1}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        scrollEnabled={scrollEnabled}
        centerContent={true}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: currentPhoto.uri }}
            style={[
              styles.image,
              { transform: [{ scale }] }
            ]}
            resizeMode="contain"
          />
        </View>
      </ScrollView>

      {/* Controles de navegación */}
      {photos.length > 1 && (
        <View style={styles.navigationControls}>
          <TouchableOpacity
            style={[
              styles.navButton,
              currentIndex === 0 && styles.navButtonDisabled
            ]}
            onPress={() => navigateToPhoto('prev')}
            disabled={currentIndex === 0}
          >
            <Ionicons 
              name="chevron-back" 
              size={24} 
              color={currentIndex === 0 ? '#666' : 'white'} 
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.navButton,
              currentIndex === photos.length - 1 && styles.navButtonDisabled
            ]}
            onPress={() => navigateToPhoto('next')}
            disabled={currentIndex === photos.length - 1}
          >
            <Ionicons 
              name="chevron-forward" 
              size={24} 
              color={currentIndex === photos.length - 1 ? '#666' : 'white'} 
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Botón de zoom */}
      <TouchableOpacity style={styles.zoomButton} onPress={handleZoom}>
        <Ionicons 
          name={scale === 1 ? "search" : "search"} 
          size={24} 
          color="white" 
        />
      </TouchableOpacity>

      {/* Indicadores de fotos */}
      {photos.length > 1 && (
        <View style={styles.indicators}>
          {photos.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === currentIndex && styles.indicatorActive
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  headerButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  headerTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  headerRightButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: screenWidth,
    height: screenHeight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: screenWidth,
    height: screenHeight * 0.8,
  },
  navigationControls: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  navButton: {
    padding: 15,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
  },
  navButtonDisabled: {
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  zoomButton: {
    position: 'absolute',
    bottom: 150,
    right: 20,
    padding: 15,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
  },
  indicators: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 4,
  },
  indicatorActive: {
    backgroundColor: 'white',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
