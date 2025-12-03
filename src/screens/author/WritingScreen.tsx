import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert, ActivityIndicator, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from './../../context/ThemeContext';
import { createContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';
import { addPointsForPublish, addPointsForDraft } from '../../services/gamificationService';
 


// Daftar kategori konten
const CATEGORIES = ['Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

// Daftar genre dengan warna masing-masing
const GENRES = [
    { name: 'Horor', color: '#A0522D' },           
    { name: 'Romansa', color: '#FFB6C1' },         
    { name: 'Fiksi', color: '#DDA0DD' },           
    { name: 'Fiksi Ilmiah', color: '#87CEEB' },    
    { name: 'Misteri', color: '#7B68EE' },         
    { name: 'Aksi Petualangan', color: '#90EE90' },
    { name: 'Komedi', color: '#FFD700' },          
    { name: 'Biografi', color: '#BC8F8F' },        
];


// Fungsi untuk hitung jumlah kata dari HTML
const countWordsFromHTML = (html) => {
    if (!html) return 0;

    // Hapus semua tag HTML
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();

    // Split jadi array kata
    const words = text.split(/\s+/).filter(Boolean);

    return words.length;
};


const WritingScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme();
    const richText = useRef(null);  // Referensi untuk Rich Text Editor

    // State untuk data konten
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]); 
    const [selectedGenres, setSelectedGenres] = useState([]); 
    const [coverImage, setCoverImage] = useState(null); 
    const [loading, setLoading] = useState(false);
    const [wordCount, setWordCount] = useState(0); 
    const [writingMode, setWritingMode] = useState(null); 
    const [chapters, setChapters] = useState([]); 

    const isDark = theme.background === COLORS.darkest;

    // FUNGSI: Toggle pilih/lepas genre
    const toggleGenre = (genre) => {
        if (selectedGenres.includes(genre)) {
            // Kalau sudah dipilih, lepas genre
            if (selectedGenres.length === 1) {
                Alert.alert('Minimal 1 Genre', 'Karya harus memiliki minimal 1 genre.');
                return;
            }
            setSelectedGenres(selectedGenres.filter(g => g !== genre));
        } else {
            // Kalau belum dipilih, tambah genre
            if (selectedGenres.length >= 3) {
                Alert.alert('Maksimal 3 Genre', 'Anda hanya bisa memilih maksimal 3 genre.');
                return;
            }
            setSelectedGenres([...selectedGenres, genre]);
        }
    };

    // FUNGSI: Pilih gambar cover dari galeri
    const pickImage = async () => {
        // Minta izin akses galeri
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Kami membutuhkan akses ke galeri untuk memilih gambar sampul.');
            return;
        }

        // Buka galeri untuk pilih gambar
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'], 
            allowsEditing: true,
            aspect: [3, 4],  // Rasio 3:4 (portrait)
            quality: 0.8,
        });

        // Kalau gambar dipilih, simpan URI-nya
        if (!result.canceled) {
            setCoverImage(result.assets[0].uri);
        }
    };

    // FUNGSI: Upload gambar cover ke Supabase Storage
    const uploadImage = async (imageUri) => {
        try {
            // Buat nama file unik
            const fileName = `cover_${Date.now()}.jpg`;
            const filePath = `covers/${fileName}`;

            // Convert image URI jadi blob
            const fileData = await fetch(imageUri);
            const fileBlob = await fileData.arrayBuffer();

            // Upload ke Supabase Storage
            const { data, error } = await supabase.storage
                .from('content-covers') 
                .upload(filePath, fileBlob, {
                    contentType: 'image/jpeg',
                    upsert: false
                });
            if (error) throw error;
            // Ambil public URL dari file yang di-upload
            const { data: urlData } = supabase.storage
                .from('content-covers')
                .getPublicUrl(filePath);

            return urlData.publicUrl;
        } catch (error) {
            console.error("Upload Image Error:", error);
            throw new Error('Gagal upload gambar: ' + error.message);
        }
    };

    // HANDLER: Publikasikan karya
    const handlePublish = async () => {
        // Validasi input
        if (!title.trim() || !content.trim()) {
            Alert.alert("Error", "Judul dan konten wajib diisi.");
            return;
        }
        if (!category) {
            Alert.alert("Error", "Jenis Karya Sastra (Kategori) wajib dipilih.");
            return;
        }
        if (selectedGenres.length === 0) {
            Alert.alert("Error", "Pilih minimal 1 genre untuk karya Anda.");
            return;
        }

        setLoading(true);

        try {
            // Ambil session user
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || !session.user) {
                Alert.alert("Error", "Anda belum login. Silakan login terlebih dahulu.");
                return;
            }

            const author_id = session.user.id;

            // Upload cover image (kalau ada)
            let coverImageUrl = null;
            if (coverImage) {
                coverImageUrl = await uploadImage(coverImage);
            }

            console.log("🔍 DEBUG - User ID:", author_id);
            console.log("🔍 DEBUG - Data:", { title: title.trim(), content: content.trim(), category, status: 'published', coverImageUrl });

            // Buat konten baru dengan status 'published'
            const result = await createContent(title.trim(), content.trim(), author_id, category, 'published', coverImageUrl); 
            console.log("✅ SUCCESS - Created:", result);

            // Tambah poin untuk publish karya
            await addPointsForPublish(author_id);

            navigation.goBack(); 

        } catch (error) {
            console.error("❌ ERROR Publish:", error);
            Alert.alert("Gagal Publikasi", error.message || JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    };

    // HANDLER: Simpan sebagai draft
    const handleSaveDraft = async () => {
        // Validasi input
        if (!title.trim() || !content.trim()) {
            Alert.alert("Error", "Judul dan konten wajib diisi.");
            return;
        }
        if (!category) {
            Alert.alert("Error", "Jenis Karya Sastra (Kategori) wajib dipilih.");
            return;
        }
        if (selectedGenres.length === 0) {
            Alert.alert("Error", "Pilih minimal 1 genre untuk karya Anda.");
            return;
        }

        setLoading(true);

        try {
            // Ambil session user
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || !session.user) {
                Alert.alert("Error", "Anda belum login. Silakan login terlebih dahulu.");
                return;
            }

            const author_id = session.user.id;

            // Upload cover image (kalau ada)
            let coverImageUrl = null;
            if (coverImage) {
                coverImageUrl = await uploadImage(coverImage);
            }

            console.log("🔍 DEBUG DRAFT - User ID:", author_id);

            // Buat konten baru dengan status 'draft'
            const result = await createContent(title.trim(), content.trim(), author_id, category, 'draft', coverImageUrl); 
            console.log("✅ SUCCESS DRAFT - Created:", result);

            // Tambah poin untuk membuat draft
            await addPointsForDraft(author_id);

            navigation.goBack(); 

        } catch (error) {
            console.error("❌ ERROR Draft:", error);
            Alert.alert("Gagal Menyimpan Draf", error.message);
        } finally {
            setLoading(false);
        }
    };

    // STYLING DINAMIS (sesuai tema)
    const inputStyle = [styles.input, { 
        backgroundColor: isDark ? COLORS.dark : COLORS.white, 
        color: theme.text, 
        borderColor: theme.accent 
    }];

    const pickerStyle = isDark 
        ? { color: COLORS.light, backgroundColor: COLORS.dark } 
        : { color: COLORS.darkest, backgroundColor: COLORS.white };

    // RENDER: Main UI
    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
                <View style={{ width: 28 }} />
                <Text style={styles.headerTitle}>Tulis Karya Baru</Text>
                <View style={{ width: 28 }} />
            </View>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <ScrollView 
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={true}
                >
                    {/* Input Judul */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📝 JUDUL KARYA</Text>
                    <TextInput 
                        style={[inputStyle, styles.titleInput, {color: theme.text}]} 
                        placeholder="Contoh: Laskar Pelangi (Maks. 20 kata)" 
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
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>🖼️ GAMBAR SAMPUL (Opsional)</Text>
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
                                {/* Tombol hapus gambar */}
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

                    {/* Pilih Kategori Karya Sastra */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📚 JENIS KARYA SASTRA</Text>
                    <View style={[styles.pickerContainer, { 
                        borderColor: COLORS.primary,
                        backgroundColor: isDark ? COLORS.dark : COLORS.white,
                        opacity: writingMode ? 0.5 : 1 
                    }]}>
                        <Picker
                            selectedValue={category}
                            onValueChange={(itemValue) => {
                                if (!writingMode) {
                                    setCategory(itemValue);
                                } else {
                                    // Kategori tidak bisa diubah setelah mode menulis dipilih
                                    Alert.alert(
                                        'Tidak Bisa Ubah Kategori',
                                        'Kategori tidak bisa diubah setelah memilih mode menulis. Ganti mode terlebih dahulu jika ingin mengubah kategori.',
                                        [{ text: 'OK' }]
                                    );
                                }
                            }}
                            style={[styles.picker, pickerStyle]}
                            dropdownIconColor={theme.text}
                            enabled={!writingMode} 
                        >
                            {CATEGORIES.map(cat => (
                                <Picker.Item key={cat} label={cat} value={cat} />
                            ))}
                        </Picker>
                    </View>
                    {writingMode && (
                        <Text style={[styles.helperText, { color: theme.accent }]}>
                            💡 Kategori terkunci setelah memilih mode menulis
                        </Text>
                    )}

                    {/* Pilih Genre (Multi-select) */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>🎭 GENRE (Pilih 1-3)</Text>
                    <View style={styles.genreContainer}>
                        {GENRES.map((genre) => {
                            const isSelected = selectedGenres.includes(genre.name);
                            return (
                                <TouchableOpacity
                                    key={genre.name}
                                    style={[
                                        styles.genreChip,
                                        isSelected 
                                            ? { backgroundColor: genre.color, borderColor: genre.color } 
                                            : { backgroundColor: 'transparent', borderColor: theme.accent }
                                    ]}
                                    onPress={() => toggleGenre(genre.name)}
                                >
                                    <Text style={[
                                        styles.genreChipText,
                                        { color: isSelected ? '#FFF' : theme.text }
                                    ]}>
                                        {genre.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                    <Text style={[styles.helperText, { color: theme.accent }]}>
                        {selectedGenres.length}/3 genre dipilih {selectedGenres.length === 0 && '(Minimal 1 genre)'}
                    </Text>

                    {/* Pilih Mode Menulis */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>✍️ ISI KARYA</Text>
                    {!writingMode ? (
                        // Belum pilih mode - tampilkan 2 pilihan
                        <View style={styles.modeSelectionContainer}>
                            {/* Mode: Tulis Sekali Jadi */}
                            <TouchableOpacity
                                style={[styles.modeButton, { 
                                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                                    borderColor: COLORS.primary 
                                }]}
                                onPress={() => setWritingMode('single')}
                            >
                                <Ionicons name="document-text-outline" size={40} color={COLORS.primary} />
                                <Text style={[styles.modeButtonTitle, { color: theme.text }]}>
                                    Tulis Sekali Jadi
                                </Text>
                                <Text style={[styles.modeButtonDesc, { color: theme.accent }]}>
                                    Tulis langsung dalam satu halaman
                                </Text>
                            </TouchableOpacity>

                            {/* Mode: Tulis Per Bab */}
                            <TouchableOpacity
                                style={[styles.modeButton, { 
                                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                                    borderColor: COLORS.primary 
                                }]}
                                onPress={() => {
                                    navigation.navigate('ChapterManagementScreen', {
                                        initialChapters: chapters,
                                        category: category,
                                        onSaveChapters: (savedChapters) => {
                                            setChapters(savedChapters);
                                            setWritingMode('chapters');
                                            // Gabungkan semua bab jadi satu konten
                                            const combinedContent = savedChapters.map((ch, idx) => 
                                                `<h2>Bab ${idx + 1}: ${ch.title}</h2>${ch.content}`
                                            ).join('<br/>');
                                            setContent(combinedContent);
                                        }
                                    });
                                }}
                            >
                                <Ionicons name="book-outline" size={40} color={COLORS.primary} />
                                <Text style={[styles.modeButtonTitle, { color: theme.text }]}>
                                    Tulis Per Bab
                                </Text>
                                <Text style={[styles.modeButtonDesc, { color: theme.accent }]}>
                                    Bagi karya menjadi beberapa bab/bagian
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : writingMode === 'single' ? (
                        // Mode Single - Rich Text Editor
                        <>
                            {/* Toolbar formatting */}
                            <RichToolbar
                                editor={richText}
                                actions={[
                                    actions.setBold,
                                    actions.setItalic,
                                    actions.setUnderline,
                                    actions.insertBulletsList,
                                    actions.insertOrderedList,
                                    actions.alignLeft,
                                    actions.alignCenter,
                                    actions.alignRight,
                                    actions.undo,
                                    actions.redo,
                                ]}
                                iconTint={isDark ? COLORS.light : COLORS.dark}
                                selectedIconTint={COLORS.primary}
                                style={[styles.richToolbar, { 
                                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                                    borderColor: COLORS.primary
                                }]}
                            />

                            {/* Editor konten */}
                            <RichEditor
                                ref={richText}
                                onChange={(html) => {
                                    const words = countWordsFromHTML(html);
                                    if (words <= 5000) {
                                        setContent(html);
                                        setWordCount(words);
                                    } else {
                                        Alert.alert("Batas Konten", "Konten maksimal 5000 kata!");
                                    }
                                }}
                                placeholder="Mulai menulis karya Anda di sini... (Gunakan toolbar di atas untuk formatting)"
                                style={[styles.richEditor, { 
                                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                                    borderColor: COLORS.primary
                                }]}
                                initialContentHTML={content}
                                editorStyle={{
                                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                                    color: theme.text,
                                    placeholderColor: isDark ? COLORS.light : '#999',
                                    contentCSSText: `
                                        font-size: 16px; 
                                        line-height: 1.8; 
                                        padding: 15px;
                                        color: ${theme.text};
                                        font-family: system-ui;
                                    `
                                }}
                            />

                            {/* Counter kata */}
                            <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.text }]}>
                                {wordCount}/5000 kata
                            </Text>

                            {/* Tombol ganti mode */}
                            <TouchableOpacity
                                style={[styles.changeModeButton, { borderColor: COLORS.primary }]}
                                onPress={() => {
                                    Alert.alert(
                                        'Ganti Mode',
                                        'Konten yang sudah ditulis akan hilang. Lanjutkan?',
                                        [
                                            { text: 'Batal', style: 'cancel' },
                                            {
                                                text: 'Ganti',
                                                onPress: () => {
                                                    setWritingMode(null);
                                                    setContent('');
                                                    setChapters([]);
                                                }
                                            }
                                        ]
                                    );
                                }}
                            >
                                <Text style={[styles.changeModeText, { color: COLORS.primary }]}>
                                    Ganti ke Mode Bab
                                </Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        // Mode Chapters - Tampilkan ringkasan bab
                        <View style={styles.chaptersSummary}>
                            <View style={[styles.chaptersSummaryCard, { 
                                backgroundColor: isDark ? COLORS.dark : '#F5F5F5',
                                borderColor: COLORS.primary
                            }]}>
                                <Ionicons name="book" size={32} color={COLORS.primary} />
                                <Text style={[styles.chaptersSummaryText, { color: theme.text }]}>
                                    {chapters.length} Bab Tersimpan
                                </Text>
                                <Text style={[styles.chaptersSummaryMeta, { color: theme.accent }]}>
                                    Total: {chapters.reduce((sum, ch) => sum + (ch.wordCount || 0), 0)} kata
                                </Text>
                                <TouchableOpacity
                                    style={[styles.editChaptersButton, { backgroundColor: COLORS.primary }]}
                                    onPress={() => {
                                        navigation.navigate('ChapterManagementScreen', {
                                            initialChapters: chapters,
                                            category: category,
                                            onSaveChapters: (savedChapters) => {
                                                setChapters(savedChapters);
                                                const combinedContent = savedChapters.map((ch, idx) => 
                                                    `<h2>Bab ${idx + 1}: ${ch.title}</h2>${ch.content}`
                                                ).join('<br/>');
                                                setContent(combinedContent);
                                            }
                                    });
                                }}
                            >
                                <Text style={styles.editChaptersButtonText}>Kelola Bab</Text>
                            </TouchableOpacity>

                            {/* Tombol ganti mode */}
                            <TouchableOpacity
                                style={[styles.changeModeButton, { borderColor: COLORS.primary, marginTop: 10 }]}
                                onPress={() => {
                                    Alert.alert(
                                        'Ganti Mode',
                                        'Semua bab akan hilang. Lanjutkan?',
                                        [
                                            { text: 'Batal', style: 'cancel' },
                                            {
                                                text: 'Ganti',
                                                onPress: () => {
                                                    setWritingMode(null);
                                                    setContent('');
                                                    setChapters([]);
                                                }
                                            }
                                        ]
                                    );
                                }}
                            >
                                <Text style={[styles.changeModeText, { color: COLORS.primary }]}>
                                    Ganti ke Mode Tulis Sekali
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Tombol Aksi: Publikasikan & Simpan Draft (muncul kalau sudah ada konten) */}
                {writingMode && content && (
                    <View style={styles.buttonContainer}>
                        {/* Tombol Publikasikan */}
                        <TouchableOpacity 
                            style={[styles.button, styles.publishButton, loading && styles.buttonDisabled]} 
                            onPress={handlePublish}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={COLORS.white} />
                            ) : (
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
                                    <Text style={styles.buttonText}>  Publikasikan</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        {/* Tombol Simpan Draft */}
                        <TouchableOpacity 
                            style={[styles.button, styles.draftButton]} 
                            onPress={handleSaveDraft}
                            disabled={loading}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="save-outline" size={20} color={COLORS.dark} />
                                <Text style={[styles.buttonText, { color: COLORS.dark }]}>  Simpan Draf</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};
const COLORS_CONST = { 
    primary: '#A53860', 
    darkest: '#3A0519', 
    light: '#EF88AD', 
    dark: '#670D2F', 
    white: '#FFFFFF', 
    gray: '#CCCCCC' 
};
const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFF',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100, 
        flexGrow: 1,
    },
    sectionLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        marginTop: 5,
        letterSpacing: 0.5,
    },
    titleInput: {
        fontSize: 18,
        fontWeight: '600',
        paddingVertical: 15,
        paddingHorizontal: 15,
        marginBottom: 20,
    },
    input: {
        borderWidth: 2,
        paddingHorizontal: 12,
        borderRadius: 10,
        fontSize: 16,
    },
    pickerContainer: {
        borderWidth: 2,
        borderRadius: 10,
        marginBottom: 8,
        overflow: 'hidden',
        minHeight: 55,
        justifyContent: 'center',
    },
    picker: {
        width: '100%',
        height: 55,
    },
    helperText: {
        fontSize: 12,
        marginBottom: 12,
        fontStyle: 'italic',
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
    richToolbar: {
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        borderWidth: 2,
        borderBottomWidth: 1,
        minHeight: 50,
        paddingHorizontal: 8,
    },
    richEditor: {
        height: 200, 
        borderWidth: 2,
        borderTopWidth: 0,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    wordCounter: {
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
        marginRight: 8,
    },
    modeSelectionContainer: {
        gap: 15,
        marginTop: 10,
    },
    modeButton: {
        padding: 20,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
        gap: 8,
    },
    modeButtonTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 8,
    },
    modeButtonDesc: {
        fontSize: 13,
        textAlign: 'center',
        opacity: 0.8,
    },
    changeModeButton: {
        padding: 12,
        borderRadius: 8,
        borderWidth: 1.5,
        alignItems: 'center',
        marginTop: 15,
    },
    changeModeText: {
        fontSize: 14,
        fontWeight: '600',
    },
    chaptersSummary: {
        marginTop: 10,
    },
    chaptersSummaryCard: {
        padding: 25,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
        gap: 10,
    },
    chaptersSummaryText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 8,
    },
    chaptersSummaryMeta: {
        fontSize: 13,
        opacity: 0.8,
    },
    editChaptersButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        marginTop: 10,
    },
    editChaptersButtonText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    buttonContainer: {
        marginTop: 25,
        gap: 12,
    },
    button: {
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    publishButton: {
        backgroundColor: COLORS_CONST.primary,
    },
    draftButton: {
        backgroundColor: COLORS_CONST.white,
        borderWidth: 2,
        borderColor: COLORS_CONST.dark,
    },
    buttonText: {
        color: COLORS_CONST.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    buttonDisabled: {
        backgroundColor: COLORS_CONST.light,
        opacity: 0.6,
    },
});
export default WritingScreen;