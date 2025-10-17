import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

export default function AlbumsScreen({ albums }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Álbumes</Text>

      {albums.length === 0 ? (
        <Text style={styles.empty}>No hay álbumes creados</Text>
      ) : (
        <FlatList
          data={albums}
          keyExtractor={(item) => item}
          renderItem={({ item }) => <Text style={styles.album}>{item}</Text>}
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
  album: {
    fontSize: 18,
    color: '#007AFF',
    marginVertical: 8,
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
