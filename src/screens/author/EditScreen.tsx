import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert, ActivityIndicator, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from './../../context/ThemeContext';
import { updateContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';

// Definisikan opsi kategori
const CATEGORIES = ['Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

// Fungsi untuk hitung kata dari HTML
const countWordsFromHTML = (html) => {
    if (!html) return 0;
    // Strip HTML tags dan hitung kata
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
    const words = text.split(/\s+/).filter(Boolean);
    return words.length;
};

const EditScreen = ({ route, navigation }) => {
    const { content: initialContent } = route.params; // Data dari CreativeScreen/ArchiveScreen
    const { theme, COLORS } = useTheme();
    const richText = useRef(null);
    
    // State untuk input data konten
    const [title, setTitle] = useState(initialContent.title || '');
    const [content, setContent] = useState(initialContent.fill || '');
    const [category, setCategory] = useState(initialContent.category || CATEGORIES[0]);
    const [coverImage, setCoverImage] = useState(initialContent.cover_image || null);
    const [loading, setLoading] = useState(false);
    const [wordCount, setWordCount] = useState(0); // Word counter

    const isDark = theme.background === COLORS.darkest;

    // Fix: Load initial content ke RichEditor setelah component mount
    useEffect(() => {
        console.log("=== USEEFFECT TRIGGERED ===");
        console.log("📦 Initial Content ID:", initialContent.id_content);
        console.log("📝 Initial Content Fill Length:", initialContent.fill?.length || 0);
        console.log("📄 Initial Content Fill Preview:", initialContent.fill?.substring(0, 100));
        
        // Timeout untuk memastikan RichEditor sudah ter-render
        const timer = setTimeout(() => {
            if (richText.current) {
                if (initialContent.fill && initialContent.fill.trim() !== '') {
                    console.log("✅ Setting content to editor...");
                    try {
                        richText.current.setContentHTML(initialContent.fill);
                        setContent(initialContent.fill);
                        // Initialize word count
                        const words = countWordsFromHTML(initialContent.fill);
                        setWordCount(words);
                        console.log("✅ Content loaded successfully! Word count:", words);
                    } catch (error) {
                        console.error("❌ Error loading content:", error);
                    }
                } else {
                    console.log("⚠️ No content to load (empty or null)");
                }
            } else {
                console.log("❌ richText.current is null!");
            }
        }, 500); // Tambah delay jadi 500ms untuk stabilitas

        return () => clearTimeout(timer);
    }, [initialContent.id_content]); // Ganti dependency ke id_content supaya lebih reliable

    // --- FUNGSI PILIH GAMBAR SAMPUL ---
    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Kami membutuhkan akses ke galeri untuk memilih gambar sampul.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'], // Update: MediaTypeOptions deprecated, use array
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
        });

        if (!result.canceled) {
            setCoverImage(result.assets[0].uri);
        }
    };

    // --- FUNGSI UPLOAD GAMBAR KE SUPABASE STORAGE ---
    const uploadImage = async (imageUri) => {
        try {
            const fileName = `cover_${Date.now()}.jpg`;
            const filePath = `covers/${fileName}`;
            
            // Konversi URI ke ArrayBuffer untuk React Native
            const fileData = await fetch(imageUri);
            const fileBlob = await fileData.arrayBuffer();
            
            const { data, error } = await supabase.storage
                .from('content-covers')
                .upload(filePath, fileBlob, {
                    contentType: 'image/jpeg',
                    upsert: false
                });
            
            if (error) throw error;
            
            const { data: urlData } = supabase.storage
                .from('content-covers')
                .getPublicUrl(filePath);
            
            return urlData.publicUrl;
        } catch (error) {
            console.error("Upload Image Error:", error);
            throw new Error('Gagal upload gambar: ' + error.message);
        }
    };

    // --- FUNGSI UPDATE ---
    const handleUpdate = async (newStatus = null) => {
        // ⚠️ PENTING: Ambil konten dari RichEditor langsung!
        let finalContent = content;
        if (richText.current) {
            finalContent = await richText.current.getContentHtml();
            console.log("📝 Content from RichEditor.getContentHtml():", finalContent?.substring(0, 100) + "...");
        }
        
        if (!title.trim() || !finalContent.trim()) {
            Alert.alert("Error", "Judul dan konten wajib diisi.");
            return;
        }
        if (!category) {
            Alert.alert("Error", "Jenis Karya Sastra (Kategori) wajib dipilih.");
            return;
        }

        setLoading(true);
        try {
            console.log("🔄 EditScreen - Starting update...");
            console.log("📝 Content to save:", finalContent.substring(0, 100) + "...");
            console.log("📄 Title:", title);
            console.log("📚 Category:", category);
            console.log("🆔 Content ID:", initialContent.id_content);
            
            // Upload gambar sampul jika ada perubahan (URI lokal)
            let coverImageUrl = coverImage;
            if (coverImage && coverImage.startsWith('file://')) {
                console.log("📤 Uploading new cover image...");
                coverImageUrl = await uploadImage(coverImage);
            }
            
            const updates: any = {
                title: title.trim(),
                fill: finalContent.trim(), // ✅ Pakai finalContent dari getContentHtml()
                category,
                cover_image: coverImageUrl,
            };

            // Update status jika ada (misal dari draft ke published)
            if (newStatus) {
                updates.status = newStatus;
                console.log("📌 Updating status to:", newStatus);
            }

            console.log("📦 Updates object:", updates);
            
            const result = await updateContent(initialContent.id_content, updates);
            
            console.log("✅ Update successful!", result);
            
            const statusMsg = newStatus === 'published' ? 'dan dipublikasikan' : '';
            Alert.alert("Berhasil!", `Karya "${title}" berhasil diperbarui ${statusMsg}!`);
            navigation.goBack();

        } catch (error) {
            console.error("❌ ERROR Update:", error);
            console.error("❌ Error details:", JSON.stringify(error, null, 2));
            Alert.alert("Gagal Update", error.message || JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    };

    // --- FUNGSI PUBLISH (untuk draft) ---
    const handlePublish = () => {
        Alert.alert(
            "Publikasikan Karya",
            `Publikasikan "${title}"?\n\nKarya akan langsung bisa dilihat pembaca.`,
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Publikasikan",
                    onPress: () => handleUpdate('published')
                }
            ]
        );
    };

    const inputStyle = [styles.input, { 
        backgroundColor: isDark ? COLORS.dark : COLORS.white, 
        color: theme.text, 
        borderColor: theme.accent 
    }];
    const pickerStyle = isDark ? { color: COLORS.light, backgroundColor: COLORS.dark } : { color: COLORS.darkest, backgroundColor: COLORS.white };

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            {/* Header Konsisten dengan Beranda */}
            <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Karya</Text>
                <View style={{ width: 24 }} />
            </View>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
            <ScrollView 
                contentContainerStyle={styles.scrollContent} 
                style={[styles.container, { backgroundColor: theme.background }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={true}
            >
                {/* Input Judul */}
                <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📝 JUDUL KARYA</Text>
                <TextInput 
                    style={[inputStyle, styles.titleInput, {color: theme.text}]} 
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
                <Text style={[styles.wordCounter, { color: theme.text }]}>
                    {title.trim().split(/\s+/).filter(Boolean).length}/20 kata
                </Text>
                
                {/* UPLOAD GAMBAR SAMPUL */}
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
                
                {/* DROPDOWN PEMILIHAN KATEGORI */}
                <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📚 JENIS KARYA SASTRA</Text>
                <View style={[styles.pickerContainer, { 
                    borderColor: COLORS.primary,
                    backgroundColor: isDark ? COLORS.dark : COLORS.white 
                }]}>
                    <Picker
                        selectedValue={category}
                        onValueChange={(itemValue) => setCategory(itemValue)}
                        style={[styles.picker, pickerStyle]}
                        dropdownIconColor={theme.text}
                    >
                        {CATEGORIES.map(cat => (
                            <Picker.Item key={cat} label={cat} value={cat} />
                        ))}
                    </Picker>
                </View>
                
                {/* RICH TEXT EDITOR */}
                <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>✍️ ISI KARYA (Editor Teks)</Text>
                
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
                
                <RichEditor
                    ref={richText}
                    onChange={(html) => {
                        console.log("📝 RichEditor onChange triggered, length:", html?.length || 0);
                        const words = countWordsFromHTML(html);
                        if (words <= 5000) {
                            setContent(html);
                            setWordCount(words);
                        } else {
                            Alert.alert("Batas Konten", "Konten maksimal 5000 kata!");
                        }
                    }}
                    placeholder="Mulai menulis karya Anda di sini..."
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
                
                {/* Word Counter Display */}
                <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.text }]}>
                    {wordCount}/5000 kata
                </Text>
                
                {/* Tombol Aksi */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity 
                        style={[styles.button, styles.updateButton, loading && styles.buttonDisabled]} 
                        onPress={() => handleUpdate()}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="save" size={20} color={COLORS.white} />
                                <Text style={styles.buttonText}>  Simpan Perubahan</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    
                    {initialContent.status === 'draft' && (
                        <TouchableOpacity 
                            style={[styles.button, styles.publishButton]} 
                            onPress={handlePublish}
                            disabled={loading}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
                                <Text style={styles.buttonText}>  Simpan & Publikasikan</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    
                    {initialContent.status === 'archived' && (
                        <TouchableOpacity 
                            style={[styles.button, styles.publishButton]} 
                            onPress={handlePublish}
                            disabled={loading}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
                                <Text style={styles.buttonText}>  Pulihkan & Publikasikan</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                </View>
                
            </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

// --- STYLESHEET ---
const COLORS_CONST = { 
    primary: '#A53860', 
    darkest: '#3A0519', 
    light: '#EF88AD', 
    dark: '#670D2F', 
    white: '#FFFFFF', 
    gray: '#CCCCCC' 
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50, // Tambah padding top agar tidak terlalu keatas
        paddingBottom: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFF',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100, // Fix: Tambah padding bawah agar tombol terlihat
        flexGrow: 1,
    },
    
    // Section labels
    sectionLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        marginTop: 5,
        letterSpacing: 0.5,
    },
    
    // Input Judul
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
    
    // Dropdown Picker Styles
    pickerContainer: {
        borderWidth: 2,
        borderRadius: 10,
        marginBottom: 20,
        overflow: 'hidden',
        minHeight: 55,
        justifyContent: 'center',
    },
    picker: {
        width: '100%',
        height: 55,
    },
    
    // Image Picker Styles dengan border putus-putus
    imagePickerButton: {
        borderWidth: 2,
        borderRadius: 10,
        borderStyle: 'dashed', // Border putus-putus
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
    
    // Rich Text Editor Styles
    richToolbar: {
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        borderWidth: 2,
        borderBottomWidth: 1,
        minHeight: 50,
        paddingHorizontal: 8,
    },
    richEditor: {
        height: 200, // Fix: Height tetap 200px agar tombol terlihat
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

    // Button Container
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
    updateButton: {
        backgroundColor: COLORS_CONST.dark,
    },
    publishButton: {
        backgroundColor: COLORS_CONST.primary,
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

export default EditScreen;
