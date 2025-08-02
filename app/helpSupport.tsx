import CustomText from '@/components/CustomText';
import Header from '@/components/Header';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

const HelpSupport = () => {
  const { theme } = useTheme();

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'Would you like to contact our support team?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => Linking.openURL('tel:+1234567890') },
        { text: 'Email', onPress: () => Linking.openURL('mailto:support@deliveryapp.com') },
      ]
    );
  };

  const handleFAQPress = (faq: string) => {
    Alert.alert('FAQ', faq);
  };

  return (
    <>
      <Header title="Help & Support" />
      <ScrollView style={[styles.container, { backgroundColor: Colors[theme].background }]} showsVerticalScrollIndicator={false}>
        
        {/* Welcome Section */}
        <View style={[styles.welcomeSection, { backgroundColor: Colors[theme].primary }]}>
          <View style={styles.welcomeContent}>
            <Ionicons name="help-circle" size={48} color="white" />
            <CustomText style={styles.welcomeTitle}>How can we help you?</CustomText>
            <CustomText style={styles.welcomeSubtitle}>
              We&apos;re here to help with any questions or issues you might have
            </CustomText>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
            Quick Actions
          </CustomText>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={[styles.quickActionCard, { backgroundColor: Colors[theme].secondary }]}
              onPress={handleContactSupport}
            >
              <Ionicons name="call" size={24} color={Colors[theme].primary} />
              <CustomText style={[styles.quickActionText, { color: Colors[theme].text }]}>
                Contact Support
              </CustomText>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.quickActionCard, { backgroundColor: Colors[theme].secondary }]}
              onPress={() => handleFAQPress('Report any issues with deliveries, payments, or app functionality.')}
            >
              <Ionicons name="bug" size={24} color={Colors[theme].primary} />
              <CustomText style={[styles.quickActionText, { color: Colors[theme].text }]}>
                Report Issue
              </CustomText>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.quickActionCard, { backgroundColor: Colors[theme].secondary }]}
              onPress={() => handleFAQPress('View our privacy policy and terms of service.')}
            >
              <Ionicons name="shield-checkmark" size={24} color={Colors[theme].primary} />
              <CustomText style={[styles.quickActionText, { color: Colors[theme].text }]}>
                Privacy & Terms
              </CustomText>
            </TouchableOpacity>
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
            Frequently Asked Questions
          </CustomText>
          
          <View style={styles.faqContainer}>

            <TouchableOpacity 
              style={[styles.faqItem, { backgroundColor: Colors[theme].secondary }]}
              onPress={() => handleFAQPress('Payments are processed automatically after successful delivery. You can view your earnings in the "Account" section. Payouts are typically processed within 24-48 hours.')}
            >
              <View style={styles.faqHeader}>
                <Ionicons name="card" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.faqQuestion, { color: Colors[theme].text }]}>
                  When do I get paid?
                </CustomText>
                <Ionicons name="chevron-forward" size={20} color={Colors[theme].text} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.faqItem, { backgroundColor: Colors[theme].secondary }]}
              onPress={() => handleFAQPress('If you encounter any issues, please contact our support team immediately. You can also use the "Report Issue" feature in this help section.')}
            >
              <View style={styles.faqHeader}>
                <Ionicons name="warning" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.faqQuestion, { color: Colors[theme].text }]}>
                  What if something goes wrong?
                </CustomText>
                <Ionicons name="chevron-forward" size={20} color={Colors[theme].text} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
            Contact Information
          </CustomText>
          
          <View style={[styles.contactCard, { backgroundColor: Colors[theme].secondary }]}>
            <View style={styles.contactItem}>
              <Ionicons name="call" size={20} color={Colors[theme].primary} />
              <View style={styles.contactInfo}>
                <CustomText style={[styles.contactLabel, { color: Colors[theme].text }]}>
                  Phone Support
                </CustomText>
                <CustomText style={[styles.contactValue, { color: Colors[theme].text }]}>
                  +919932981720
                </CustomText>
              </View>
            </View>

            <View style={styles.contactDivider} />

            <View style={styles.contactItem}>
              <Ionicons name="mail" size={20} color={Colors[theme].primary} />
              <View style={styles.contactInfo}>
                <CustomText style={[styles.contactLabel, { color: Colors[theme].text }]}>
                  Email Support
                </CustomText>
                <CustomText style={[styles.contactValue, { color: Colors[theme].text }]}>
                  support@tap2deliver.in
                </CustomText>
              </View>
            </View>

            <View style={styles.contactDivider} />

            <View style={styles.contactItem}>
              <Ionicons name="time" size={20} color={Colors[theme].primary} />
              <View style={styles.contactInfo}>
                <CustomText style={[styles.contactLabel, { color: Colors[theme].text }]}>
                  Support Hours
                </CustomText>
                <CustomText style={[styles.contactValue, { color: Colors[theme].text }]}>
                  Mon-Fri: 9AM-6PM EST
                </CustomText>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
};

export default HelpSupport;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  welcomeSection: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 24,
    borderRadius: 16,
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeContent: {
    alignItems: 'center',
  },
  welcomeSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  faqContainer: {
    borderRadius: 12,
    padding: 16,
  },
  faqCard: {
    borderRadius: 12,
    padding: 16,
  },
  faqItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faqQuestion: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  faqAnswer: {
    fontSize: 14,
    marginTop: 8,
    marginLeft: 32,
    lineHeight: 20,
  },
  contactCard: {
    borderRadius: 12,
    padding: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  contactInfo: {
    marginLeft: 12,
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 14,
  },
  contactDivider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 12,
  },
  emergencyCard: {
    borderRadius: 12,
    padding: 16,
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  emergencyText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  emergencyButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  emergencyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  quickActionCard: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center'
  },
  quickActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  quickActionInfo: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  quickActionDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
  quickActionArrow: {
    marginLeft: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 12,
  },
});

