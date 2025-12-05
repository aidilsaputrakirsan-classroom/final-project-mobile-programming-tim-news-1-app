import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../../context/ThemeContext';

const JENIS_LIST = ['Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

const PromotionWriting1 = ({ navigation }) => {
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;

    const [title, setTitle] = useState('');
    const [coverImage, setCoverImage] = useState(null);
    const [jenis, setJenis] = useState(JENIS_LIST[0]);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Izin Ditolak', 'Kami membutuhkan akses ke galeri untuk memilih gambar sampul.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.8,
        });

        if (!result.canceled) {
            setCoverImage(result.assets[0].uri);
        }
    };

    const handleNext = () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Judul promosi wajib diisi!');
            return;
        }

        const titleWordCount = title.trim().split(/\s+/).filter(Boolean).length;
        if (titleWordCount > 20) {
            Alert.alert('Batas Judul', 'Judul maksimal 20 kata!');
            return;
        }

        navigation.navigate('PromotionWriting2', {
            title: title.trim(),
            coverImage,
            jenis,
        });
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            {/* Floating Back Button */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Scripto Text */}
            <Text style={styles.scriptoText}>Scripto</Text>

            <ScrollView 
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Progress Indicator */}
                <View style={styles.progressContainer}>
                    <View style={styles.progressDots}>
                        <View style={[styles.progressDot, styles.progressDotActive]} />
                        <View style={styles.progressLine} />
                        <View style={styles.progressDot} />
                    </View>
                    <Text style={[styles.progressText, { color: theme.accent }]}>
                        Langkah 1 dari 2 - Informasi Promosi
                    </Text>
                </View>

                {/* Judul Promosi */}
                <Text style={[styles.sectionLabel, { color: '#A53860' }]}>Judul promosi</Text>
                <TextInput 
                    style={[styles.titleInput, { 
                        backgroundColor: isDark ? COLORS.dark : COLORS.white,
                        color: theme.text,
                        borderColor: '#A53860'
                    }]}
                    placeholder="Contoh: Novel Fantasi Terbaru"
                    placeholderTextColor={isDark ? COLORS.light : '#999'}
                    value={title}
                    onChangeText={(text) => {
                        const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
                        if (wordCount <= 20 || text.length < title.length) {
                            setTitle(text);
                        } else {
                            Alert.alert("Batas Judul", "Judul maksimal 20 kata!");
                        }
                    }}
                />
                <Text style={[styles.wordCounter, { color: theme.accent }]}>
                    {title.trim().split(/\s+/).filter(Boolean).length}/20 kata
                </Text>

                {/* Upload Gambar Sampul */}
                <Text style={[styles.sectionLabel, { color: '#A53860' }]}>Gambar sampul</Text>
                <TouchableOpacity 
                    style={[styles.imagePickerButton, { 
                        borderColor: '#A53860',
                        backgroundColor: isDark ? COLORS.dark : COLORS.white 
                    }]}
                    onPress={pickImage}
                >
                    {coverImage ? (
                        <>
                            <Image source={{ uri: coverImage }} style={styles.coverPreview} />
                            <TouchableOpacity 
                                style={styles.removeImageButton}
                                onPress={(e) => {
                                    e.stopPropagation();
                                    setCoverImage(null);
                                }}
                            >
                                <Ionicons name="close-circle" size={32} color="#FF3B30" />
                            </TouchableOpacity>
                        </>
                    ) : (
                        <View style={styles.imagePickerPlaceholder}>
                            <Ionicons name="image-outline" size={40} color="#A53860" />
                            <Text style={[styles.imagePickerText, { color: theme.text }]}>
                                Tap untuk pilih gambar sampul
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>

                {/* Pilih Jenis Karya */}
                <Text style={[styles.sectionLabel, { color: '#A53860' }]}>Jenis karya</Text>
                <View style={[styles.pickerContainer, { 
                    borderColor: '#A53860',
                    backgroundColor: isDark ? COLORS.dark : COLORS.white
                }]}>
                    <Picker
                        selectedValue={jenis}
                        onValueChange={(itemValue) => setJenis(itemValue)}
                        style={[styles.picker, isDark 
                            ? { color: COLORS.light, backgroundColor: COLORS.dark } 
                            : { color: COLORS.darkest, backgroundColor: COLORS.white }
                        ]}
                        dropdownIconColor={theme.text}
                    >
                        {JENIS_LIST.map(item => (
                            <Picker.Item key={item} label={item} value={item} />
                        ))}
                    </Picker>
                </View>

                {/* Button Lanjut */}
                <TouchableOpacity 
                    style={[styles.nextButton, { backgroundColor: '#A53860' }]}
                    onPress={handleNext}
                >
                    <Text style={styles.nextButtonText}>Lanjut</Text>
                    <Ionicons name="arrow-forward" size={20} color="#FFF" />
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#A53860',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    scriptoText: {
        position: 'absolute',
        top: 55,
        right: 20,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#A53860',
        zIndex: 10,
        letterSpacing: 0.5,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 100,
        paddingBottom: 40,
    },
    progressContainer: {
        alignItems: 'center',
        marginBottom: 30,
    },
    progressDots: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    progressDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#DDD',
    },
    progressDotActive: {
        backgroundColor: '#A53860',
    },
    progressLine: {
        width: 40,
        height: 2,
        backgroundColor: '#DDD',
        marginHorizontal: 8,
    },
    progressText: {
        fontSize: 12,
        fontWeight: '600',
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        marginTop: 5,
        letterSpacing: 0.3,
    },
    titleInput: {
        fontSize: 18,
        fontWeight: '600',
        paddingVertical: 15,
        paddingHorizontal: 15,
        borderWidth: 2,
        borderRadius: 10,
        marginBottom: 5,
    },
    wordCounter: {
        fontSize: 12,
        textAlign: 'right',
        marginBottom: 20,
        marginRight: 8,
    },
    imagePickerButton: {
        borderWidth: 2,
        borderRadius: 10,
        borderStyle: 'dashed',
        marginBottom: 20,
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    imagePickerPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    imagePickerText: {
        marginTop: 10,
        fontSize: 14,
    },
    coverPreview: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    removeImageButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 16,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
    },
    pickerContainer: {
        borderWidth: 2,
        borderRadius: 10,
        marginBottom: 30,
        overflow: 'hidden',
        minHeight: 55,
        justifyContent: 'center',
    },
    picker: {
        width: '100%',
        height: 55,
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 12,
        gap: 10,
        shadowColor: '#A53860',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    nextButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default PromotionWriting1;
