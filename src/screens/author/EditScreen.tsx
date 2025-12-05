import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert, ActivityIndicator, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from './../../context/ThemeContext';
import { updateContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';
import { addPointsForUpdate } from '../../services/gamificationService';



// Daftar jenis konten
const JENIS_LIST = ['Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

// FUNGSI: Hitung jumlah kata dari HTML
const countWordsFromHTML = (html) => {
    if (!html) return 0;

    // Hapus tag HTML
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();

    // Split jadi array kata
    const words = text.split(/\s+/).filter(Boolean);

    return words.length;
};


const EditScreen = ({ route, navigation }) => {
    const { content: initialContent } = route.params;  // Data konten yang mau diedit
    const { theme, COLORS } = useTheme();
    const richText = useRef(null);  // Referensi Rich Text Editor

    // State untuk data konten
    const [title, setTitle] = useState(initialContent.title || '');
    const [content, setContent] = useState(initialContent.fill || '');
    const [jenis, setJenis] = useState(initialContent.jenis || JENIS_LIST[0]);
    const [coverImage, setCoverImage] = useState(initialContent.cover_image || null);
    const [loading, setLoading] = useState(false);
    const [wordCount, setWordCount] = useState(0); 

    const isDark = theme.background === COLORS.darkest;

    // HOOK: Load konten ke editor saat pertama buka
    useEffect(() => {
        console.log("=== USEEFFECT TRIGGERED ===");
        console.log("📦 Initial Content ID:", initialContent.id_content);
        console.log("📝 Initial Content Fill Length:", initialContent.fill?.length || 0);
        console.log("📄 Initial Content Fill Preview:", initialContent.fill?.substring(0, 100));

        // Delay 500ms untuk pastikan editor sudah siap
        const timer = setTimeout(() => {
            if (richText.current) {
                if (initialContent.fill && initialContent.fill.trim() !== '') {
                    console.log("✅ Setting content to editor...");
                    try {
                        // Set konten HTML ke editor
                        richText.current.setContentHTML(initialContent.fill);
                        setContent(initialContent.fill);

                        // Hitung jumlah kata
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
        }, 500); 

        return () => clearTimeout(timer);
    }, [initialContent.id_content]); 

    // FUNGSI: Pilih gambar cover baru dari galeri
    const pickImage = async () => {
        // Minta izin akses galeri
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Kami membutuhkan akses ke galeri untuk memilih gambar sampul.');
            return;
        }

        // Buka galeri
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'], 
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
        });

        // Kalau gambar dipilih, simpan URI-nya
        if (!result.canceled) {
            setCoverImage(result.assets[0].uri);
        }
    };

    // FUNGSI: Upload gambar ke Supabase Storage
    const uploadImage = async (imageUri) => {
        try {
            // Buat nama file unik
            const fileName = `cover_${Date.now()}.jpg`;
            const filePath = `covers/${fileName}`;

            // Convert image URI jadi blob
            const fileData = await fetch(imageUri);
            const fileBlob = await fileData.arrayBuffer();

            // Upload ke Supabase
            const { data, error } = await supabase.storage
                .from('content-covers')
                .upload(filePath, fileBlob, {
                    contentType: 'image/jpeg',
                    upsert: false
                });

            if (error) throw error;

            // Ambil URL publik gambar
            const { data: urlData } = supabase.storage
                .from('content-covers')
                .getPublicUrl(filePath);

            return urlData.publicUrl;
        } catch (error) {
            console.error("Upload Image Error:", error);
            throw new Error('Gagal upload gambar: ' + error.message);
        }
    };

    // HANDLER: Update konten
    const handleUpdate = async (newStatus = null) => {
        // Ambil konten terbaru dari editor
        let finalContent = content;
        if (richText.current) {
            finalContent = await richText.current.getContentHtml();
            console.log("📝 Content from RichEditor.getContentHtml():", finalContent?.substring(0, 100) + "...");
        }

        // Validasi judul dan konten
        if (!title.trim() || !finalContent.trim()) {
            Alert.alert("Error", "Judul dan konten wajib diisi.");
            return;
        }
        if (!jenis) {
            Alert.alert("Error", "Jenis Karya Sastra wajib dipilih.");
            return;
        }

        setLoading(true);

        try {
            console.log("🔄 EditScreen - Starting update...");
            console.log("📝 Content to save:", finalContent.substring(0, 100) + "...");
            console.log("📄 Title:", title);
            console.log("📚 Jenis:", jenis);
            console.log("🆔 Content ID:", initialContent.id_content);

            // Upload gambar sampul baru (kalau ada)
            let coverImageUrl = coverImage;
            if (coverImage && coverImage.startsWith('file://')) {
                console.log("📤 Uploading new cover image...");
                coverImageUrl = await uploadImage(coverImage);
            }

            // Siapkan data update
            const updates: any = {
                title: title.trim(),
                fill: finalContent.trim(), 
                jenis,
                cover_image: coverImageUrl,
            };

            // Kalau ada perubahan status (publish/draft)
            if (newStatus) {
                updates.status = newStatus;
                console.log("📌 Updating status to:", newStatus);
            }

            console.log("📦 Updates object:", updates);

            // Kirim update ke database
            const result = await updateContent(initialContent.id_content, updates);
            console.log("✅ Update successful!", result);

            // Tambah poin untuk memperbaiki draft
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user?.id) {
                await addPointsForUpdate(session.user.id);
            }

            navigation.goBack();

        } catch (error) {
            console.error("❌ ERROR Update:", error);
            console.error("❌ Error details:", JSON.stringify(error, null, 2));
            Alert.alert("Gagal Update", error.message || JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    };

    // HANDLER: Publikasikan karya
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
            {/* Floating Back Button */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Scripto Text */}
            <Text style={styles.scriptoText}>Scripto</Text>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView 
                    contentContainerStyle={styles.scrollContent} 
                    style={[styles.container, { backgroundColor: theme.background }]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Input Judul */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Judul karya</Text>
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
                    <Text style={[styles.wordCounter, { color: theme.accent }]}>
                        {title.trim().split(/\s+/).filter(Boolean).length}/20 kata
                    </Text>

                    {/* Upload Gambar Sampul */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Gambar sampul (Opsional)</Text>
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

                    {/* Pilih Jenis */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Jenis karya</Text>
                    <View style={[styles.pickerContainer, { 
                        borderColor: COLORS.primary,
                        backgroundColor: isDark ? COLORS.dark : COLORS.white 
                    }]}>
                        <Picker
                            selectedValue={jenis}
                            onValueChange={(itemValue) => setJenis(itemValue)}
                            style={[styles.picker, pickerStyle]}
                            dropdownIconColor={theme.text}
                        >
                            {JENIS_LIST.map(item => (
                                <Picker.Item key={item} label={item} value={item} />
                            ))}
                        </Picker>
                    </View>

                    {/* Rich Text Editor untuk Konten */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Isi karya (Editor teks)</Text>
                    
                    {/* Toolbar untuk formatting */}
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
                            console.log("📝 RichEditor onChange triggered, length:", html?.length || 0);
                            // Hitung jumlah kata dari HTML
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

                    {/* Counter kata */}
                    <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.accent }]}>
                        {wordCount}/5000 kata
                    </Text>

                    {/* Tombol Aksi */}
                    <View style={styles.buttonContainer}>
                        {/* Tombol Simpan */}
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
                                    <Text style={styles.buttonText}>Simpan perubahan</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        {/* Tombol Publikasikan (hanya untuk draft) */}
                        {initialContent.status === 'draft' && (
                            <TouchableOpacity 
                                style={[styles.button, styles.publishButton]} 
                                onPress={handlePublish}
                                disabled={loading}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
                                    <Text style={styles.buttonText}>Simpan & publikasikan</Text>
                                </View>
                            </TouchableOpacity>
                        )}

                        {/* Tombol Pulihkan & Publikasikan (untuk archived) */}
                        {initialContent.status === 'archived' && (
                            <TouchableOpacity 
                                style={[styles.button, styles.publishButton]} 
                                onPress={handlePublish}
                                disabled={loading}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
                                    <Text style={styles.buttonText}>Pulihkan & publikasikan</Text>
                                </View>
                            </TouchableOpacity>
                        )}
                    </View>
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
    container: { flex: 1 },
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
        color: '#A53860',
        zIndex: 10,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 100,
        paddingBottom: 100, 
        flexGrow: 1,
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
    input: {
        borderWidth: 2,
        paddingHorizontal: 12,
        borderRadius: 10,
        fontSize: 16,
    },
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
        marginBottom: 10,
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
        marginLeft: 8,
    },
    buttonDisabled: {
        backgroundColor: COLORS_CONST.light,
        opacity: 0.6,
    },
});
export default EditScreen;
