import React from 'react';
import { View, Text, StyleSheet, FlatList, Image } from 'react-native';

export default function GalleryScreen({ photos }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Galería</Text>

      {photos.length === 0 ? (
        <Text style={styles.empty}>No hay fotos disponibles</Text>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item) => item.id}
          numColumns={3}
          renderItem={({ item }) => (
            <Image source={{ uri: item.uri }} style={styles.image} />
          )}
          contentContainerStyle={styles.list}
        />
      )}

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
  },
  title: {
    marginTop: 90,
    fontSize: 26,
    fontWeight: '700',
    color: '#222',
  },
  list: {
    paddingVertical: 20,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
    margin: 5,
  },
  empty: {
    marginTop: 40,
    color: '#666',
    fontSize: 16,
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
