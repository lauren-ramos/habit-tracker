import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PixelButton } from '@/components/PixelButton';
import { SectionLabel } from '@/components/SectionLabel';
import { FontFamily, Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

export default function LoginScreen() {
  const { signIn, signInWithGoogle } = useAuth();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    const message = await signIn(email.trim(), password);
    setLoading(false);
    if (message) setError(message);
  }

  async function handleGoogle() {
    setError(null);
    setGoogleLoading(true);
    const message = await signInWithGoogle();
    setGoogleLoading(false);
    if (message) setError(message);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.badge}>🎮</Text>
          <Text style={styles.title}>HabitQuest</Text>
          <Text style={styles.subtitle}>Transforme seus hábitos em uma aventura</Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PixelButton label="Entrar" onPress={handleSubmit} loading={loading} disabled={!email || !password} />
          </View>

          <SectionLabel text="ou" />

          <PixelButton
            label="Continuar com Google"
            variant="secondary"
            onPress={handleGoogle}
            loading={googleLoading}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Ainda não tem conta?</Text>
            <Link href="/(auth)/signup" style={styles.link}>
              Criar conta
            </Link>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    flex: {
      flex: 1,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: Spacing.lg,
      gap: Spacing.lg,
    },
    badge: {
      fontSize: 48,
      textAlign: 'center',
    },
    title: {
      color: Colors.text,
      fontFamily: FontFamily.pixel,
      fontSize: 20,
      textAlign: 'center',
    },
    subtitle: {
      color: Colors.textSecondary,
      textAlign: 'center',
      fontSize: 14,
    },
    form: {
      gap: Spacing.md,
    },
    input: {
      backgroundColor: Colors.card,
      borderWidth: 2,
      borderColor: Colors.cardBorder,
      borderRadius: Radius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      color: Colors.text,
      fontSize: 15,
    },
    error: {
      color: Colors.hpRed,
      fontSize: 13,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: Spacing.xs,
    },
    footerText: {
      color: Colors.textSecondary,
    },
    link: {
      color: Colors.primaryLight,
      fontWeight: '700',
    },
  });
}
