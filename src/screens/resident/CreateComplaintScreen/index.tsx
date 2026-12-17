import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary, MediaType, ImageLibraryOptions } from 'react-native-image-picker';
import { ThemeContext } from '../../../context/ThemeContext';
import { getStyles } from './styles';
import { useCreateTicket, useCategories } from '../../../hooks/useResident';

const TITLE_MIN = 3;
const TITLE_MAX = 100;
const DESC_MIN = 10;
const DESC_MAX = 1000;
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

const CreateComplaintScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useContext(ThemeContext);
  const styles = getStyles(theme);

  const [formData, setFormData] = useState({ title: '', category: '', description: '' });
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [media, setMedia] = useState<any>(null);

  const { mutate: createTicket, isPending } = useCreateTicket(() => {
    navigation.goBack();
  });

  const { data: categoryData, isLoading: loadingCategories } = useCategories();
  const activeCategories = categoryData?.data?.departments?.filter((d: any) => d.isActive) || [];

  const pickMedia = () => {
    const options: ImageLibraryOptions = {
      mediaType: 'mixed' as MediaType,
      quality: 0.7,
      selectionLimit: 1,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode) {
        Alert.alert('Error', response.errorMessage || 'Something went wrong while picking media.');
        return;
      }
      if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];

        // 1. File Size Validation (Max 50MB)
        if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
          Alert.alert(
            'File Too Large',
            'The selected file is too large. Maximum allowed file size is 50MB.'
          );
          return;
        }

        // 2. File Format Validation (JPG, PNG, MP4, MOV)
        const filename = asset.fileName || asset.uri?.split('/').pop() || '';
        const ext = filename.includes('.') ? filename.split('.').pop()?.toLowerCase() : '';
        const allowedExtensions = ['jpg', 'jpeg', 'png', 'mp4', 'mov'];
        const allowedMimeTypes = [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'video/mp4',
          'video/quicktime',
        ];

        const isExtValid = ext ? allowedExtensions.includes(ext) : true;
        const isMimeValid = asset.type ? allowedMimeTypes.includes(asset.type.toLowerCase()) : true;

        if (!isExtValid || !isMimeValid) {
          Alert.alert(
            'Unsupported Format',
            'Please select a valid file. Only JPG, PNG images and MP4, MOV videos are allowed.'
          );
          return;
        }

        setMedia(asset);
      }
    });
  };

  const handleSubmit = () => {
    const trimmedTitle = formData.title.trim();
    const trimmedCategory = formData.category.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedTitle || !trimmedCategory || !trimmedDescription) {
      Alert.alert(
        'Incomplete Details',
        'Please fill out Title, Category, and Description before submitting.'
      );
      return;
    }

    if (trimmedTitle.length < TITLE_MIN) {
      Alert.alert(
        'Title Too Short',
        `Ticket title must be at least ${TITLE_MIN} characters long.`
      );
      return;
    }

    if (trimmedTitle.length > TITLE_MAX) {
      Alert.alert(
        'Title Too Long',
        `Ticket title cannot exceed ${TITLE_MAX} characters.`
      );
      return;
    }

    if (trimmedDescription.length < DESC_MIN) {
      Alert.alert(
        'Description Too Short',
        `Description must be at least ${DESC_MIN} characters long so we can understand the issue clearly.`
      );
      return;
    }

    if (trimmedDescription.length > DESC_MAX) {
      Alert.alert(
        'Description Too Long',
        `Description cannot exceed ${DESC_MAX} characters.`
      );
      return;
    }

    const payload = new FormData();
    payload.append('title', trimmedTitle);
    payload.append('category', trimmedCategory);
    payload.append('description', trimmedDescription);

    if (media && media.uri) {
      const localUri = media.uri;
      const filename = media.fileName || localUri.split('/').pop() || `upload_${Date.now()}.jpg`;

      let mimeType = media.type;
      if (!mimeType) {
        const ext = filename.split('.').pop()?.toLowerCase();
        if (ext === 'mp4') mimeType = 'video/mp4';
        else if (ext === 'mov') mimeType = 'video/quicktime';
        else if (ext === 'png') mimeType = 'image/png';
        else mimeType = 'image/jpeg';
      }

      payload.append('media', {
        uri: Platform.OS === 'ios' ? localUri.replace('file://', '') : localUri,
        name: filename,
        type: mimeType,
      } as any);
    }

    createTicket(payload);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            disabled={isPending}
          >
            <MaterialCommunityIcons name="arrow-left" size={28} color={theme.textMain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Request</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* TITLE INPUT (Mandatory: 3–100 chars) */}
          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <View style={styles.labelContainer}>
                <MaterialCommunityIcons name="format-title" size={18} color={theme.iconPrimary} />
                <Text style={styles.label}>Issue Title *</Text>
              </View>
              <Text style={styles.charCount}>
                {formData.title.trim().length}/{TITLE_MAX}
              </Text>
            </View>
            <TextInput
              style={[styles.input, focusedInput === 'title' && styles.inputFocused]}
              placeholder="e.g. Broken elevator glass (min 3 chars)"
              placeholderTextColor={theme.textMuted}
              onFocus={() => setFocusedInput('title')}
              onBlur={() => setFocusedInput(null)}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              value={formData.title}
              maxLength={TITLE_MAX}
              editable={!isPending}
            />
          </View>

          {/* DYNAMIC CATEGORY SELECTION (Mandatory) */}
          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <View style={styles.labelContainer}>
                <MaterialCommunityIcons name="tag-outline" size={18} color={theme.iconPrimary} />
                <Text style={styles.label}>Select Category *</Text>
              </View>
            </View>

            {loadingCategories ? (
              <ActivityIndicator
                color={theme.primary}
                style={{ alignSelf: 'flex-start', marginVertical: 10 }}
              />
            ) : (
              <View style={styles.chipContainer}>
                {activeCategories.map((cat: any) => {
                  const isSelected = formData.category === cat.name;
                  return (
                    <TouchableOpacity
                      key={cat._id}
                      style={[
                        styles.chip,
                        isSelected && {
                          backgroundColor: theme.primary,
                          borderColor: theme.primary,
                        },
                      ]}
                      onPress={() => setFormData({ ...formData, category: cat.name })}
                      activeOpacity={0.8}
                      disabled={isPending}
                    >
                      <Text style={[styles.chipText, isSelected && { color: '#FFFFFF' }]}>
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                {activeCategories.length === 0 && (
                  <Text style={{ color: theme.textMuted, fontStyle: 'italic', marginTop: 8 }}>
                    No categories available.
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* DESCRIPTION INPUT (Mandatory: 10–1000 chars) */}
          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <View style={styles.labelContainer}>
                <MaterialCommunityIcons
                  name="text-box-outline"
                  size={18}
                  color={theme.iconPrimary}
                />
                <Text style={styles.label}>Detailed Description *</Text>
              </View>
              <Text style={styles.charCount}>
                {formData.description.trim().length}/{DESC_MAX}
              </Text>
            </View>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                focusedInput === 'desc' && styles.inputFocused,
              ]}
              placeholder="Please explain the issue in detail (min 10 chars)..."
              placeholderTextColor={theme.textMuted}
              multiline
              textAlignVertical="top"
              onFocus={() => setFocusedInput('desc')}
              onBlur={() => setFocusedInput(null)}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              value={formData.description}
              maxLength={DESC_MAX}
              editable={!isPending}
            />
          </View>

          {/* MEDIA UPLOAD BUTTON (Optional) */}
          {media ? (
            <View style={styles.mediaSelectedRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.mediaInfo}
                disabled={isPending}
                onPress={pickMedia}
              >
                <MaterialCommunityIcons
                  name="check-circle"
                  size={24}
                  color={theme.status.resolved}
                />
                <Text
                  style={[styles.uploadBtnText, { color: theme.primary, flex: 1 }]}
                  numberOfLines={1}
                >
                  {media.fileName || 'Media Selected'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setMedia(null)}
                disabled={isPending}
                style={styles.removeMediaBtn}
              >
                <MaterialCommunityIcons name="close-circle" size={22} color={theme.textMuted} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.uploadBtn}
              disabled={isPending}
              onPress={pickMedia}
            >
              <MaterialCommunityIcons name="image-plus" size={24} color={theme.primary} />
              <Text style={styles.uploadBtnText}>Attach Image/Video (Optional)</Text>
            </TouchableOpacity>
          )}

          {/* Validation Helper Text */}
          <Text style={styles.helperText}>
            Max size: 50MB • Supported formats: JPG, PNG, MP4, MOV
          </Text>

          {/* SUBMIT BUTTON */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <MaterialCommunityIcons
                  name="send"
                  size={20}
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.submitBtnText}>SUBMIT TICKET</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreateComplaintScreen;