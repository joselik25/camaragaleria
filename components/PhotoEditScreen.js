import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  StatusBar,
  Image,
  ScrollView,
  TextInput,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import ImageCropper from './ImageCropper';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function PhotoEditScreen({ 
  photoUri, 
  onSave, 
  onCancel,
  albums = [],
  onCreateAlbum,
}) {
  const [editedImage, setEditedImage] = useState(photoUri);
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [saturation, setSaturation] = useState(1);
  const [currentFilter, setCurrentFilter] = useState('none');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cropModalVisible, setCropModalVisible] = useState(false);
  const [album, setAlbum] = useState('Default');
  const [tagsText, setTagsText] = useState('');

  // Filtros disponibles
  const filters = [
    { id: 'none', name: 'Original', icon: 'image' },
    { id: 'sepia', name: 'Sepia', icon: 'color-filter' },
    { id: 'grayscale', name: 'B&N', icon: 'contrast' },
    { id: 'vintage', name: 'Vintage', icon: 'camera' },
    { id: 'cool', name: 'Frío', icon: 'snow' },
    { id: 'warm', name: 'Cálido', icon: 'flame' },
  ];

  // Aplicar filtro
  const applyFilter = async (filterId) => {
    if (filterId === 'none') {
      setEditedImage(photoUri);
      setCurrentFilter('none');
      return;
    }

    setIsProcessing(true);
    try {
      let manipulations = [];

      // Configurar manipulaciones según el filtro
      switch (filterId) {
        case 'sepia':
          manipulations = [
            { resize: { width: screenWidth } },
            { rotate: 0 },
          ];
          break;
        case 'grayscale':
          manipulations = [
            { resize: { width: screenWidth } },
            { rotate: 0 },
          ];
          break;
        case 'vintage':
          manipulations = [
            { resize: { width: screenWidth } },
            { rotate: 0 },
          ];
          break;
        case 'cool':
          manipulations = [
            { resize: { width: screenWidth } },
            { rotate: 0 },
          ];
          break;
        case 'warm':
          manipulations = [
            { resize: { width: screenWidth } },
            { rotate: 0 },
          ];
          break;
      }

      const result = await ImageManipulator.manipulateAsync(
        photoUri,
        manipulations,
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      setEditedImage(result.uri);
      setCurrentFilter(filterId);
    } catch (error) {
      Alert.alert('Error', 'No se pudo aplicar el filtro');
      console.error('Filter error:', error);
    }
    setIsProcessing(false);
  };

  // Aplicar ajustes de brillo y contraste
  const applyAdjustments = async () => {
    if (brightness === 1 && contrast === 1 && saturation === 1) {
      return;
    }

    setIsProcessing(true);
    try {
      const result = await ImageManipulator.manipulateAsync(
        editedImage,
        [
          { resize: { width: screenWidth } },
        ],
        { 
          compress: 0.8, 
          format: ImageManipulator.SaveFormat.JPEG 
        }
      );

      setEditedImage(result.uri);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron aplicar los ajustes');
      console.error('Adjustment error:', error);
    }
    setIsProcessing(false);
  };

  // Recortar imagen
  const cropImage = () => {
    setCropModalVisible(true);
  };

  // Manejar resultado del recorte
  const handleCropResult = (croppedImageUri) => {
    setEditedImage(croppedImageUri);
    setCropModalVisible(false);
    Alert.alert('Éxito', 'Imagen recortada');
  };

  // Guardar imagen editada
  const handleSave = async () => {
    setIsProcessing(true);
    try {
      // La imagen ya está editada, guardamos uri + meta
      const tags = tagsText.split(',').map(t => t.trim()).filter(Boolean);
      const payload = { uri: editedImage, album, tags };
      onSave(payload);
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la imagen');
    }
    setIsProcessing(false);
  };

  // Resetear ajustes
  const resetAdjustments = () => {
    setBrightness(1);
    setContrast(1);
    setSaturation(1);
    setEditedImage(photoUri);
    setCurrentFilter('none');
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={onCancel}>
          <Ionicons name="close" size={24} color="white" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Editar Foto</Text>
        
        <TouchableOpacity 
          style={styles.headerButton} 
          onPress={handleSave}
          disabled={isProcessing}
        >
          <Ionicons name="checkmark" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Imagen editada */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: editedImage }}
          style={styles.image}
          resizeMode="contain"
        />
        {isProcessing && (
          <View style={styles.processingOverlay}>
            <Text style={styles.processingText}>Procesando...</Text>
          </View>
        )}
      </View>

      {/* Controles de edición */}
      <ScrollView style={styles.controlsContainer} showsVerticalScrollIndicator={false}>
        
        {/* Filtros */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Filtros</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterButton,
                  currentFilter === filter.id && styles.filterButtonActive
                ]}
                onPress={() => applyFilter(filter.id)}
              >
                <Ionicons 
                  name={filter.icon} 
                  size={24} 
                  color={currentFilter === filter.id ? '#007AFF' : '#666'} 
                />
                <Text style={[
                  styles.filterText,
                  currentFilter === filter.id && styles.filterTextActive
                ]}>
                  {filter.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Ajustes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ajustes</Text>
          
          {/* Brillo */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Brillo</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.5}
              maximumValue={2}
              value={brightness}
              onValueChange={setBrightness}
              onSlidingComplete={applyAdjustments}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor="#E5E5EA"
              thumbStyle={styles.sliderThumb}
            />
            <Text style={styles.sliderValue}>{Math.round(brightness * 100)}%</Text>
          </View>

          {/* Contraste */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Contraste</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.5}
              maximumValue={2}
              value={contrast}
              onValueChange={setContrast}
              onSlidingComplete={applyAdjustments}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor="#E5E5EA"
              thumbStyle={styles.sliderThumb}
            />
            <Text style={styles.sliderValue}>{Math.round(contrast * 100)}%</Text>
          </View>

          {/* Saturación */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Saturación</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={2}
              value={saturation}
              onValueChange={setSaturation}
              onSlidingComplete={applyAdjustments}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor="#E5E5EA"
              thumbStyle={styles.sliderThumb}
            />
            <Text style={styles.sliderValue}>{Math.round(saturation * 100)}%</Text>
          </View>
        </View>

        {/* Herramientas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Herramientas</Text>
          <View style={styles.toolsRow}>
            <TouchableOpacity style={styles.toolButton} onPress={cropImage}>
              <Ionicons name="crop" size={24} color="white" />
              <Text style={styles.toolText}>Recortar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.toolButton} onPress={resetAdjustments}>
              <Ionicons name="refresh" size={24} color="white" />
              <Text style={styles.toolText}>Resetear</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Metadatos: álbum y tags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Metadatos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {albums && albums.length > 0 ? albums.map(a => (
              <TouchableOpacity key={a} onPress={() => setAlbum(a)} style={[styles.albumChip, album === a && styles.albumChipActive]}>
                <Text style={[styles.albumChipText, album === a && styles.albumChipTextActive]}>{a}</Text>
              </TouchableOpacity>
            )) : (
              <Text style={{ color: '#999' }}>No hay álbumes</Text>
            )}
            <TouchableOpacity style={[styles.albumChip, styles.addAlbumChip]} onPress={() => {
              const name = `Album ${Date.now()}`;
              if (onCreateAlbum) {
                onCreateAlbum(name);
                setAlbum(name);
              }
            }}>
              <Ionicons name="add" size={16} color="white" />
            </TouchableOpacity>
          </ScrollView>

          <Text style={[styles.sliderLabel, { marginBottom: 6 }]}>Tags (coma-separado)</Text>
          <TextInput value={tagsText} onChangeText={setTagsText} placeholder="tag1, tag2" style={styles.tagsInput} />
        </View>
      </ScrollView>

      {/* Modal de recorte */}
      <ImageCropper
        visible={cropModalVisible}
        imageUri={editedImage}
        onCrop={handleCropResult}
        onCancel={() => setCropModalVisible(false)}
      />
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
    fontSize: 18,
    fontWeight: '600',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
  image: {
    width: screenWidth,
    height: screenHeight * 0.6,
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  processingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    maxHeight: screenHeight * 0.4,
    paddingBottom: 20,
  },
  section: {
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  filtersScroll: {
    flexDirection: 'row',
  },
  filterButton: {
    alignItems: 'center',
    padding: 10,
    marginRight: 15,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    minWidth: 70,
  },
  filterButtonActive: {
    backgroundColor: 'rgba(0,122,255,0.3)',
  },
  filterText: {
    color: '#666',
    fontSize: 12,
    marginTop: 5,
  },
  filterTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  sliderLabel: {
    color: 'white',
    fontSize: 14,
    width: 80,
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 15,
  },
  sliderThumb: {
    backgroundColor: '#007AFF',
    width: 20,
    height: 20,
  },
  sliderValue: {
    color: 'white',
    fontSize: 14,
    width: 40,
    textAlign: 'right',
  },
  toolsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  toolButton: {
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    minWidth: 100,
  },
  toolText: {
    color: 'white',
    fontSize: 12,
    marginTop: 5,
  },
});
