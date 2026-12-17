import React, { useState, useContext, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert,
  Image,
  StatusBar,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, CameraOptions } from 'react-native-image-picker';
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors, getCardElevation } from '../../theme/colors';
import { CollapsibleHeader, useCollapsibleHeader } from '../../components/CollapsibleHeader';
import { useRequestEntry } from '../../hooks/useVisitor';
import api from '../../services/api';

const NAME_MIN = 2;
const NAME_MAX = 255;
const PURPOSE_MAX = 150;
const VEHICLE_MAX = 20;
const MAX_PHOTO_SIZE = 50 * 1024 * 1024; // 50MB (uploadMiddleware.js limit)

const VISITOR_TYPES = [
  { label: 'Delivery', icon: 'bike-fast' },
  { label: 'Guest', icon: 'account-group-outline' },
  { label: 'Cab', icon: 'car-outline' },
  { label: 'Service', icon: 'tools' },
  { label: 'Other', icon: 'account-question-outline' },
];

const AddVisitorScreen = ({ navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();
  const { translateY, scrollHandler, contentTopPadding } = useCollapsibleHeader();

  const [formData, setFormData] = useState({
    visitorType: 'Delivery',
    purpose: '',
    phone: '',
    vehicleNo: '',
    tower: '',
    floor: '',
    flatNo: '',
  });

  // Multiple Names (Chips) handle karne ke liye
  const [namesList, setNamesList] = useState<string[]>([]);
  const [currentName, setCurrentName] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [photo, setPhoto] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const skipNextSearchRef = useRef(false);

  const { mutate: requestEntry, isPending } = useRequestEntry(() => navigation.goBack());

  // Flat suggestions logic
  useEffect(() => {
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    const fetchSuggestions = async () => {
      if (!formData.tower.trim() && !formData.flatNo.trim() && !formData.floor.trim()) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }
      setIsSearching(true);
      try {
        const res = await api.get(`/visitors/society-flats`, {
          params: {
            tower: formData.tower.trim(),
            floor: formData.floor.trim(),
            flatNo: formData.flatNo.trim(),
          },
        });
        setSuggestions(res.data?.data?.residents || []);
        setShowSuggestions(true);
      } catch (err) {
        console.log('Error fetching flat suggestions', err);
      } finally {
        setIsSearching(false);
      }
    };

    const delay = setTimeout(() => {
      fetchSuggestions();
    }, 500);

    return () => clearTimeout(delay);
  }, [formData.tower, formData.floor, formData.flatNo]);

  const handleSelectResident = (resident: any) => {
    skipNextSearchRef.current = true;
    setFormData((prev) => ({
      ...prev,
      tower: resident.tower || '',
      floor: resident.floor || '',
      flatNo: resident.flatNo || '',
    }));
    setShowSuggestions(false);
  };

  const handleTakePhoto = () => {
    const options: CameraOptions = { mediaType: 'photo', quality: 0.6, cameraType: 'back' };
    launchCamera(options, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert('Camera Error', response.errorMessage || 'Failed to open camera');
        return;
      }
      if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];

        if (asset.fileSize && asset.fileSize > MAX_PHOTO_SIZE) {
          Alert.alert('Photo Too Large', 'Maximum allowed photo size is 50MB.');
          return;
        }

        const filename = asset.fileName || asset.uri?.split('/').pop() || '';
        const ext = filename.includes('.') ? filename.split('.').pop()?.toLowerCase() : '';
        if (ext && !['jpg', 'jpeg', 'png'].includes(ext)) {
          Alert.alert('Unsupported Format', 'Only JPG, JPEG, and PNG images are allowed.');
          return;
        }

        setPhoto(asset);
      }
    });
  };

  // Name add karna (Chip)
  const handleAddName = () => {
    const trimmed = currentName.trim();
    if (!trimmed) return;

    const candidateNames = [...namesList, trimmed].join(', ');
    if (candidateNames.length > NAME_MAX) {
      Alert.alert(
        'Character Limit Reached',
        `Combined visitor names cannot exceed ${NAME_MAX} characters.`
      );
      return;
    }

    setNamesList([...namesList, trimmed]);
    setCurrentName('');
  };

  // Name remove karna
  const handleRemoveName = (index: number) => {
    setNamesList(namesList.filter((_, i) => i !== index));
  };

  // Name edit karna
  const handleEditName = (index: number) => {
    setCurrentName(namesList[index]);
    setNamesList(namesList.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const finalNames = [...namesList];
    if (currentName.trim() !== '') {
      finalNames.push(currentName.trim());
    }

    const nameString = finalNames.join(', ').trim();
    const trimmedFlatNo = formData.flatNo.trim();

    if (!photo) {
      Alert.alert('Photo Required', 'Please capture a visitor photo for gate verification.');
      return;
    }

    if (!nameString) {
      Alert.alert('Missing Name', 'Please enter at least one visitor name.');
      return;
    }

    if (nameString.length < NAME_MIN) {
      Alert.alert(
        'Invalid Name',
        `Visitor name must be at least ${NAME_MIN} characters long.`
      );
      return;
    }

    if (nameString.length > NAME_MAX) {
      Alert.alert(
        'Names Too Long',
        `Visitor names cannot exceed ${NAME_MAX} characters.`
      );
      return;
    }

    if (!trimmedFlatNo) {
      Alert.alert('Missing Flat Number', 'Flat number is required to register a visitor.');
      return;
    }

    const trimmedPurpose = formData.purpose.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedVehicleNo = formData.vehicleNo.trim().toUpperCase();
    const trimmedTower = formData.tower.trim();
    const trimmedFloor = formData.floor.trim();

    if (trimmedPurpose.length > PURPOSE_MAX) {
      Alert.alert('Purpose Too Long', `Purpose cannot exceed ${PURPOSE_MAX} characters.`);
      return;
    }

    // Phone optional hai, par agar enter kiya hai toh backend minlength: 10 & maxlength: 15 check hoga
    if (trimmedPhone.length > 0 && !/^\d{10,15}$/.test(trimmedPhone)) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10 to 15 digit phone number.');
      return;
    }

    if (trimmedVehicleNo.length > VEHICLE_MAX) {
      Alert.alert(
        'Invalid Vehicle Number',
        `Vehicle number cannot exceed ${VEHICLE_MAX} characters.`
      );
      return;
    }

    const payload = new FormData();
    payload.append('name', nameString);
    payload.append('visitorType', formData.visitorType);
    payload.append('flatNo', trimmedFlatNo);

    // Optional fields sirf tabhi append karo jab non-empty hon
    if (trimmedPurpose) payload.append('purpose', trimmedPurpose);
    if (trimmedPhone) payload.append('phone', trimmedPhone);
    if (trimmedVehicleNo) payload.append('vehicleNo', trimmedVehicleNo);
    if (trimmedTower) payload.append('tower', trimmedTower);
    if (trimmedFloor) payload.append('floor', trimmedFloor);

    payload.append('photo', {
      uri: Platform.OS === 'ios' ? photo.uri.replace('file://', '') : photo.uri,
      name: photo.fileName || `visitor_${Date.now()}.jpg`,
      type: photo.type || 'image/jpeg',
    } as any);

    requestEntry(payload as any);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.surface}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <CollapsibleHeader
          title="New Gate Entry"
          subtitle="Capture visitor details for approval"
          onBack={() => !isPending && navigation.goBack()}
          translateY={translateY}
        />

        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.scrollContent, { paddingTop: contentTopPadding }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Visitor Photo (Mandatory on Guard Screen) */}
          <Text style={styles.sectionLabel}>Visitor Photo *</Text>
          <TouchableOpacity
            style={[styles.photoBtn, photo && styles.photoBtnFilled]}
            onPress={handleTakePhoto}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {photo ? (
              <>
                <Image source={{ uri: photo.uri }} style={styles.previewImage} />
                <View style={styles.retakeBadge}>
                  <MaterialCommunityIcons name="camera-retake-outline" size={15} color="#FFFFFF" />
                  <Text style={styles.retakeText}>Retake</Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.cameraIconCircle}>
                  <MaterialCommunityIcons
                    name="camera-plus-outline"
                    size={28}
                    color={theme.primary}
                  />
                </View>
                <Text style={styles.photoText}>Capture Visitor Photo</Text>
                <Text style={styles.photoSubText}>Mandatory for gate verification</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Visitor Type (Mandatory) */}
          <Text style={styles.sectionLabel}>Visitor Type *</Text>
          <View style={styles.chipContainer}>
            {VISITOR_TYPES.map((item) => {
              const isSelected = formData.visitorType === item.label;
              return (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.chip,
                    isSelected && {
                      backgroundColor: theme.primary,
                      borderColor: theme.primary,
                    },
                  ]}
                  onPress={() => setFormData({ ...formData, visitorType: item.label })}
                  disabled={isPending}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={16}
                    color={isSelected ? '#FFFFFF' : theme.textMuted}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.chipText, isSelected && { color: '#FFFFFF' }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Multiple Names Tags / Chips (Mandatory: 2–255 chars total) */}
          <Text style={styles.sectionLabel}>Visitor Names *</Text>

          {namesList.length > 0 && (
            <View style={styles.namesWrapper}>
              {namesList.map((name, index) => (
                <View key={index} style={styles.nameChip}>
                  <TouchableOpacity
                    onPress={() => handleEditName(index)}
                    activeOpacity={0.6}
                    disabled={isPending}
                  >
                    <Text style={styles.nameChipText}>{name}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleRemoveName(index)}
                    style={styles.removeIcon}
                    disabled={isPending}
                  >
                    <MaterialCommunityIcons name="close" size={14} color={theme.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <View
            style={[
              styles.inputContainer,
              styles.nameInputRow,
              focusedField === 'name' && { borderColor: theme.primary, borderWidth: 1.5 },
            ]}
          >
            <MaterialCommunityIcons
              name="account-outline"
              size={20}
              color={focusedField === 'name' ? theme.primary : theme.iconMuted}
              style={{ marginRight: 10 }}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Enter visitor name (tap + for multiple)"
              placeholderTextColor={theme.textMuted}
              value={currentName}
              onChangeText={setCurrentName}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              onSubmitEditing={handleAddName}
              returnKeyType="done"
              maxLength={NAME_MAX}
              editable={!isPending}
            />
            <TouchableOpacity
              style={styles.addNameBtn}
              onPress={handleAddName}
              disabled={isPending}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="plus" size={20} color={theme.primary} />
            </TouchableOpacity>
          </View>

          {/* Additional Details (All Optional) */}
          <Text style={styles.sectionLabel}>Additional Details (Optional)</Text>
          {[
            {
              key: 'purpose',
              placeholder: 'Purpose of visit (Optional)',
              icon: 'text-box-outline',
              keyboard: 'default',
              maxLength: PURPOSE_MAX,
            },
            {
              key: 'phone',
              placeholder: 'Phone Number (Optional)',
              icon: 'phone-outline',
              keyboard: 'phone-pad',
              maxLength: 15,
            },
            {
              key: 'vehicleNo',
              placeholder: 'Vehicle Number (Optional)',
              icon: 'car-info',
              keyboard: 'default',
              maxLength: VEHICLE_MAX,
            },
          ].map((item) => {
            const isFocused = focusedField === item.key;
            return (
              <View
                key={item.key}
                style={[
                  styles.inputContainer,
                  styles.iconInputRow,
                  isFocused && { borderColor: theme.primary, borderWidth: 1.5 },
                ]}
              >
                <MaterialCommunityIcons
                  name={item.icon}
                  size={19}
                  color={isFocused ? theme.primary : theme.iconMuted}
                  style={{ marginRight: 10 }}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder={item.placeholder}
                  placeholderTextColor={theme.textMuted}
                  value={(formData as any)[item.key]}
                  onChangeText={(text) => setFormData({ ...formData, [item.key]: text })}
                  onFocus={() => setFocusedField(item.key)}
                  onBlur={() => setFocusedField(null)}
                  keyboardType={item.keyboard as any}
                  autoCapitalize={item.key === 'vehicleNo' ? 'characters' : 'sentences'}
                  maxLength={item.maxLength}
                  editable={!isPending}
                />
              </View>
            );
          })}

          {/* Destination Details (Flat No Mandatory; Tower & Floor Optional) */}
          <Text style={styles.sectionLabel}>Destination Details *</Text>
          <View style={{ zIndex: 10 }}>
            {[
              {
                key: 'tower',
                placeholder: 'Tower (e.g. A) (Optional)',
                icon: 'office-building-outline',
                caps: 'characters',
              },
              {
                key: 'floor',
                placeholder: 'Floor (e.g. Ground, 1st) (Optional)',
                icon: 'stairs',
                caps: 'words',
              },
              {
                key: 'flatNo',
                placeholder: 'Flat Number (e.g. 101) *',
                icon: 'home-outline',
                caps: 'characters',
              },
            ].map((item) => {
              const isFocused = focusedField === item.key;
              return (
                <View
                  key={item.key}
                  style={[
                    styles.inputContainer,
                    styles.iconInputRow,
                    isFocused && { borderColor: theme.primary, borderWidth: 1.5 },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={19}
                    color={isFocused ? theme.primary : theme.iconMuted}
                    style={{ marginRight: 10 }}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder={item.placeholder}
                    placeholderTextColor={theme.textMuted}
                    value={(formData as any)[item.key]}
                    onChangeText={(text) => setFormData({ ...formData, [item.key]: text })}
                    onFocus={() => {
                      setFocusedField(item.key);
                      setShowSuggestions(true);
                    }}
                    onBlur={() => setFocusedField(null)}
                    autoCapitalize={item.caps as any}
                    editable={!isPending}
                  />
                </View>
              );
            })}

            {showSuggestions &&
            (formData.tower.trim() || formData.flatNo.trim() || formData.floor.trim()) ? (
              <View style={styles.suggestionsContainer}>
                {isSearching ? (
                  <ActivityIndicator size="small" color={theme.primary} style={{ padding: 16 }} />
                ) : suggestions.length > 0 ? (
                  suggestions.map((resident, idx) => {
                    const addressLabel = [
                      resident.tower ? `Tower ${resident.tower}` : null,
                      resident.floor ? `Floor ${resident.floor}` : null,
                      `Flat ${resident.flatNo}`,
                    ]
                      .filter(Boolean)
                      .join(', ');

                    return (
                      <TouchableOpacity
                        key={resident._id}
                        style={[
                          styles.suggestionItem,
                          {
                            borderBottomColor: theme.border,
                            borderBottomWidth: idx === suggestions.length - 1 ? 0 : 1,
                          },
                        ]}
                        onPress={() => handleSelectResident(resident)}
                        activeOpacity={0.75}
                      >
                        <View style={styles.suggestionIconBox}>
                          <MaterialCommunityIcons
                            name="home-account"
                            size={20}
                            color={theme.primary}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.suggestionAddress}>{addressLabel}</Text>
                          <Text style={styles.suggestionName}>{resident.name}</Text>
                        </View>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={18}
                          color={theme.iconMuted}
                        />
                      </TouchableOpacity>
                    );
                  })
                ) : (
                  <Text style={styles.noSuggestionText}>No resident found for this address.</Text>
                )}
              </View>
            ) : null}
          </View>
        </Animated.ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity
            style={[styles.submitBtn, isPending && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <MaterialCommunityIcons
                  name="send-check-outline"
                  size={20}
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.submitBtnText}>SEND APPROVAL REQUEST</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const getStyles = (theme: ThemeColors) => {
  const cardElevation = getCardElevation(theme);

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 32 },

    sectionLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.7,
      marginBottom: 9,
      marginTop: 8,
      marginLeft: 2,
    },

    photoBtn: {
      backgroundColor: theme.surface,
      height: 155,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
      overflow: 'hidden',
    },
    photoBtnFilled: {
      borderStyle: 'solid',
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    cameraIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewImage: { width: '100%', height: '100%' },
    retakeBadge: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(15, 23, 42, 0.78)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      gap: 5,
    },
    retakeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
    photoText: { color: theme.primary, marginTop: 8, fontSize: 14, fontWeight: '800' },
    photoSubText: { color: theme.textMuted, fontSize: 11.5, marginTop: 2 },

    chipContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 20,
      marginRight: 8,
      marginBottom: 8,
    },
    chipText: { fontSize: 13, fontWeight: '700', color: theme.textMuted },

    inputContainer: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 12,
      paddingHorizontal: 14,
    },
    iconInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    input: {
      paddingVertical: Platform.OS === 'ios' ? 14 : 12,
      fontSize: 15,
      color: theme.textMain,
    },

    // NAMES CHIP STYLES
    namesWrapper: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
    nameChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primaryLight,
      borderWidth: 1,
      borderColor: theme.primary + '55',
      borderRadius: 20,
      paddingVertical: 6,
      paddingHorizontal: 12,
      marginRight: 8,
      marginBottom: 8,
    },
    nameChipText: { color: theme.primary, fontSize: 13.5, fontWeight: '700', marginRight: 6 },
    removeIcon: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: theme.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },

    nameInputRow: { flexDirection: 'row', alignItems: 'center', paddingRight: 8 },
    addNameBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },

    suggestionsContainer: {
      ...cardElevation,
      borderRadius: 14,
      marginTop: -4,
      marginBottom: 16,
      overflow: 'hidden',
      maxHeight: 240,
    },
    suggestionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 13,
    },
    suggestionIconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
    },
    suggestionAddress: { color: theme.textMain, fontWeight: '700', fontSize: 14 },
    suggestionName: { color: theme.textMuted, fontSize: 12.5, marginTop: 2 },
    noSuggestionText: {
      padding: 16,
      color: theme.textMuted,
      textAlign: 'center',
      fontSize: 13,
      fontStyle: 'italic',
    },

    footer: {
      paddingHorizontal: 18,
      paddingTop: 14,
      backgroundColor: theme.surface,
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
    },
    submitBtn: {
      flexDirection: 'row',
      backgroundColor: theme.primary,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28,
      shadowRadius: 8,
      elevation: 4,
    },
    submitBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15, letterSpacing: 0.6 },
  });
};

export default AddVisitorScreen;