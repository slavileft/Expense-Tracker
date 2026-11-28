import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import KeyboardScreen from '../components/KeyboardScreen';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_BUDGET } from '../config';
import { validateBudget } from '../utils/validation';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, updateBudget, signOut } = useAuth();
  const headerHeight = useHeaderHeight();

  const [budget, setBudget] = useState(String(user?.monthlyBudget || DEFAULT_BUDGET));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSaveBudget() {
    const validationError = validateBudget(budget);
    setError(validationError);
    if (validationError) return;

    setSaving(true);
    try {
      await updateBudget(Number(budget.replace(',', '.')));
      Alert.alert('Saved', 'Your monthly budget was updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardScreen headerHeight={headerHeight}>
      <View style={styles.card}>
        <Text style={styles.label}>Logged in as</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <FormInput
        label="Monthly budget (€)"
        value={budget}
        onChangeText={setBudget}
        error={error}
        keyboardType="decimal-pad"
      />
      <PrimaryButton title="Save budget" onPress={handleSaveBudget} loading={saving} />

      <PrimaryButton title="Log out" variant="danger" onPress={signOut} style={styles.logout} />
    </KeyboardScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 24,
  },
  label: { fontSize: 13, color: colors.muted },
  email: { fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 4 },
  logout: { marginTop: 40 },
});
