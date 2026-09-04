import React, { useContext } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, StatusBar, Platform } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 🔥 FIX: Har phone ka notch handle karega
import { ThemeContext } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';

const PostDetailScreen = ({ route, navigation }: any) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const { post } = route.params;
  const insets = useSafeAreaInsets(); // 🔥 FIX: Device ke safe padding calculate kar raha hai

  if (!post) return null;

  const getTypeColor = (type: string) => {
    if (type === 'Alert') return '#EF4444';
    if (type === 'Event') return '#8B5CF6';
    return theme.primary;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Translucent StatusBar taaki image immersive lage */}
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor="transparent" translucent={true} />
      
      {/* Floating Back Button */}
      <TouchableOpacity 
        onPress={() => navigation.goBack()} 
        style={[
          styles.backBtn, 
          { 
            backgroundColor: theme.surface, 
            top: Math.max(insets.top + 10, 20) // 🔥 FIX: Hamesha notch aur status bar ke neeche safe rahega
          }
        ]} 
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="arrow-left" size={24} color={theme.textMain} />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Hero Image */}
        {post.mediaUrl ? (
          <Image source={{ uri: post.mediaUrl }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={{ height: insets.top + 60 }} /> // 🔥 FIX: Bina image ke margin automatically notch ke hisab se set hoga
        )}
        
        {/* Solid background aur Conditional Margin */}
        <View style={[
          styles.contentBody, 
          { 
            backgroundColor: theme.background, 
            marginTop: post.mediaUrl ? -24 : 0 
          }
        ]}>
          
          {/* Tags & Date Row */}
          <View style={styles.metaRow}>
            <View style={[styles.badge, { backgroundColor: getTypeColor(post.type) + '15', borderColor: getTypeColor(post.type) + '50' }]}>
              <Text style={[styles.badgeText, { color: getTypeColor(post.type) }]}>{post.type}</Text>
            </View>
            <Text style={[styles.dateText, { color: theme.textMuted }]}>
              {new Date(post.createdAt).toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: theme.textMain }]}>{post.title}</Text>
          
          {/* Event Date Highlight (If Event) */}
          {post.type === 'Event' && post.eventDate && (
            <View style={styles.eventDateBox}>
              <MaterialCommunityIcons name="calendar-star" size={28} color="#8B5CF6" />
              <View style={{ marginLeft: 16 }}>
                <Text style={{ fontSize: 12, color: '#8B5CF6', fontWeight: 'bold', textTransform: 'uppercase' }}>Event Schedule</Text>
                <Text style={{ fontSize: 16, color: theme.textMain, fontWeight: '700', marginTop: 2 }}>
                  {new Date(post.eventDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          
          {/* Description */}
          <Text style={[styles.description, { color: theme.textMuted }]}>{post.description}</Text>
          
          {/* Author */}
          {post.createdBy && (
            <View style={[styles.authorBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <MaterialCommunityIcons name="shield-account" size={20} color={theme.primary} />
              <Text style={[styles.authorText, { color: theme.textMuted }]}>
                Posted by <Text style={{ color: theme.textMain, fontWeight: '700' }}>{post.createdBy.name}</Text>
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  
  // 🔥 FIX: Top position ab inline styles mein dynamic hai (insets se calc ho rahi hai)
  backBtn: { 
    position: 'absolute', 
    left: 16, 
    zIndex: 10, 
    padding: 10, 
    borderRadius: 20, 
    elevation: 5, 
    shadowColor: '#000', 
    shadowOpacity: 0.2, 
    shadowRadius: 4 
  },
  
  heroImage: { width: '100%', height: 320, backgroundColor: '#E5E7EB' }, // Thoda lamba kiya taaki immersive lage
  
  contentBody: { 
    padding: 24, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24 
  },
  
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  badgeText: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  dateText: { fontSize: 13, fontWeight: '600', marginLeft: 12 },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 20, lineHeight: 34 },
  eventDateBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#8B5CF615', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#8B5CF640', marginBottom: 20 },
  divider: { height: 1, marginBottom: 20 },
  description: { fontSize: 16, lineHeight: 26, fontWeight: '400' },
  authorBox: { flexDirection: 'row', alignItems: 'center', marginTop: 30, padding: 16, borderRadius: 12, borderWidth: 1 },
  authorText: { fontSize: 14, marginLeft: 10 }
});

export default PostDetailScreen;