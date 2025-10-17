import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function ImageCropper({ 
  visible, 
  imageUri, 
  onCrop, 
  onCancel 
}) {
  const [cropSize, setCropSize] = useState('square');
  const [cropRatios] = useState([
    { id: 'square', name: 'Cuadrado', ratio: 1 },
    { id: 'landscape', name: 'Horizontal', ratio: 16/9 },
    { id: 'portrait', name: 'Vertical', ratio: 3/4 },
    { id: 'original', name: 'Original', ratio: 0 },
  ]);

  const handleCrop = async () => {
    try {
      let manipulations = [];

      // Configurar el recorte según el ratio seleccionado
      const selectedRatio = cropRatios.find(r => r.id === cropSize);
      
      if (selectedRatio && selectedRatio.ratio !== 0) {
        // Calcular las dimensiones del recorte
        const imageWidth = screenWidth * 0.8;
        const imageHeight = screenHeight * 0.6;
        
        let cropWidth, cropHeight;
        
        if (selectedRatio.ratio === 1) {
          // Cuadrado
          const size = Math.min(imageWidth, imageHeight);
          cropWidth = size;
          cropHeight = size;
        } else if (selectedRatio.ratio > 1) {
          // Horizontal
          cropHeight = imageHeight * 0.8;
          cropWidth = cropHeight * selectedRatio.ratio;
        } else {
          // Vertical
          cropWidth = imageWidth * 0.8;
          cropHeight = cropWidth / selectedRatio.ratio;
        }

        const originX = (imageWidth - cropWidth) / 2;
        const originY = (imageHeight - cropHeight) / 2;

        manipulations = [
          {
            crop: {
              originX: Math.max(0, originX),
              originY: Math.max(0, originY),
              width: Math.min(cropWidth, imageWidth),
              height: Math.min(cropHeight, imageHeight),
            }
          },
          { resize: { width: 800 } }
        ];
      } else {
        // Recorte original (centrado)
        manipulations = [
          { resize: { width: 800 } }
        ];
      }

      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        manipulations,
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      onCrop(result.uri);
    } catch (error) {
      Alert.alert('Error', 'No se pudo recortar la imagen');
      console.error('Crop error:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.title}>Recortar Imagen</Text>
            <TouchableOpacity onPress={handleCrop}>
              <Ionicons name="checkmark" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Área de recorte simulada */}
          <View style={styles.cropArea}>
            <View style={styles.cropFrame}>
              <Text style={styles.cropText}>
                Área de recorte {cropSize === 'square' ? '(Cuadrado)' : 
                               cropSize === 'landscape' ? '(Horizontal)' :
                               cropSize === 'portrait' ? '(Vertical)' : '(Original)'}
              </Text>
            </View>
          </View>

          {/* Opciones de recorte */}
          <View style={styles.optionsContainer}>
            <Text style={styles.optionsTitle}>Formato de recorte:</Text>
            <View style={styles.ratioButtons}>
              {cropRatios.map((ratio) => (
                <TouchableOpacity
                  key={ratio.id}
                  style={[
                    styles.ratioButton,
                    cropSize === ratio.id && styles.ratioButtonActive
                  ]}
                  onPress={() => setCropSize(ratio.id)}
                >
                  <Text style={[
                    styles.ratioButtonText,
                    cropSize === ratio.id && styles.ratioButtonTextActive
                  ]}>
                    {ratio.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Botones de acción */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cropButton} onPress={handleCrop}>
              <Text style={styles.cropButtonText}>Recortar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: 'black',
    borderRadius: 20,
    padding: 20,
    width: screenWidth * 0.9,
    maxHeight: screenHeight * 0.8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  cropArea: {
    height: 200,
    backgroundColor: '#333',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  cropFrame: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    padding: 20,
    borderRadius: 10,
  },
  cropText: {
    color: '#007AFF',
    fontSize: 14,
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionsTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  ratioButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ratioButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  ratioButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  ratioButtonText: {
    color: 'white',
    fontSize: 14,
  },
  ratioButtonTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cropButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    alignItems: 'center',
  },
  cropButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
