/* eslint-disable react-hooks/exhaustive-deps */
import CustomText from '@/components/CustomText';
import Header from '@/components/Header';
import { Colors } from '@/constants/Colors';
import { useCurrentRider } from '@/context/CurrentRiderProvider';
import { useTheme } from '@/context/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, getFirestore, serverTimestamp, updateDoc } from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface EditProfileProps {
  onClose: () => void;
}

const EditProfile: React.FC<EditProfileProps> = ({ onClose }) => {
  const { theme } = useTheme();
  const { rider } = useCurrentRider();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    vehicleType: '',
    vehicleNumber: '',
  });

  useEffect(() => {
    if (rider?.uid) {
      fetchRiderData();
    }
  }, [rider?.uid]);

  const fetchRiderData = async () => {
    try {
      setLoading(true);
      const db = getFirestore();
      const riderRef = doc(db, 'riders', rider?.uid as string);
      const riderDoc = await getDoc(riderRef);
      
      if (riderDoc.exists()) {
        const data = riderDoc.data();
        setFormData({
          name: data?.name || '',
          email: data?.email || '',
          phoneNumber: data?.phoneNumber || '',
          vehicleType: data?.vehicleType || '',
          vehicleNumber: data?.vehicleNumber || '',
        });
      }
    } catch (error) {
      console.error('Error fetching rider data:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    try {
      setSaving(true);
      const db = getFirestore();
      const riderRef = doc(db, 'riders', rider?.uid as string);
      
      await updateDoc(riderRef, {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        vehicleType: formData.vehicleType.trim(),
        vehicleNumber: formData.vehicleNumber.trim(),
        updatedAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: onClose }
      ]);
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors[theme].primary} />
          <CustomText style={[styles.loadingText, { color: Colors[theme].text }]}>
            Loading profile...
          </CustomText>
        </View>
      </View>
    );
  }

  return (
    <>
    <Header title='Edit Profile' />
    <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Picture Section */}
        <View style={[styles.profileSection, { backgroundColor: Colors[theme].secondary }]}>
          <View style={[styles.profileImage, { backgroundColor: Colors[theme].primary }]}>
            <CustomText style={styles.profileInitial}>
              {formData.name[0] || 'R'}
            </CustomText>
          </View>
          <CustomText style={[styles.profileLabel, { color: Colors[theme].text }]}>
            Profile Picture
          </CustomText>
          <CustomText style={[styles.profileSubtext, { color: Colors[theme].text }]}>
            Coming soon
          </CustomText>
        </View>

        {/* Form Fields */}
        <View style={styles.formSection}>
          {/* Personal Information */}
          <View style={styles.section}>
            <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
              Personal Information
            </CustomText>
            
            <View style={[styles.inputContainer, { backgroundColor: Colors[theme].secondary }]}>
              <View style={styles.inputHeader}>
                <Ionicons name="person-outline" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.inputLabel, { color: Colors[theme].text }]}>
                  Full Name
                </CustomText>
              </View>
              <TextInput
                style={[styles.textInput, { color: Colors[theme].text }]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter your full name"
                placeholderTextColor={Colors[theme].text + '80'}
              />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: Colors[theme].secondary }]}>
              <View style={styles.inputHeader}>
                <Ionicons name="mail-outline" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.inputLabel, { color: Colors[theme].text }]}>
                  Email Address
                </CustomText>
              </View>
              <TextInput
                style={[styles.textInput, { color: Colors[theme].text }]}
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                placeholder="Enter your email"
                placeholderTextColor={Colors[theme].text + '80'}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: Colors[theme].secondary }]}>
              <View style={styles.inputHeader}>
                <Ionicons name="call-outline" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.inputLabel, { color: Colors[theme].text }]}>
                  Phone Number
                </CustomText>
              </View>
              <TextInput
                style={[styles.textInput, { color: Colors[theme].text }]}
                value={formData.phoneNumber}
                onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
                placeholder="Enter your phone number"
                placeholderTextColor={Colors[theme].text + '80'}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Vehicle Information */}
          <View style={styles.section}>
            <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
              Vehicle Information
            </CustomText>
            
            <View style={[styles.inputContainer, { backgroundColor: Colors[theme].secondary }]}>
              <View style={styles.inputHeader}>
                <Ionicons name="bicycle-outline" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.inputLabel, { color: Colors[theme].text }]}>
                  Vehicle Type
                </CustomText>
              </View>
              <TextInput
                style={[styles.textInput, { color: Colors[theme].text }]}
                value={formData.vehicleType}
                onChangeText={(text) => setFormData({ ...formData, vehicleType: text })}
                placeholder="e.g., Motorcycle, Bicycle, Scooter"
                placeholderTextColor={Colors[theme].text + '80'}
              />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: Colors[theme].secondary }]}>
              <View style={styles.inputHeader}>
                <Ionicons name="card-outline" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.inputLabel, { color: Colors[theme].text }]}>
                  Vehicle Number
                </CustomText>
              </View>
              <TextInput
                style={[styles.textInput, { color: Colors[theme].text }]}
                value={formData.vehicleNumber}
                onChangeText={(text) => setFormData({ ...formData, vehicleNumber: text })}
                placeholder="Enter vehicle registration number"
                placeholderTextColor={Colors[theme].text + '80'}
                autoCapitalize="characters"
              />
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.cancelButton, { backgroundColor: Colors[theme].secondary }]}
              onPress={onClose}
              disabled={saving}
            >
              <CustomText style={[styles.cancelButtonText, { color: Colors[theme].text }]}>
                Cancel
              </CustomText>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: Colors[theme].primary }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <CustomText style={styles.saveButtonText}>
                  Save Changes
                </CustomText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    padding: 24,
    margin: 16,
    borderRadius: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  profileLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  profileSubtext: {
    fontSize: 14,
    opacity: 0.7,
  },
  formSection: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  inputContainer: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  textInput: {
    fontSize: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EditProfile;

