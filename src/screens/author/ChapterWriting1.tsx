import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../context/ThemeContext';

// Daftar jenis konten
const JENIS_LIST = ['Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

// Daftar kategori dengan warna (konsisten dengan Library)
const KATEGORI_LIST = [
    { name: 'Horor', color: '#fb2727ff' },
    { name: 'Romansa', color: '#ff1db4ff' },
    { name: 'Fiksi', color: '#36fa33ff' },
    { name: 'Fiksi Ilmiah', color: '#1f66ffff' },
    { name: 'Misteri', color: '#7719f1ff' },
    { name: 'Aksi Petualangan', color: '#fb7814ff' },
    { name: 'Komedi', color: '#fffb13ef' },
    { name: 'Biografi', color: '#32f1f7ff' },
];

const ChapterWriting1 = ({ navigation, route }) => {
    const { theme, COLORS, isDarkMode } = useTheme();
    const isDark = isDarkMode;

    // Get mode from route params
    const writingMode = route.params?.mode || 'sekali_jadi';

    // State
    const [title, setTitle] = useState('');
    const [jenis, setJenis] = useState(JENIS_LIST[0]); 
    const [selectedKategori, setSelectedKategori] = useState([]); 
    const [coverImage, setCoverImage] = useState(null);

    // Toggle kategori
    const toggleKategori = (kategori) => {
        if (selectedKategori.includes(kategori)) {
            if (selectedKategori.length === 1) {
                Alert.alert('Minimal 1 Kategori', 'Karya harus memiliki minimal 1 kategori.');
                return;
            }
            setSelectedKategori(selectedKategori.filter(k => k !== kategori));
        } else {
            if (selectedKategori.length >= 3) {
                Alert.alert('Maksimal 3 Kategori', 'Anda hanya bisa memilih maksimal 3 kategori.');
                return;
            }
            setSelectedKategori([...selectedKategori, kategori]);
        }
    };

    // Pilih gambar cover
    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Kami membutuhkan akses ke galeri untuk memilih gambar sampul.');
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

    // Lanjut ke screen berikutnya
    const handleNext = () => {
        if (!title.trim()) {
            Alert.alert("Error", "Judul wajib diisi.");
            return;
        }
        if (selectedKategori.length === 0) {
            Alert.alert("Error", "Pilih minimal 1 kategori.");
            return;
        }

        // Routing berdasarkan mode yang dipilih di pop-up CreativeScreen
        if (writingMode === 'sekali_jadi') {
            // Mode Sekali Jadi: langsung ke editor
            navigation.navigate('ChapterWriting3', {
                title: title.trim(),
                jenis,
                selectedKategori,
                coverImage,
                writingMode: 'single',
                mode: writingMode
            });
        } else {
            // Mode Per Bab: ke manajemen bab dulu
            navigation.navigate('ChapterManagementScreen', {
                title: title.trim(),
                jenis,
                selectedKategori,
                coverImage,
                mode: writingMode,
                initialChapters: [],
                onSaveChapters: (savedChapters) => {
                    const combinedContent = savedChapters.map((ch, idx) => 
                        `<h2>Bab ${idx + 1}: ${ch.title}</h2>${ch.content}`
                    ).join('<br/>');
                    
                    navigation.navigate('ChapterWriting3', {
                        title: title.trim(),
                        jenis,
                        selectedKategori,
                        coverImage,
                        writingMode: 'chapters',
                        mode: writingMode,
                        chapters: savedChapters,
                        content: combinedContent
                    });
                }
            });
        }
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
            <Text style={[styles.scriptoText, { color: isDark ? COLORS.light : COLORS.primary }]}>Scripto</Text>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView 
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header Progress */}
                    <View style={styles.progressContainer}>
                        <View style={styles.progressDots}>
                            <View style={[styles.progressDot, styles.progressDotActive]} />
                            <View style={styles.progressLine} />
                            <View style={styles.progressDot} />
                        </View>
                    </View>
                    <Text style={[styles.progressText, { color: theme.accent }]}>
                        Informasi karya
                    </Text>

                    {/* Input Judul */}
                    <Text style={[styles.sectionLabel, { color: isDark ? theme.text : COLORS.primary }]}>Judul karya</Text>
                    <TextInput 
                        style={[styles.titleInput, {
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            color: theme.text,
                            borderColor: COLORS.primary
                        }]} 
                        placeholder="Contoh: Laskar Pelangi"
                        value={title} 
                        onChangeText={(text) => {
                            const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
                            if (wordCount <= 20 || text.length < title.length) {
                                setTitle(text);
                            } else {
                                Alert.alert("Batas Judul", "Judul maksimal 20 kata!");
                            }
                        }}
                        placeholderTextColor={isDark ? COLORS.light : '#999'}
                    />
                    <Text style={[styles.wordCounter, { color: theme.accent }]}>
                        {title.trim().split(/\s+/).filter(Boolean).length}/20 kata
                    </Text>

                    {/* Upload Gambar Sampul */}
                    <Text style={[styles.sectionLabel, { color: isDark ? theme.text : COLORS.primary }]}>Gambar sampul</Text>
                    <TouchableOpacity 
                        style={[styles.imagePickerButton, { 
                            borderColor: COLORS.primary,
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
                                <Ionicons name="image-outline" size={40} color={COLORS.primary} />
                                <Text style={[styles.imagePickerText, { color: theme.text }]}>
                                    Tap untuk pilih gambar sampul
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* Pilih Jenis Karya */}
                    <Text style={[styles.sectionLabel, { color: isDark ? theme.text : COLORS.primary }]}>Jenis karya</Text>
                    <View style={[styles.pickerContainer, { 
                        borderColor: COLORS.primary,
                        backgroundColor: isDark ? COLORS.dark : COLORS.white,
                    }]}>
                        <Picker
                            selectedValue={jenis}
                            onValueChange={(itemValue) => setJenis(itemValue)}
                            style={{ color: theme.text }}
                            dropdownIconColor={theme.text}
                        >
                            {JENIS_LIST.map(item => (
                                <Picker.Item key={item} label={item} value={item} />
                            ))}
                        </Picker>
                    </View>

                    {/* Pilih Kategori */}
                    <Text style={[styles.sectionLabel, { color: isDark ? theme.text : COLORS.primary }]}>Kategori</Text>
                    <Text style={[styles.helperText, { color: theme.accent }]}>Pilih 1-3 kategori</Text>
                    <View style={styles.genreContainer}>
                        {KATEGORI_LIST.map((kategori) => {
                            const isSelected = selectedKategori.includes(kategori.name);
                            return (
                                <TouchableOpacity
                                    key={kategori.name}
                                    style={[
                                        styles.genreChip,
                                        isSelected 
                                            ? { backgroundColor: kategori.color, borderColor: kategori.color } 
                                            : { backgroundColor: 'transparent', borderColor: theme.accent }
                                    ]}
                                    onPress={() => toggleKategori(kategori.name)}
                                >
                                    <Text style={[
                                        styles.genreChipText,
                                        { color: isSelected ? '#FFF' : theme.text }
                                    ]}>
                                        {kategori.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                    <Text style={[styles.helperText, { color: theme.accent }]}>
                        {selectedKategori.length}/3 kategori dipilih
                    </Text>

                    {/* Button Lanjut */}
                    <TouchableOpacity 
                        style={[styles.nextButton, { backgroundColor: COLORS.primary }]}
                        onPress={handleNext}
                    >
                        <Text style={[styles.nextButtonText, { color: '#FFF' }]}>Lanjut</Text>
                        <Ionicons name="arrow-forward" size={20} color="#FFF" />
                    </TouchableOpacity>

                    <View style={{ height: 50 }} />
                </ScrollView>
            </KeyboardAvoidingView>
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
        backgroundColor: 'rgba(165, 56, 96, 0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
        elevation: 5,
    },
    scriptoText: {
        position: 'absolute',
        top: 55,
        right: 20,
        fontSize: 18,
        fontWeight: 'bold',
        zIndex: 10,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 100,
    },
    progressContainer: {
        flexDirection: 'column',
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
    progressLineActive: {
        backgroundColor: '#A53860',
    },
    progressText: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        marginTop: 15,
    },
    titleInput: {
        fontSize: 16,
        fontWeight: '500',
        paddingVertical: 14,
        paddingHorizontal: 15,
        borderRadius: 10,
        borderWidth: 2,
    },
    wordCounter: {
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
        marginBottom: 10,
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
    },
    pickerContainer: {
        borderWidth: 2,
        borderRadius: 10,
        marginBottom: 8,
        overflow: 'hidden',
        minHeight: 55,
        justifyContent: 'center',
    },
    helperText: {
        fontSize: 12,
        marginBottom: 8,
    },
    genreContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 8,
    },
    genreChip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 2,
    },
    genreChipText: {
        fontSize: 14,
        fontWeight: '600',
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 10,
        marginTop: 30,
        gap: 10,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 3,
    },
    nextButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ChapterWriting1;
